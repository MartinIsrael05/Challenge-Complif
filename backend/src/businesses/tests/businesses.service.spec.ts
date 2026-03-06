import { BusinessStatus } from '@prisma/client';
import { BusinessesService } from '../businesses.service';
import { RiskScoreService } from '../services/risk-score.service';
import { DocumentValidationService } from '../services/document-validation.service';

describe('BusinessesService', () => {
  const txMock = {
    business: {
      create: jest.fn()
    },
    statusHistory: {
      create: jest.fn()
    },
    document: {
      create: jest.fn()
    }
  };

  const prismaMock = {
    $transaction: jest.fn((callback) => callback(txMock))
  } as any;

  const notificationsGatewayMock = {
    emitStatusChange: jest.fn()
  };

  const taxIdValidationServiceMock = {
    validateTaxId: jest.fn().mockResolvedValue(true)
  };

  let service: BusinessesService;

  beforeEach(() => {
    jest.clearAllMocks();
    txMock.business.create.mockResolvedValue({
      id: 'business-id',
      name: 'Risky Corp',
      country: 'VE',
      industry: 'construction',
      taxId: '30-12345678-9',
      hasRequiredDocument: false,
      riskScore: 90,
      status: BusinessStatus.in_review
    });

    service = new BusinessesService(
      prismaMock,
      notificationsGatewayMock as any,
      new RiskScoreService(),
      new DocumentValidationService(),
      taxIdValidationServiceMock as any
    );
  });

  it('should set status to in_review when risk score is greater than 70', async () => {
    const result = await service.create(
      {
        name: 'Risky Corp',
        country: 'VE',
        industry: 'construction',
        taxId: '30-12345678-9'
      },
      {
        userId: 'admin-id',
        email: 'admin@complif.local',
        role: 'admin'
      }
    );

    expect(result.status).toBe(BusinessStatus.in_review);
    expect(taxIdValidationServiceMock.validateTaxId).toHaveBeenCalledWith('30-12345678-9');
    expect(txMock.statusHistory.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          newStatus: BusinessStatus.in_review
        })
      })
    );
  });

  it('should mark documentation as complete when all required documents are present', async () => {
    txMock.business.create.mockResolvedValue({
      id: 'business-id-2',
      name: 'Safe Corp',
      country: 'US',
      industry: 'retail',
      taxId: '30-87654321-0',
      hasRequiredDocument: true,
      riskScore: 0,
      status: BusinessStatus.pending
    });

    await service.create(
      {
        name: 'Safe Corp',
        country: 'US',
        industry: 'retail',
        taxId: '30-87654321-0',
        initialDocuments: [
          {
            name: 'Tax Certificate',
            documentType: 'tax_certificate',
            mimeType: 'application/pdf',
            url: 'https://example.com/tax-certificate.pdf'
          },
          {
            name: 'Incorporation Certificate',
            documentType: 'incorporation_certificate',
            mimeType: 'application/pdf',
            url: 'https://example.com/incorporation-certificate.pdf'
          },
          {
            name: 'Insurance Policy',
            documentType: 'insurance_policy',
            mimeType: 'application/pdf',
            url: 'https://example.com/insurance-policy.pdf'
          }
        ]
      },
      {
        userId: 'admin-id',
        email: 'admin@complif.local',
        role: 'admin'
      }
    );

    expect(txMock.business.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          hasRequiredDocument: true,
          riskScore: 0
        })
      })
    );
  });
});
