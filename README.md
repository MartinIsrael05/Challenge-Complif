# Complif KYB Challenge

Implementacion fullstack para onboarding KYB de empresas con arquitectura modular.

## Entregables Cubiertos
- Backend NestJS con JWT, roles, validaciones, Swagger, logging estructurado y rate limiting.
- Frontend Next.js con dashboard, filtros, paginacion, formulario dinamico desde JSON, detalle con timeline y preview PDF.
- PostgreSQL con Prisma, migraciones e inicializacion con 20 empresas.
- Microservicio externo separado para validacion de tax id (`/validate-tax-id`).
- WebSocket para notificaciones de cambios de estado.
- Tests unitarios y E2E (Jest).
- Docker Compose para levantar stack completo.
- Terraform modular en `/infrastructure`.
- Documentacion tecnica (`README.md`, `QUESTIONS.md`, `AGENTS.md`, `docs/signature-model.md`).
- Coleccion Postman en `postman/Complif-KYB.postman_collection.json`.

## Parte 1 - Modelo de Firma Electronica
Se entrega en `docs/signature-model.md` con:
- Diagrama relacional simple (Mermaid).
- Razonamiento del modelo.
- Tablas normalizadas, FKs, claves y snapshots de combinaciones.
- Justificacion del algoritmo de evaluacion de combinaciones complejas.

## Arquitectura
- `frontend` (Next.js 14): UI de onboarding, dashboard y tiempo real.
- `backend` (NestJS + Prisma): API KYB, auth, riesgo, documentos, estados, websockets.
- `cuit-service` (Express): microservicio externo de validacion de tax id.
- `postgres`: persistencia principal.
- `infrastructure`: Terraform (VPC, subnets, SG, EC2, RDS, S3).

## Estructura del Repositorio
```txt
/frontend
/backend
/cuit-service
/infrastructure
/docker-compose.yml
/.env.example
/README.md
/QUESTIONS.md
/AGENTS.md
/docs/signature-model.md
/postman/Complif-KYB.postman_collection.json
```

## Variables de Entorno
1. Copiar `.env.example` a `.env` en raiz.
2. Opcional: copiar `backend/.env.example`, `frontend/.env.example`, `cuit-service/.env.example` para ejecucion aislada.

## Ejecucion con Docker Compose
```bash
docker compose up --build
```

Servicios:
- Frontend: `http://localhost:3000`
- Backend: `http://localhost:3001`
- Swagger/OpenAPI: `http://localhost:3001/docs`
- Microservicio tax id: `http://localhost:3002/validate-tax-id`
- PostgreSQL: `localhost:5432`

## Ejecucion Local (sin Docker)
### 1) Backend
```bash
cd backend
npm install
npm run prisma:generate
npm run prisma:migrate:dev
npm run seed
npm run start:dev
```

### 2) Microservicio
```bash
cd cuit-service
npm install
npm run dev
```

### 3) Frontend
```bash
cd frontend
npm install
npm run dev
```

## Credenciales Seed
- `admin@complif.local` / `Complif123!`
- `viewer@complif.local` / `Complif123!`

## Endpoints Implementados
- `POST /auth/login`
- `POST /auth/logout`
- `POST /businesses`
- `GET /businesses`
- `GET /businesses/:id`
- `GET /businesses/:id/risk`
- `PATCH /businesses/:id/status`
- `POST /businesses/:id/documents`
- `GET /businesses/:id/documents`

## Reglas de Negocio de Riesgo
Al crear empresa:
- Pais de alto riesgo: `+40`
- Industria de alto riesgo: `+30`
- Falta de documentacion requerida completa (`tax_certificate`, `incorporation_certificate`, `insurance_policy`): `+20`
- Score acotado `0..100`
- Si `score > 70`, estado inicial: `in_review`

## Eventos en Tiempo Real
Cuando cambia estado via `PATCH /businesses/:id/status`, se emite:
- Evento: `business.status.changed`
- Transporte: Socket.IO WebSocket

## Tests
### Backend unitarios
```bash
cd backend
npm run test
```

### Backend E2E
```bash
cd backend
npm run test:e2e
```

### Microservicio
```bash
cd cuit-service
npm run test
```

## CI
Workflow en `.github/workflows/ci.yml`:
- Backend (unit + e2e con postgres service)
- cuit-service (unit)
- Frontend (build)

## Terraform (Bonus)
En `infrastructure/`:
- VPC + subnets publicas/privadas
- Security groups
- EC2 para backend
- RDS PostgreSQL
- S3 para documentos

Uso basico:
```bash
cd infrastructure
terraform init
terraform plan -var-file=terraform.tfvars
```
(usar `terraform.tfvars.example` como base)
