import { BadRequestException, Injectable } from '@nestjs/common';
import { UploadDocumentDto } from '../dto/upload-document.dto';
import { CreateBusinessDocumentDto } from '../dto/create-business.dto';

@Injectable()
export class DocumentValidationService {
  private readonly allowedMimeTypes = new Set([
    'application/pdf',
    'image/png',
    'image/jpeg'
  ]);

  validate(document: UploadDocumentDto | CreateBusinessDocumentDto): void {
    if (!this.allowedMimeTypes.has(document.mimeType.toLowerCase())) {
      throw new BadRequestException('Unsupported document mime type');
    }

    const normalizedUrl = document.url.toLowerCase();

    if (document.mimeType.toLowerCase() === 'application/pdf' && !normalizedUrl.endsWith('.pdf')) {
      throw new BadRequestException('PDF documents must point to a .pdf URL');
    }
  }
}
