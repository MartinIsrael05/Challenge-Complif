import { BadRequestException } from '@nestjs/common';
import { DocumentValidationService } from '../services/document-validation.service';

describe('DocumentValidationService', () => {
  let service: DocumentValidationService;

  beforeEach(() => {
    service = new DocumentValidationService();
  });

  it('should accept valid PDF documents', () => {
    expect(() =>
      service.validate({
        name: 'Document',
        documentType: 'tax_certificate',
        mimeType: 'application/pdf',
        url: 'https://example.com/file.pdf'
      })
    ).not.toThrow();
  });

  it('should reject unsupported mime types', () => {
    expect(() =>
      service.validate({
        name: 'Document',
        documentType: 'tax_certificate',
        mimeType: 'application/zip',
        url: 'https://example.com/file.zip'
      })
    ).toThrow(BadRequestException);
  });

  it('should reject PDF urls without .pdf extension', () => {
    expect(() =>
      service.validate({
        name: 'Document',
        documentType: 'tax_certificate',
        mimeType: 'application/pdf',
        url: 'https://example.com/file.txt'
      })
    ).toThrow(BadRequestException);
  });
});
