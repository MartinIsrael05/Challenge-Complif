import { RiskScoreService } from '../services/risk-score.service';

describe('RiskScoreService', () => {
  let service: RiskScoreService;

  beforeEach(() => {
    service = new RiskScoreService();
  });

  it('should calculate max risk when all high-risk conditions match', () => {
    const score = service.calculate({
      country: 'VE',
      industry: 'construction',
      isDocumentationComplete: false
    });

    expect(score).toBe(90);
  });

  it('should clamp score between 0 and 100', () => {
    const score = service.calculate({
      country: 'US',
      industry: 'retail',
      isDocumentationComplete: true
    });

    expect(score).toBeGreaterThanOrEqual(0);
    expect(score).toBeLessThanOrEqual(100);
  });

  it('should add missing-document penalty', () => {
    const withDoc = service.calculate({
      country: 'US',
      industry: 'retail',
      isDocumentationComplete: true
    });

    const withoutDoc = service.calculate({
      country: 'US',
      industry: 'retail',
      isDocumentationComplete: false
    });

    expect(withoutDoc - withDoc).toBe(20);
  });
});
