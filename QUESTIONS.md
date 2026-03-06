# QUESTIONS.md

## Suposiciones Tomadas
1. **Tax ID esperado en formato tipo CUIT**
- Se asumio formato `XX-XXXXXXXX-X` o sin guiones.
- Justificacion: el challenge menciona validacion por regex en microservicio separado y contexto regional fintech LATAM.

2. **Upload de documentos como URL y metadatos**
- Se implemento `POST /businesses/:id/documents` con `url`, `mimeType`, `name`, `documentType`.
- Justificacion: no se pidio storage binario real; permite preview PDF y simplifica alcance del challenge.

3. **Logout invalida sesion por version de token**
- Se usa `sessionVersion` en usuario para invalidar JWT emitidos anteriormente.
- Justificacion: JWT es stateless; esta estrategia evita blacklist compleja y mantiene control server-side.

4. **Permisos de roles**
- `admin`: create business, upload documents, update status.
- `viewer`: solo lectura (`GET`).
- Justificacion: alineado con requerimiento de "viewer solo lectura".

5. **Risk score recalculado solo en alta**
- El score se fija al crear empresa (regla explicitada en enunciado).
- Justificacion: el requerimiento define calculo en creacion; no obliga recalculo posterior.

6. **Seed idempotente**
- El seed crea/actualiza 20 empresas y usuarios sin duplicar.
- Justificacion: facilita ejecucion repetible en local/CI/docker.

## Decisiones Tecnicas
1. **NestJS + Prisma + PostgreSQL**
- NestJS para modularidad, guards, websockets y Swagger.
- Prisma por velocidad de modelado, migraciones y seed.

2. **WebSocket con Socket.IO**
- Emision de cambios de estado en tiempo real.
- Frontend reconsulta listado tras evento para mantener consistencia.

3. **Validaciones**
- Backend: `class-validator` + `ValidationPipe` global.
- Frontend: validacion dinamica con `zod` derivada de JSON schema.

4. **Error handling y logging**
- Filtro global de excepciones con payload consistente.
- `nestjs-pino` y `pino-http` para logs estructurados.

5. **Infraestructura Terraform modular**
- Separacion por responsabilidad (`network`, `compute`, `database`, `storage`).
- Facilita evolucion a despliegue real.

## Ambiguedades Resueltas
1. **"No generar codigo incompleto" vs tiempo de challenge**
- Se priorizo un stack funcional, ejecutable y testeable localmente.
- Se documento claramente lo implementado y los limites elegidos.

2. **Builder visual bonus**
- Se entrego builder drag and drop basico con salida JSON editable/copiable.
- No persiste configuraciones en backend por no estar requerido.

3. **Estado inicial con documentos iniciales opcionales**
- DTO permite `initialDocuments`, pero no es obligatorio.
- Para scoring se valida completitud del set requerido (`tax_certificate`, `incorporation_certificate`, `insurance_policy`); si falta alguno, suma `+20`.
