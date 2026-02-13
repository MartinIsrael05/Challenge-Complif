import { ApiProperty } from '@nestjs/swagger';
import { DocumentType } from '@prisma/client';
import { IsEnum, IsNotEmpty, IsString, Matches, MaxLength } from 'class-validator';

export class UploadDocumentDto {
  @ApiProperty({ example: 'Shareholder Registry - Jan 2026' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ enum: DocumentType })
  @IsEnum(DocumentType)
  documentType!: DocumentType;

  @ApiProperty({ example: 'application/pdf' })
  @IsString()
  @MaxLength(100)
  mimeType!: string;

  @ApiProperty({ example: 'https://example.com/files/shareholder-registry.pdf' })
  @IsString()
  @Matches(/^https?:\/\//, { message: 'Document URL must be http/https' })
  url!: string;
}
