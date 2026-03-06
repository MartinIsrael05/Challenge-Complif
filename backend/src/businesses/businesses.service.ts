import {
  BadRequestException,
  Injectable,
  NotFoundException
} from '@nestjs/common';
import { BusinessStatus, DocumentType, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBusinessDto } from './dto/create-business.dto';
import { QueryBusinessesDto } from './dto/query-businesses.dto';
import { UpdateBusinessStatusDto } from './dto/update-status.dto';
import { UploadDocumentDto } from './dto/upload-document.dto';
import { AuthenticatedUser } from '../common/decorators/current-user.decorator';
import { NotificationsGateway } from '../notifications/notifications.gateway';
import { RiskScoreService } from './services/risk-score.service';
import { DocumentValidationService } from './services/document-validation.service';
import { TaxIdValidationService } from './services/tax-id-validation.service';

@Injectable()
export class BusinessesService {
  private readonly requiredDocumentTypes: DocumentType[] = [
    DocumentType.tax_certificate,
    DocumentType.incorporation_certificate,
    DocumentType.insurance_policy
  ];

  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsGateway: NotificationsGateway,
    private readonly riskScoreService: RiskScoreService,
    private readonly documentValidationService: DocumentValidationService,
    private readonly taxIdValidationService: TaxIdValidationService
  ) {}

  private isDocumentationComplete(documentTypes: DocumentType[]): boolean {
    const availableTypes = new Set(documentTypes);
    return this.requiredDocumentTypes.every((requiredType) => availableTypes.has(requiredType));
  }

  async create(dto: CreateBusinessDto, user: AuthenticatedUser) {
    const taxIdIsValid = await this.taxIdValidationService.validateTaxId(dto.taxId);

    if (!taxIdIsValid) {
      throw new BadRequestException('Tax ID validation failed in external service');
    }

    const initialDocumentTypes = dto.initialDocuments?.map((doc) => doc.documentType) ?? [];
    const hasRequiredDocument = this.isDocumentationComplete(initialDocumentTypes);
    const riskScore = this.riskScoreService.calculate({
      country: dto.country,
      industry: dto.industry,
      isDocumentationComplete: hasRequiredDocument
    });

    const status = riskScore > 70 ? BusinessStatus.in_review : BusinessStatus.pending;

    const business = await this.prisma.$transaction(async (tx) => {
      const created = await tx.business.create({
        data: {
          name: dto.name,
          country: dto.country.toUpperCase(),
          industry: dto.industry,
          taxId: dto.taxId,
          hasRequiredDocument,
          riskScore,
          status
        }
      });

      await tx.statusHistory.create({
        data: {
          businessId: created.id,
          previousStatus: null,
          newStatus: status,
          note: 'Business created',
          changedById: user.userId
        }
      });

      if (dto.initialDocuments?.length) {
        for (const doc of dto.initialDocuments) {
          this.documentValidationService.validate(doc);
          await tx.document.create({
            data: {
              businessId: created.id,
              name: doc.name,
              documentType: doc.documentType,
              mimeType: doc.mimeType,
              url: doc.url
            }
          });
        }
      }

      return created;
    });

    return business;
  }

  async findAll(query: QueryBusinessesDto) {
    const where: Prisma.BusinessWhereInput = {
      name: query.name
        ? {
            contains: query.name,
            mode: 'insensitive'
          }
        : undefined,
      status: query.status,
      country: query.country
    };

    const skip = (query.page - 1) * query.limit;
    const [items, total] = await this.prisma.$transaction([
      this.prisma.business.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: query.limit
      }),
      this.prisma.business.count({ where })
    ]);

    return {
      data: items,
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.ceil(total / query.limit)
      }
    };
  }

  async findOne(id: string) {
    const business = await this.prisma.business.findUnique({
      where: { id },
      include: {
        documents: {
          orderBy: { createdAt: 'desc' }
        },
        statusHistory: {
          orderBy: { changedAt: 'asc' },
          include: {
            changedBy: {
              select: { id: true, email: true, role: true }
            }
          }
        }
      }
    });

    if (!business) {
      throw new NotFoundException('Business not found');
    }

    return business;
  }

  async updateStatus(id: string, dto: UpdateBusinessStatusDto, user: AuthenticatedUser) {
    const business = await this.prisma.business.findUnique({ where: { id } });

    if (!business) {
      throw new NotFoundException('Business not found');
    }

    if (business.status === dto.status) {
      throw new BadRequestException('Business already has this status');
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      const updatedBusiness = await tx.business.update({
        where: { id },
        data: { status: dto.status }
      });

      await tx.statusHistory.create({
        data: {
          businessId: id,
          previousStatus: business.status,
          newStatus: dto.status,
          note: dto.note,
          changedById: user.userId
        }
      });

      return updatedBusiness;
    });

    this.notificationsGateway.emitStatusChange({
      businessId: id,
      previousStatus: business.status,
      newStatus: dto.status,
      changedBy: user.email,
      changedAt: new Date().toISOString()
    });

    return updated;
  }

  async addDocument(id: string, dto: UploadDocumentDto) {
    const business = await this.prisma.business.findUnique({ where: { id } });

    if (!business) {
      throw new NotFoundException('Business not found');
    }

    this.documentValidationService.validate(dto);

    const document = await this.prisma.document.create({
      data: {
        businessId: id,
        name: dto.name,
        documentType: dto.documentType,
        mimeType: dto.mimeType,
        url: dto.url
      }
    });

    const allDocuments = await this.prisma.document.findMany({
      where: { businessId: id },
      select: { documentType: true }
    });

    const hasRequiredDocument = this.isDocumentationComplete(
      allDocuments.map((entry) => entry.documentType)
    );

    const recalculatedRiskScore = this.riskScoreService.calculate({
      country: business.country,
      industry: business.industry,
      isDocumentationComplete: hasRequiredDocument
    });

    await this.prisma.business.update({
      where: { id },
      data: {
        hasRequiredDocument,
        riskScore: recalculatedRiskScore
      }
    });

    return document;
  }

  async getRisk(id: string) {
    const business = await this.prisma.business.findUnique({ where: { id } });

    if (!business) {
      throw new NotFoundException('Business not found');
    }

    return {
      businessId: business.id,
      riskScore: business.riskScore,
      requiresManualReview: business.riskScore > 70,
      factors: {
        highRiskCountry: this.riskScoreService.isHighRiskCountry(business.country),
        highRiskIndustry: this.riskScoreService.isHighRiskIndustry(business.industry),
        missingRequiredDocument: !business.hasRequiredDocument
      }
    };
  }

  async findDocuments(id: string) {
    const business = await this.prisma.business.findUnique({ where: { id } });

    if (!business) {
      throw new NotFoundException('Business not found');
    }

    return this.prisma.document.findMany({
      where: { businessId: id },
      orderBy: { createdAt: 'desc' }
    });
  }
}
