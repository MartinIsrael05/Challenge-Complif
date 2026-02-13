# AGENTS.md

## Arquitectura General
El proyecto esta dividido en 4 dominios:

1. `backend` (NestJS): API KYB, auth JWT, autorizacion por rol, reglas de riesgo, documentos, historial de estados, websockets.
2. `frontend` (Next.js): dashboard de empresas, alta dinamica por JSON, detalle con timeline y preview PDF.
3. `cuit-service` (Express): microservicio externo de validacion de tax ID por regex.
4. `infrastructure` (Terraform): recursos cloud base (VPC, subnets, SG, EC2, RDS, S3).

## Flujo de Datos
1. Usuario hace login en frontend contra `POST /auth/login`.
2. Backend emite JWT con rol (`admin` o `viewer`).
3. Frontend consume endpoints protegidos con `Authorization: Bearer`.
4. Al crear empresa, backend llama por HTTP a `cuit-service` (`/validate-tax-id`).
5. Si tax id es valido, calcula risk score y define estado inicial.
6. Cambios de estado generan registro en `status_history` y evento websocket `business.status.changed`.
7. Frontend escucha evento y refresca dashboard automáticamente.

## Navegacion de Codigo

### Backend
- Entrypoint: `backend/src/main.ts`
- Modulo raiz: `backend/src/app.module.ts`
- Auth:
  - `backend/src/auth/auth.controller.ts`
  - `backend/src/auth/auth.service.ts`
  - `backend/src/auth/strategies/jwt.strategy.ts`
- Negocio:
  - `backend/src/businesses/businesses.controller.ts`
  - `backend/src/businesses/businesses.service.ts`
  - `backend/src/businesses/services/risk-score.service.ts`
  - `backend/src/businesses/services/tax-id-validation.service.ts`
- Infra backend:
  - `backend/src/prisma/prisma.service.ts`
  - `backend/prisma/schema.prisma`
  - `backend/prisma/seed.ts`
- Realtime:
  - `backend/src/notifications/notifications.gateway.ts`

### Frontend
- Dashboard: `frontend/app/page.tsx`
- Alta dinamica: `frontend/app/businesses/new/page.tsx`
- Detalle: `frontend/app/businesses/[id]/page.tsx`
- Builder bonus: `frontend/app/form-builder/page.tsx`
- Schema JSON formulario: `frontend/data/business-form.schema.json`
- Cliente API: `frontend/lib/api.ts`
- Cliente websocket: `frontend/lib/socket.ts`

### cuit-service
- App: `cuit-service/src/app.ts`
- Validator: `cuit-service/src/validator.ts`
- Entrypoint: `cuit-service/src/index.ts`

### Infrastructure
- Root: `infrastructure/main.tf`
- Modulos:
  - `infrastructure/modules/network/main.tf`
  - `infrastructure/modules/compute/main.tf`
  - `infrastructure/modules/database/main.tf`
  - `infrastructure/modules/storage/main.tf`

## Convenciones
- DTOs y validaciones explicitas en backend.
- Servicios sin logica en controladores.
- Historial de estado persistente para auditoria.
- Seed idempotente para ambientes de desarrollo/CI.

## Ejecutables Clave
- Docker: `docker compose up --build`
- Swagger: `http://localhost:3001/docs`
- Postman collection: `postman/Complif-KYB.postman_collection.json`
- Modelo Parte 1: `docs/signature-model.md`
