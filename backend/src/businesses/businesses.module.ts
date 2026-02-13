import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { BusinessesController } from './businesses.controller';
import { BusinessesService } from './businesses.service';
import { RiskScoreService } from './services/risk-score.service';
import { DocumentValidationService } from './services/document-validation.service';
import { TaxIdValidationService } from './services/tax-id-validation.service';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [HttpModule, NotificationsModule],
  controllers: [BusinessesController],
  providers: [
    BusinessesService,
    RiskScoreService,
    DocumentValidationService,
    TaxIdValidationService
  ],
  exports: [BusinessesService]
})
export class BusinessesModule {}
