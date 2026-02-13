# Parte 1 - Modelo de Datos para Firma Electronica

## Objetivo
Modelar un esquema relacional que permita definir facultades, grupos de firmantes y reglas complejas por cuenta, y evaluar solicitudes de firma con trazabilidad completa.

## Diagrama (Mermaid)
```mermaid
erDiagram
  ACCOUNT ||--o{ SIGNATURE_SCHEMA : has
  SIGNATURE_SCHEMA ||--o{ SCHEMA_GROUP : defines
  SCHEMA_GROUP ||--o{ GROUP_MEMBER : contains
  ACCOUNT ||--o{ ACCOUNT_SIGNER : owns
  ACCOUNT_SIGNER ||--o{ GROUP_MEMBER : joins

  FACULTY ||--o{ SCHEMA_RULE : categorized
  SIGNATURE_SCHEMA ||--o{ SCHEMA_RULE : defines
  SCHEMA_RULE ||--o{ RULE_COMBINATION : has
  RULE_COMBINATION ||--o{ COMBINATION_REQUIREMENT : requires
  SCHEMA_GROUP ||--o{ COMBINATION_REQUIREMENT : referenced

  ACCOUNT ||--o{ SIGNATURE_REQUEST : opens
  FACULTY ||--o{ SIGNATURE_REQUEST : asks
  SCHEMA_RULE ||--o{ SIGNATURE_REQUEST : resolved_by

  SIGNATURE_REQUEST ||--o{ REQUEST_COMBINATION_SNAPSHOT : snapshots
  REQUEST_COMBINATION_SNAPSHOT ||--o{ REQUEST_COMBINATION_REQ : reqs

  SIGNATURE_REQUEST ||--o{ REQUEST_SIGNATURE : signed_by
  ACCOUNT_SIGNER ||--o{ REQUEST_SIGNATURE : performs

  SIGNATURE_REQUEST ||--o{ REQUEST_STATUS_HISTORY : tracks
```

## Tablas Relacionales (Normalizadas)

### `account`
- `id` (PK)
- `name`
- `created_at`

### `account_signer`
- `id` (PK)
- `account_id` (FK -> account.id)
- `full_name`
- `email`
- `is_active`
- `created_at`
- Un firmante pertenece a una sola cuenta.

### `signature_schema`
- `id` (PK)
- `account_id` (FK -> account.id)
- `name`
- `version`
- `is_active`
- `created_at`
- Permite versionado por cuenta.

### `faculty` (catalogo estandar)
- `code` (PK) (`CREATE_WIRE`, `APPROVE_WIRE`, `REQUEST_LOAN`, `MODIFY_CONTACT_INFO`)
- `description`

### `schema_group`
- `id` (PK)
- `schema_id` (FK -> signature_schema.id)
- `name` (A, B, C, etc.)
- `description`

### `group_member`
- `id` (PK)
- `group_id` (FK -> schema_group.id)
- `signer_id` (FK -> account_signer.id)
- Unicidad `(group_id, signer_id)`.

### `schema_rule`
- `id` (PK)
- `schema_id` (FK -> signature_schema.id)
- `faculty_code` (FK -> faculty.code)
- `is_active`
- `created_at`
- Regla principal por facultad dentro de un schema.

### `rule_combination`
- `id` (PK)
- `rule_id` (FK -> schema_rule.id)
- `priority`
- Cada fila es una alternativa OR.

### `combination_requirement`
- `id` (PK)
- `combination_id` (FK -> rule_combination.id)
- `group_id` (FK -> schema_group.id)
- `required_signers` (int > 0)
- Cada fila es una parte AND de una combinacion.

### `signature_request`
- `id` (PK)
- `account_id` (FK -> account.id)
- `faculty_code` (FK -> faculty.code)
- `rule_id` (FK -> schema_rule.id)
- `status` (`pending`, `partially_signed`, `signed`, `rejected`, `expired`, `cancelled`)
- `created_by`
- `created_at`

### `request_combination_snapshot`
- `id` (PK)
- `request_id` (FK -> signature_request.id)
- `combination_id` (nullable, referencia logica al modelo vigente)
- Snapshot de combinaciones al momento de crear la solicitud.

### `request_combination_req`
- `id` (PK)
- `snapshot_id` (FK -> request_combination_snapshot.id)
- `group_name`
- `required_signers`
- `signed_count`
- Persistencia de "quien falta" por combinacion y grupo.

### `request_signature`
- `id` (PK)
- `request_id` (FK -> signature_request.id)
- `signer_id` (FK -> account_signer.id)
- `group_id` (FK -> schema_group.id)
- `signed_at`
- `signature_hash`
- Unicidad `(request_id, signer_id)` para evitar doble firma.

### `request_status_history`
- `id` (PK)
- `request_id` (FK -> signature_request.id)
- `from_status`
- `to_status`
- `changed_by`
- `reason`
- `changed_at`

## Como se evaluan combinaciones
1. Una facultad se expresa en **forma normal disyuntiva**:
1. `rule_combination` = bloques OR.
1. `combination_requirement` = requisitos AND por grupo dentro de cada OR.
2. Al crear `signature_request`, se copian combinaciones activas a tablas snapshot.
3. Cada nueva firma (`request_signature`) incrementa `signed_count` en los requisitos aplicables.
4. Una combinacion queda satisfecha cuando **todos** sus requisitos alcanzan `required_signers`.
5. Si al menos una combinacion queda satisfecha, la solicitud pasa a `signed`.

## Ejemplos de reglas

### REQUEST_LOAN
- Combinacion 1: grupo A requiere 1.
- Combinacion 2: grupo B requiere 2.
- Combinacion 3: grupo B requiere 1 AND grupo C requiere 2.

### APPROVE_WIRE
- Combinacion 1: grupo A requiere 3.
- Combinacion 2: grupo A requiere 1 AND grupo B requiere 1 AND grupo C requiere 2.

## Justificacion del diseno
- Normalizado: separa catalogos (`faculty`), pertenencias (`group_member`), reglas (`schema_rule` + combinaciones) y ejecucion (`signature_request` + historial).
- Escalable: permite reglas complejas sin hardcodear condiciones en codigo.
- Trazable: historial de estados + firmas concretas + snapshot inmutable para auditoria.
- Consistente: cambios de schema no rompen solicitudes ya creadas porque usan snapshot.
