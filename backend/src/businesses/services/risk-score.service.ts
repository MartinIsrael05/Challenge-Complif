import { Injectable } from '@nestjs/common';

interface RiskScoreInput {
  country: string;
  industry: string;
  hasRequiredDocument: boolean;
}

@Injectable()
export class RiskScoreService {
  private readonly highRiskCountries = new Set(['VE', 'IR', 'KP', 'SY']);
  private readonly highRiskIndustries = new Set(['brokerage', 'crypto', 'gambling', 'weapons']);

  calculate(input: RiskScoreInput): number {
    let score = 0;

    if (this.highRiskCountries.has(input.country.toUpperCase())) {
      score += 40;
    }

    if (this.highRiskIndustries.has(input.industry.toLowerCase())) {
      score += 30;
    }

    if (!input.hasRequiredDocument) {
      score += 20;
    }

    return Math.max(0, Math.min(100, score));
  }
}
