import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import * as bcrypt from 'bcrypt';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';
import { TaxIdValidationService } from '../src/businesses/services/tax-id-validation.service';

describe('KYB Flow (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let accessToken: string;
  let businessId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule]
    })
      .overrideProvider(TaxIdValidationService)
      .useValue({
        validateTaxId: jest.fn().mockResolvedValue(true)
      })
      .compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    prisma = app.get(PrismaService);

    await prisma.statusHistory.deleteMany();
    await prisma.document.deleteMany();
    await prisma.business.deleteMany();
    await prisma.user.deleteMany();

    const passwordHash = await bcrypt.hash('Complif123!', 10);
    await prisma.user.create({
      data: {
        email: 'admin@complif.local',
        passwordHash,
        role: 'admin'
      }
    });
  });

  afterAll(async () => {
    await app.close();
  });

  it('should login as admin', async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: 'admin@complif.local',
        password: 'Complif123!'
      })
      .expect(200);

    expect(response.body.accessToken).toBeDefined();
    accessToken = response.body.accessToken;
  });

  it('should create a business', async () => {
    const response = await request(app.getHttpServer())
      .post('/businesses')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        name: 'E2E Capital',
        country: 'VE',
        industry: 'crypto',
        taxId: '30-33333333-3',
        hasRequiredDocument: false
      })
      .expect(201);

    expect(response.body.name).toBe('E2E Capital');
    expect(response.body.status).toBe('in_review');
    businessId = response.body.id;
  });

  it('should upload a document', async () => {
    const response = await request(app.getHttpServer())
      .post(`/businesses/${businessId}/documents`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        name: 'Tax Certificate',
        documentType: 'tax_certificate',
        mimeType: 'application/pdf',
        url: 'https://example.com/tax-certificate.pdf'
      })
      .expect(201);

    expect(response.body.id).toBeDefined();
    expect(response.body.businessId).toBe(businessId);
  });

  it('should change status and return full business timeline', async () => {
    await request(app.getHttpServer())
      .patch(`/businesses/${businessId}/status`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ status: 'approved', note: 'Compliance review completed' })
      .expect(200);

    const detail = await request(app.getHttpServer())
      .get(`/businesses/${businessId}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    expect(detail.body.status).toBe('approved');
    expect(detail.body.statusHistory.length).toBeGreaterThanOrEqual(2);
  });
});
