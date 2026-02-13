import express, { Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import pinoHttp from 'pino-http';
import { isValidTaxIdFormat, normalizeTaxId } from './validator';

export function buildApp() {
  const app = express();

  app.use(helmet());
  app.use(cors());
  app.use(express.json());
  app.use(
    pinoHttp({
      level: process.env.LOG_LEVEL ?? 'info'
    })
  );

  app.get('/health', (_req: Request, res: Response) => {
    res.status(200).json({ status: 'ok' });
  });

  app.post('/validate-tax-id', (req: Request, res: Response) => {
    const taxId = String(req.body?.taxId ?? '').trim();

    if (!taxId) {
      return res.status(400).json({
        message: 'taxId is required'
      });
    }

    const isValid = isValidTaxIdFormat(taxId);

    return res.status(200).json({
      taxId,
      normalizedTaxId: normalizeTaxId(taxId),
      isValid
    });
  });

  return app;
}
