import { Injectable } from '@nestjs/common';

interface RiskScoreInput {
  country: string;
  industry: string;
  isDocumentationComplete: boolean;
}

@Injectable()
export class RiskScoreService {
  private readonly highRiskCountries = new Set(['VE', 'PA', 'KY', 'VG']);
  private readonly highRiskIndustries = new Set([
    'construction',
    'security',
    'exchange_house',
    'casino'
  ]);

  isHighRiskCountry(country: string): boolean {
    return this.highRiskCountries.has(country.toUpperCase());
  }

  isHighRiskIndustry(industry: string): boolean {
    return this.highRiskIndustries.has(industry.toLowerCase());
  }

  calculate(input: RiskScoreInput): number {
    let score = 0;

    if (this.isHighRiskCountry(input.country)) {
      score += 40;
    }

    if (this.isHighRiskIndustry(input.industry)) {
      score += 30;
    }

    if (!input.isDocumentationComplete) {
      score += 20;
    }

    return Math.max(0, Math.min(100, score));
  }
}
