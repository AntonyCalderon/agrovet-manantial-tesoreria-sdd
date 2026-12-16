# Tasks: Tesorería multisucursal

**Input**: `spec.md`, `plan.md`, `research.md`, `data-model.md`, `contracts/openapi.yaml` y `quickstart.md` en `specs/001-tesoreria-multisucursal/`.

**Tests**: Incluidos por petición expresa; se concentran en permisos, aislamiento, importes, transacciones, cierres, anulaciones y contrato. No se programan pruebas prolongadas de navegador.

**Organization**: Seis fases de historias en orden P1 → P2, precedidas de soporte compartido. Cada tarea indica responsable, archivos y requisitos. Las rutas son objetivo de Implement y todavía pueden no existir. Ninguna tarea autoriza commits, push o despliegues.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: trabajo en archivos distintos que puede ejecutarse a la vez una vez cumplidas sus dependencias.
- **[USn]**: historia de usuario correspondiente de `spec.md`.
- **Responsable**: `base-datos`, `backend`, `frontend` u `orquestador` dentro de cada descripción.

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Preparar el proyecto existente sin reescribir la interfaz.

- [X] T001 Responsable: orquestador — organizar `package.json`, `server/package.json` y `server/tsconfig.json` para frontend React existente y backend Node.js 26/Express 4/TypeScript; agregar comandos de desarrollo, migración, pruebas, lint y compilación sin instalar hasta Implement. Mantener `src/`, Tailwind, iconos y recursos visuales (FR-021).
- [X] T002 [P] Responsable: backend — crear arranque y configuración validada en `server/src/app.ts`, `server/src/config/env.ts` y `server/src/infrastructure/db/pool.ts`; aislar credenciales en variables de entorno, sin exponerlas ni incluir datos de muestra (FR-001, FR-020).
- [X] T003 [P] Responsable: frontend — establecer cliente HTTP único y tipos compartidos derivados de `contracts/openapi.yaml` en `src/shared/api/client.ts` y `src/shared/api/types.ts`; mantener `src/index.css` y los componentes existentes, sin pasar importes por `number` (FR-007, FR-021).

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Preparar persistencia y reglas transversales antes de las historias.

**Checkpoint**: La base se crea en PostgreSQL de prueba mediante migraciones versionadas y la API inicia con manejo uniforme de errores; no hay aún operaciones financieras reales.

- [X] T004 Responsable: base-datos — crear migraciones versionadas `server/migrations/001_access_catalog.sql` y `server/migrations/002_periods_finance.sql` con PK/FK, cardinalidades, índices y restricciones de `data-model.md`: roles/permisos/usuarios/tiendas/sesiones/cuentas/conceptos, periodo único `(store_id, month_start)`, transacción `amount NUMERIC(18,2) CHECK > 0`, `currency='PEN'`, fecha de operación y registro, estado/anulación/versión, eventos e idempotencia; bloquear borrado de referencias históricas (FR-001–010, FR-013–016, FR-018–019).
- [X] T005 [P] Responsable: backend — implementar errores estructurados, validación de entradas, consultas parametrizadas y utilidades decimales en `server/src/shared/errors.ts`, `server/src/shared/money.ts`, `server/src/middleware/error.ts` y `server/src/infrastructure/db/transaction.ts`; serializar importes como cadenas de dos decimales (FR-007, FR-010).
- [X] T006 Responsable: orquestador — verificar en `server/tests/contract/openapi.test.ts` que las rutas y esquemas de `contracts/openapi.yaml` se mantienen coherentes con migraciones y tipos de API; registrar diferencias antes de integrar frontend (FR-021). Depende de T004–T005.

---

## Phase 3: User Story 1 - Acceso y administración básica (Priority: P1)

**Goal**: Sesión real, administración de usuarios/roles/permisos/tiendas y aislamiento por ámbito.

**Independent Test**: Con dos tiendas y los cuatro actores, login/logout funciona; un cajero no lee B y el gerente no registra; Sistemas administra sin permiso financiero implícito.

- [X] T007 [US1] Responsable: backend — preparar pruebas de sesión, hash, CSRF, cuatro roles, permisos y acceso cruzado A/B en `server/tests/integration/access.test.ts` y `server/tests/contract/auth-access.test.ts`, conforme a `/auth/*`, `/users`, `/roles`, `/permissions` y `/stores` (FR-001–003, FR-019; SC-003).
- [X] T008 [P] [US1] Responsable: base-datos — crear aprovisionamiento controlado de códigos de permisos/roles y primer usuario de Sistemas, sin contraseña ni operaciones ficticias en migraciones, en `server/src/infrastructure/db/bootstrap.ts`; probar unicidad de email y asignación usuario–tienda en `server/tests/integration/access-db.test.ts` (FR-001–003).
- [X] T009 [US1] Responsable: backend — implementar `server/src/modules/auth/routes.ts`, `server/src/modules/auth/controller.ts`, `server/src/modules/auth/service.ts`, `server/src/modules/auth/repository.ts`, `server/src/infrastructure/session/store.ts`, `server/src/middleware/session.ts` y `server/src/middleware/csrf.ts`: hash Argon2id, cookie HttpOnly/Secure/SameSite, revocación, límite de intentos y `/auth/login|logout|me` según OpenAPI (FR-001).
- [X] T010 [US1] Responsable: backend — implementar `server/src/modules/access/routes.ts`, `server/src/modules/access/controller.ts`, `server/src/modules/access/service.ts`, `server/src/modules/access/repository.ts`, `server/src/modules/stores/routes.ts`, `server/src/modules/stores/controller.ts`, `server/src/modules/stores/service.ts`, `server/src/modules/stores/repository.ts` y `server/src/middleware/authorize.ts`: altas administradas, roles, permisos, tiendas, asignaciones y comprobación backend de permiso ∩ tienda en lecturas/escrituras; no dar registro financiero a Sistemas ni al gerente (FR-002–003, FR-019).
- [X] T011 [US1] Responsable: frontend — conectar `src/components/LoginScreen.tsx`, `src/components/CrearCuentaScreen.tsx`, `src/components/Header.tsx`, `src/components/Sidebar.tsx` y `src/App.tsx` a sesión e identidad reales; sustituir `isAuthenticated=true`, perfil fijo y alta pública simulada, y mostrar solo navegación autorizada sin confiar en ello como control de seguridad (FR-001–003, FR-021).
- [X] T012 [US1] Responsable: frontend — incorporar vistas de administración de usuarios, roles, permisos y tiendas en `src/features/admin/pages/AdminPage.tsx` y `src/features/admin/services/adminService.ts`; preservar paleta, tipografía y componentes existentes, y cubrir estados vacío/403/error (FR-002, FR-021).

**Checkpoint**: US1 comprobable de extremo a extremo sin datos financieros simulados presentados como reales.

---

## Phase 4: User Story 2 - Registro y saldo vigente (Priority: P1)

**Goal**: Catálogos y registro persistente en PEN, fecha anterior en periodo abierto, saldo de tienda y advertencia confirmable.

**Independent Test**: Ingreso S/ 100,00 y egreso S/ 30,00 en A producen saldo S/ 70,00; un egreso mayor exige confirmación; reintento idéntico no duplica.

- [X] T013 [US2] Responsable: backend — preparar pruebas de importe positivo/exacto, cuenta ingreso/egreso, concepto manual/catálogo, fecha anterior abierta, saldo insuficiente, idempotencia y carrera de dos altas en `server/tests/unit/money.test.ts` y `server/tests/integration/transactions-create.test.ts` (FR-004–010, FR-014; SC-002, SC-004).
- [X] T014 [P] [US2] Responsable: backend — implementar administración y consulta de cuentas/conceptos en `server/src/modules/catalog/routes.ts`, `server/src/modules/catalog/controller.ts`, `server/src/modules/catalog/service.ts` y `server/src/modules/catalog/repository.ts`: tipo de cuenta explícito `ingreso|egreso`, concepto con `accountId` opcional, inactivación sin borrado histórico y acceso de administrador autorizado, conforme a `/accounts` y `/concepts` (FR-004–006).
- [X] T015 [P] [US2] Responsable: frontend — conectar `src/components/ConfiguracionScreen.tsx`, `src/components/ConceptosScreen.tsx` y `src/features/accounts/services/accountService.ts` a catálogos persistidos; eliminar inferencia de tipo por nombre, borrado físico y selector USD, manteniendo diseño actual (FR-004–006, FR-021).
- [X] T016 [US2] Responsable: backend — implementar registro y saldo de tienda en `server/src/modules/transactions/routes.ts`, `server/src/modules/transactions/controller.ts`, `server/src/modules/transactions/service.ts`, `server/src/modules/transactions/repository.ts` y `server/src/modules/reports/balanceService.ts`: bloquear tienda/mes y rechazar periodos cerrados desde esta primera operación, validar permiso, cuenta y concepto, persistir `NUMERIC(18,2)`/PEN, fecha de operación distinta de `recorded_at`, evento de alta e idempotencia en una transacción; `POST /transactions` y `GET /stores/{storeId}/balance` conforme a OpenAPI (FR-007–010, FR-014, FR-018–020). Depende de T004–T005, T009–T010 y T014; incluye el guard de periodo abierto reutilizado por T023 y T026.
- [X] T017 [US2] Responsable: frontend — conectar formulario de `src/components/RegistroScreen.tsx` mediante `src/features/transactions/services/transactionService.ts` a `POST /transactions`; elegir tienda/cuenta/concepto, admitir texto manual, validar PEN exacto sin `parseFloat`, distinguir ambas fechas y gestionar 409 de saldo con confirmación explícita, nueva clave y saldo reconocido (FR-006–009, FR-020–021). Depende de T016.
- [X] T018 [US2] Responsable: orquestador — ejecutar recorrido de US2 y cotejar `server/tests/integration/transactions-create.test.ts` con `quickstart.md` y `contracts/openapi.yaml`, incluyendo reintento, saldo negativo confirmado y datos persistidos tras recarga; registrar fallos antes de avanzar (FR-007–010, FR-014, FR-020; SC-002, SC-004). Depende de T013–T017.

**Checkpoint**: Registro real y saldo de tienda verificables; este es el primer incremento financiero funcional.

---

## Phase 5: User Story 3 - Consulta y trazabilidad (Priority: P1)

**Goal**: Buscar transacciones vigentes/anuladas y revisar detalles e historial dentro del ámbito.

**Independent Test**: Cajero A no obtiene B ni por API; contador autorizado filtra A/B y ve los eventos de una transacción modificada o anulada.

- [X] T019 [US3] Responsable: backend — preparar pruebas de filtros, paginación, estado vigente/anulado, detalle/historial y aislamiento de tienda en `server/tests/integration/transactions-read.test.ts` (FR-011, FR-018–019; SC-003).
- [X] T020 [US3] Responsable: backend — implementar consultas autorizadas e historial en `server/src/modules/transactions/queryService.ts`, `server/src/modules/transactions/repository.ts`, `server/src/modules/audit/routes.ts`, `server/src/modules/audit/controller.ts`, `server/src/modules/audit/service.ts` y `server/src/modules/audit/repository.ts` para `GET /transactions`, `/{id}`, `/{id}/history` y `/audit/financial-events`, con filtros fecha/cuenta/tienda y sin revelar ámbitos ajenos (FR-011, FR-018–019). Depende de T016.
- [X] T021 [US3] Responsable: frontend — conectar búsqueda/listado de `src/components/RegistroScreen.tsx` y anuladas de `src/components/TransaccionesAnuladasScreen.tsx`; agregar detalle/historial en `src/features/transactions/pages/TransactionDetailPage.tsx` con `src/features/transactions/services/transactionService.ts`, estados vacío/carga/403 y fechas/actor reales (FR-011, FR-018, FR-020–021). Depende de T020.

**Checkpoint**: Consulta y trazabilidad completas sin depender de arreglos en memoria.

---

## Phase 6: User Story 4 - Corrección y anulación (Priority: P1)

**Goal**: Edición autorizada y anulación lógica única, con historial y saldo correcto.

**Independent Test**: Cajero A corrige/anula en A, contador dentro de su ámbito; motivo obligatorio, versión obsoleta o segunda anulación se rechazan; no se crea inversa.

- [X] T022 [US4] Responsable: backend — preparar pruebas de autorización, periodo origen/destino, versión `If-Match`, motivo, doble anulación, cambios antes/después, saldo una sola vez e idempotencia en `server/tests/integration/transactions-change.test.ts` (FR-010, FR-012–014, FR-018; SC-002, SC-004).
- [X] T023 [US4] Responsable: backend — implementar `PATCH /transactions/{id}` y `POST /transactions/{id}/annul` en `server/src/modules/transactions/routes.ts`, `server/src/modules/transactions/controller.ts`, `server/src/modules/transactions/service.ts` y `server/src/modules/transactions/repository.ts`: bloquear tienda/periodos en orden estable y rechazar periodos cerrados de origen y destino antes de modificar o anular, comparar versión, autorizar ámbito, validar egreso corregido, guardar estado/versión/evento/motivo de forma atómica; no crear inversa ni permitir segunda anulación (FR-010, FR-012–014, FR-018). Depende de T016.
- [X] T024 [US4] Responsable: frontend — agregar edición en `src/features/transactions/pages/TransactionEditPage.tsx` y conectar `src/components/AnulacionScreen.tsx` y `src/components/TransaccionesAnuladasScreen.tsx` con `src/features/transactions/services/transactionService.ts`; enviar versión y motivo, mostrar 409/403 y sustituir textos de “fondos revertidos” por anulación lógica sin alterar estilo (FR-012–014, FR-021). Depende de T023.

**Checkpoint**: Historial inmutable y saldos después de corrección/anulación coinciden con movimientos vigentes.

---

## Phase 7: User Story 5 - Periodos mensuales (Priority: P1)

**Goal**: Cierre por contador autorizado y bloqueo de cualquier cambio en mes cerrado, sin reapertura.

**Independent Test**: Cerrar A no cierra B; altas, correcciones y anulaciones de A cerrado fallan sin cambios parciales, incluso si se intenta mover la fecha.

- [X] T025 [US5] Responsable: backend — preparar pruebas de cierre por tienda, contador autorizado, meses anteriores abiertos, carrera cierre/registro y rechazo de alta/edición/anulación en cerrado en `server/tests/integration/periods.test.ts` (FR-008, FR-015–016; SC-001).
- [X] T026 [US5] Responsable: backend — implementar listado/cierre en `server/src/modules/periods/routes.ts`, `server/src/modules/periods/controller.ts`, `server/src/modules/periods/service.ts`, `server/src/modules/periods/repository.ts` y verificar en `server/src/modules/transactions/service.ts` los periodos de origen y destino dentro del mismo bloqueo; atribuir cierre, impedir reapertura y cubrir `/periods` y `/periods/{storeId}/{month}/close` (FR-008, FR-015–016). Depende de T016 y T023.
- [X] T027 [US5] Responsable: frontend — agregar vista mensual en `src/features/periods/pages/PeriodsPage.tsx` y servicio en `src/features/periods/services/periodService.ts`; habilitar cierre solo al contador autorizado, mostrar responsable/fecha y errores de periodo cerrado sin introducir cierres diarios (FR-015–016, FR-021). Depende de T026.

**Checkpoint**: Cierres y operaciones financieras son coherentes bajo concurrencia.

---

## Phase 8: User Story 6 - Reportes y consolidado (Priority: P2)

**Goal**: Inicio y Reportes muestran ingresos, egresos y saldo neto del rango; el saldo vigente de tienda se distingue del neto filtrado.

**Independent Test**: En dos tiendas, los totales filtrados coinciden al céntimo con el detalle vigente autorizado y excluyen anuladas.

- [X] T028 [US6] Responsable: backend — preparar pruebas de agregados por rango/cuenta/tienda, exclusión única de anuladas, ámbito del gerente y contador, y 1 000 movimientos en `server/tests/integration/reports.test.ts` y `server/tests/performance/reports.test.ts` (FR-014, FR-017, FR-019–020; SC-002, SC-006).
- [X] T029 [US6] Responsable: backend — implementar `GET /reports/summary` en `server/src/modules/reports/routes.ts`, `server/src/modules/reports/controller.ts`, `server/src/modules/reports/service.ts` y `server/src/modules/reports/repository.ts`, con `income`, `expense`, `net` decimal-string PEN, desglose autorizado por tienda y consulta parametrizada de movimientos vigentes; no confundir cuenta clasificadora con cuenta bancaria (FR-014, FR-017, FR-019–020). Depende de T020 y T023.
- [X] T030 [US6] Responsable: frontend — sustituir `PlaceholderScreen` en Inicio/Reportes mediante `src/features/reports/pages/HomePage.tsx`, `src/features/reports/pages/ReportsPage.tsx` y `src/features/reports/services/reportService.ts`, preservando diseño y mostrando filtros, totales reales, estados vacíos y solo tiendas autorizadas (FR-017, FR-020–021). Depende de T029.

**Checkpoint**: Las seis historias son demostrables con datos persistidos.

---

## Phase 9: Polish & Cross-Cutting Concerns

**Purpose**: Verificación final proporcional al riesgo, sin pruebas de navegador prolongadas.

- [X] T031 Responsable: orquestador — validar en `server/tests/contract/openapi.test.ts` todas las operaciones (método y ruta) declaradas en OpenAPI, utilizadas o no por el frontend contra `contracts/openapi.yaml`, incluidos esquemas de error 401/403/409/422, cookies/CSRF, idempotencia y versiones; corregir divergencias en archivos de sus responsables (FR-001–021).
- [X] T032 [P] Responsable: backend — ejecutar y ajustar `server/tests/integration/access.test.ts`, `server/tests/integration/transactions-change.test.ts`, `server/tests/integration/periods.test.ts` y `server/tests/integration/reports.test.ts` para seguridad, aislamiento A/B, exactitud decimal, carrera cierre/registro, doble anulación, auditoría e idempotencia; documentar JSDoc en `server/src/modules/transactions/service.ts` y `server/src/middleware/authorize.ts` donde el contrato no sea obvio (SC-001–004).
- [ ] T033 [P] Responsable: frontend — comprobar accesibilidad, foco/teclado, confirmación de saldo, carga/error y diseño en `src/components/RegistroScreen.tsx`, `src/components/AnulacionScreen.tsx`, `src/components/Sidebar.tsx` y `src/features/reports/pages/ReportsPage.tsx`; realizar validación manual breve de registro y búsqueda con 10 participantes representativos, sin navegador automatizado prolongado (FR-021; SC-005).
  - Avance: estados de carga/error, controles accesibles, confirmación de saldo, búsqueda en API y ajustes de diseño implementados; falta recibir y registrar los resultados de los 10 participantes y el recorrido visual/manual.
- [ ] T034 Responsable: orquestador — ejecutar `npm run lint`, `npm run build`, pruebas backend y recorrido de `quickstart.md`; medir SC-006 con 1 000 movimientos, registrar evidencia/pendientes en `specs/001-tesoreria-multisucursal/quickstart.md` y comprobar 21 FR/6 US, sin declarar pruebas no ejecutadas ni realizar Git o despliegue (SC-001–006). Depende de T031–T033.
  - Avance: lint, build y 36 pruebas backend aprobadas; consultas y reportes medidos con 1 000 movimientos. Evidencia y límites en `quickstart.md`. Falta aceptación manual de interfaz y medición de presentación completa; depende del cierre de T033.

---

## Dependencies & Execution Order

### Phase Dependencies

| Fase | Dependencias | Salida verificable |
| --- | --- | --- |
| Setup | Ninguna | Frontend intacto, backend preparado |
| Foundational | T001–T003; T006 tras T004–T005 | PostgreSQL y soporte común listos |
| US1 | Foundational | Identidad y ámbito reales |
| US2 | US1, catálogos y periodos abiertos | Primer flujo financiero persistido |
| US3 | US2 | Consulta e historial |
| US4 | US2; puede avanzar mientras US3 usa archivos distintos, coordinando `src/features/reports/pages/transactionService.ts` y repositorios | Corrección y anulación |
| US5 | US2 y US4 para el bloqueo completo | Cierre mensual |
| US6 | US2, consultas de US3 y efectos de US4 | Reportes consolidados |
| Final | US1–US6 | Pruebas y compilación |

### User Story Dependencies

- **US1 (P1)** entrega autenticación y ámbito; bloquea cualquier operación protegida.
- **US2 (P1)** depende de US1 y provee el primer incremento financiero completo.
- **US3 (P1)** depende de transacciones persistidas de US2; lectura/historial puede avanzar en paralelo con edición/anulación de US4, pero sus tareas backend no deben editar el mismo `src/features/reports/pages/repository.ts` simultáneamente.
- **US4 (P1)** depende de US2; sus eventos se muestran mediante US3. El backend acuerda una única propiedad temporal de `server/src/modules/transactions/{routes,controller,service,repository}.ts`.
- **US5 (P1)** depende de las mutaciones de US2 y US4 para comprobar todo bloqueo de cierre.
- **US6 (P2)** depende de consultas US3 y estados finales US4; UI de reportes puede prepararse mientras se termina la consulta backend si se respeta el OpenAPI.

### Within Each User Story

Primero definir y ejecutar las pruebas esenciales de la historia, después migraciones/modelos necesarios, servicios y repositorios, rutas/controladores y finalmente integración de la interfaz. Los tests pueden escribirse antes de la funcionalidad y deben pasar al cerrar el checkpoint. Una tarea `[P]` solo se inicia cuando sus dependencias están completas y no comparte archivo en edición con otra.

### Parallel Opportunities

| Ventana | Tareas simultáneas posibles | Límite de archivos |
| --- | --- | --- |
| Tras T001 | T002 backend y T003 frontend | `server/` frente a `src/shared/` |
| Tras T004 y T005 | Pruebas T007 y aprovisionamiento T008 | `server/tests/integration/access.test.ts` frente a `server/src/infrastructure/db/bootstrap.ts` |
| Tras US1 | T014 backend y T015 frontend, mientras T013 prepara pruebas | Catálogo backend, pantallas existentes y tests distintos |
| Tras T016 | T019 consultas y T022 corrección pueden prepararse | Solo tests distintos; T020 y T023 comparten módulo y requieren propiedad secuencial |
| Tras T029 | T030 frontend y preparación de T031 contrato | `src/features/reports/` frente a `server/tests/contract/` |
| Verificación final | T032 backend y T033 frontend | `server/` frente a `src/` |

## Parallel Example: User Story 2

```text
T013 backend: pruebas en server/tests/unit/money.test.ts y server/tests/integration/transactions-create.test.ts
T014 backend: catálogo en server/src/modules/catalog/
T015 frontend: ConfiguracionScreen.tsx, ConceptosScreen.tsx y accountService.ts
```

T013–T015 pueden avanzar con archivos diferentes después de US1; T016 consume el catálogo y T017 consume la API. El orquestador reconcilia el contrato antes de T018.

## Implementation Strategy

### MVP First (User Stories 1–2)

Completar Setup y Foundational, luego US1 y US2. Esto entrega identidad real, catálogos mínimos, registro persistente y saldo de tienda. Detenerse en T018 para verificar seguridad, PEN exacto y persistencia antes de ampliar correcciones, cierres y reportes. El MVP solicitado completo requiere US1–US6 y la fase final.

### Incremental Delivery

Cerrar el checkpoint de cada historia sin publicar ni desplegar automáticamente. Integrar progresivamente los componentes del prototipo, retirando simulaciones por flujo. Los contratos OpenAPI y el modelo de datos son referencia común; cualquier cambio que afecte a otro agente se concilia con el orquestador antes de editar.

## Notes

- Cada responsable trabaja sobre los archivos asignados. Si una tarea toca un archivo compartido, se serializa la edición y se comunica el relevo.
- Ninguna tarea incluye inventario, SUNAT, partida doble, migración Access o exportación avanzada.
- Los ejemplos del prototipo en USD, la sesión ficticia y los saldos simulados nunca se usan como información real.
- No se hacen commits, push ni despliegues sin autorización del usuario.
