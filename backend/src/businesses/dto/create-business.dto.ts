import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  ValidateNested
} from 'class-validator';
import { Type } from 'class-transformer';
import { DocumentType } from '@prisma/client';

export class CreateBusinessDocumentDto {
  @ApiProperty({ example: 'Initial Tax Certificate' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ enum: DocumentType, example: DocumentType.tax_certificate })
  @IsEnum(DocumentType)
  documentType!: DocumentType;

  @ApiProperty({ example: 'application/pdf' })
  @IsString()
  @MaxLength(100)
  mimeType!: string;

  @ApiProperty({ example: 'https://example.com/docs/tax-certificate.pdf' })
  @IsString()
  @Matches(/^https?:\/\//, { message: 'Document URL must be http/https' })
  url!: string;
}

export class CreateBusinessDto {
  @ApiProperty({ example: 'Acme Fintech SRL' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ example: 'AR' })
  @IsString()
  @MaxLength(2)
  country!: string;

  @ApiProperty({ example: 'fintech' })
  @IsString()
  @IsNotEmpty()
  industry!: string;

  @ApiProperty({ example: '30-12345678-9' })
  @IsString()
  @Matches(/^[0-9]{2}-?[0-9]{8}-?[0-9]$/, {
    message: 'Tax ID must be a valid CUIT-like format (XX-XXXXXXXX-X)'
  })
  taxId!: string;

  @ApiPropertyOptional({
    default: false,
    description: 'Flag used by risk scoring to determine missing required documentation'
  })
  @IsOptional()
  @IsBoolean()
  hasRequiredDocument?: boolean;

  @ApiPropertyOptional({ type: [CreateBusinessDocumentDto] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(10)
  @ValidateNested({ each: true })
  @Type(() => CreateBusinessDocumentDto)
  initialDocuments?: CreateBusinessDocumentDto[];
}
