const CUIT_REGEX = /^[0-9]{2}-?[0-9]{8}-?[0-9]$/;

export function normalizeTaxId(taxId: string): string {
  return taxId.replace(/-/g, '');
}

export function isValidTaxIdFormat(taxId: string): boolean {
  return CUIT_REGEX.test(taxId);
}
