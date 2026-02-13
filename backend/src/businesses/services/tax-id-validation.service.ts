import { HttpService } from '@nestjs/axios';
import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';

interface ValidateTaxIdResponse {
  isValid: boolean;
}

@Injectable()
export class TaxIdValidationService {
  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService
  ) {}

  async validateTaxId(taxId: string): Promise<boolean> {
    const baseUrl = this.configService.get<string>('CUIT_SERVICE_URL');

    if (!baseUrl) {
      throw new InternalServerErrorException('CUIT service URL is not configured');
    }

    try {
      const { data } = await firstValueFrom(
        this.httpService.post<ValidateTaxIdResponse>(`${baseUrl}/validate-tax-id`, {
          taxId
        })
      );

      return data.isValid;
    } catch (error) {
      throw new InternalServerErrorException('Unable to validate tax ID with external service');
    }
  }
}
