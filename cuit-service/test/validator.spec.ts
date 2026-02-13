import { isValidTaxIdFormat, normalizeTaxId } from '../src/validator';

describe('Tax ID validator', () => {
  it('should validate CUIT-like formats', () => {
    expect(isValidTaxIdFormat('30-12345678-9')).toBe(true);
    expect(isValidTaxIdFormat('30123456789')).toBe(true);
  });

  it('should reject invalid formats', () => {
    expect(isValidTaxIdFormat('ABC')).toBe(false);
    expect(isValidTaxIdFormat('30-1234-9')).toBe(false);
  });

  it('should normalize tax id removing hyphens', () => {
    expect(normalizeTaxId('30-12345678-9')).toBe('30123456789');
  });
});
