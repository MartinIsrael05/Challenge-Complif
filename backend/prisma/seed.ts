import { PrismaClient, BusinessStatus, UserRole } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

const businessesSeed = [
  { name: 'Andes Capital LLC', country: 'AR', industry: 'fintech', taxId: '20-12345678-9' },
  { name: 'Pacific Metals SA', country: 'CL', industry: 'mining', taxId: '30-23456789-0' },
  { name: 'Nordic Trade Inc', country: 'SE', industry: 'import_export', taxId: '27-34567890-1' },
  { name: 'Sunrise Payments', country: 'US', industry: 'payments', taxId: '23-45678901-2' },
  { name: 'Blue Delta Logistics', country: 'PA', industry: 'logistics', taxId: '24-56789012-3' },
  { name: 'Fjord Advisors', country: 'NO', industry: 'consulting', taxId: '25-67890123-4' },
  { name: 'Crimson Lending', country: 'UY', industry: 'lending', taxId: '26-78901234-5' },
  { name: 'Silver Oak Foods', country: 'BR', industry: 'food', taxId: '27-89012345-6' },
  { name: 'Quantum Holdings', country: 'US', industry: 'holding', taxId: '28-90123456-7' },
  { name: 'Riverstone Health', country: 'MX', industry: 'healthcare', taxId: '29-01234567-8' },
  { name: 'Atlas Energy Group', country: 'VE', industry: 'energy', taxId: '30-11223344-5' },
  { name: 'Orion Securities', country: 'AR', industry: 'security', taxId: '30-22334455-6' },
  { name: 'Nova Agro', country: 'CO', industry: 'agriculture', taxId: '30-33445566-7' },
  { name: 'Helix Bio Labs', country: 'US', industry: 'biotech', taxId: '30-44556677-8' },
  { name: 'Urban Mobility LATAM', country: 'PE', industry: 'transport', taxId: '30-55667788-9' },
  { name: 'Vertex Cloud SA', country: 'AR', industry: 'technology', taxId: '30-66778899-0' },
  { name: 'Seabreeze Shipping', country: 'PA', industry: 'shipping', taxId: '30-77889900-1' },
  { name: 'Greenline Construction', country: 'PY', industry: 'construction', taxId: '30-88990011-2' },
  { name: 'Mercury Textiles', country: 'IN', industry: 'textile', taxId: '30-99001122-3' },
  { name: 'Pinnacle Retail', country: 'US', industry: 'retail', taxId: '30-10101010-4' }
];

function calculateSeedRisk(country: string, industry: string, hasRequiredDocument = false): number {
  const highRiskCountries = new Set(['VE', 'PA', 'KY', 'VG']);
  const highRiskIndustries = new Set(['construction', 'security', 'exchange_house', 'casino']);

  let risk = 0;
  if (highRiskCountries.has(country.toUpperCase())) risk += 40;
  if (highRiskIndustries.has(industry.toLowerCase())) risk += 30;
  if (!hasRequiredDocument) risk += 20;
  return Math.max(0, Math.min(100, risk));
}

async function ensureStatusHistory(businessId: string, status: BusinessStatus): Promise<void> {
  const existing = await prisma.statusHistory.findFirst({
    where: {
      businessId,
      note: 'Seed initialization'
    }
  });

  if (existing) {
    return;
  }

  await prisma.statusHistory.create({
    data: {
      businessId,
      previousStatus: null,
      newStatus: status,
      note: 'Seed initialization'
    }
  });
}

async function main(): Promise<void> {
  const password = await bcrypt.hash('Complif123!', 10);

  await prisma.user.upsert({
    where: { email: 'admin@complif.local' },
    update: { passwordHash: password, role: UserRole.admin },
    create: { email: 'admin@complif.local', passwordHash: password, role: UserRole.admin }
  });

  await prisma.user.upsert({
    where: { email: 'viewer@complif.local' },
    update: { passwordHash: password, role: UserRole.viewer },
    create: { email: 'viewer@complif.local', passwordHash: password, role: UserRole.viewer }
  });

  for (const row of businessesSeed) {
    const risk = calculateSeedRisk(row.country, row.industry);
    const status = risk > 70 ? BusinessStatus.in_review : BusinessStatus.pending;

    const business = await prisma.business.upsert({
      where: { taxId: row.taxId },
      update: {
        name: row.name,
        country: row.country,
        industry: row.industry,
        hasRequiredDocument: false,
        riskScore: risk,
        status
      },
      create: {
        ...row,
        riskScore: risk,
        hasRequiredDocument: false,
        status
      }
    });

    await ensureStatusHistory(business.id, status);
  }

  const firstBusiness = await prisma.business.findFirst({
    where: { taxId: businessesSeed[0].taxId }
  });

  if (firstBusiness) {
    const existingDoc = await prisma.document.findFirst({
      where: {
        businessId: firstBusiness.id,
        name: 'Incorporation Certificate'
      }
    });

    if (!existingDoc) {
      await prisma.document.create({
        data: {
          businessId: firstBusiness.id,
          name: 'Incorporation Certificate',
          documentType: 'incorporation_certificate',
          mimeType: 'application/pdf',
          url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf'
        }
      });
    }
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    // eslint-disable-next-line no-console
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
