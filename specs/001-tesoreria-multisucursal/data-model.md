# Modelo de datos — Tesorería multisucursal

**Estado:** diseño de Plan; no se han creado tablas ni ejecutado migraciones. Este modelo abarca conjuntamente las seis historias y los 21 requisitos de [spec.md](spec.md). PostgreSQL está aprobado para el MVP. Las cuentas son **categorías de ingreso o egreso**, no cuentas bancarias.

## 1. Modelo conceptual

| Entidad | Responsabilidad | Relaciones principales |
| --- | --- | --- |
| Usuario | Identidad, credencial protegida y estado | Varios roles, varias tiendas autorizadas, sesiones y acciones financieras |
| Rol y permiso | Capacidades asignables sin implicar acceso a todas las tiendas | Usuarios ↔ roles ↔ permisos |
| Tienda | Ámbito de operaciones, saldos y cierres | Usuarios autorizados, transacciones y periodos |
| Cuenta financiera | Clasificación global con tipo ingreso o egreso | Una cuenta clasifica muchos movimientos; puede asociar conceptos |
| Concepto | Catálogo opcional; puede vincularse a una cuenta | Puede ser elegido por muchos movimientos; el texto usado se conserva en cada movimiento |
| Periodo mensual | Estado abierto/cerrado de un mes **por tienda** | Una tienda tiene un periodo por mes; su cierre lo realiza un usuario autorizado |
| Transacción financiera | Estado actual del movimiento, con importe exacto y ambas fechas | Pertenece a tienda, cuenta y creador; puede tener concepto de catálogo y eventos |
| Evento de transacción | Historial inmutable de alta, modificación y anulación | Cada evento pertenece a una transacción y un actor |
| Solicitud idempotente | Evita duplicar una mutación financiera reintentada | Asociada a actor y transacción afectada |
| Sesión | Inicio/cierre de sesión real | Pertenece a un usuario |

La autorización es la intersección del permiso por rol con la asignación vigente a la tienda. Un rol administrativo global permite gestionar configuración, pero no otorga por sí mismo operaciones financieras. El saldo de una tienda es la suma exacta de ingresos vigentes menos egresos vigentes de esa tienda; una transacción anulada no participa. Los reportes aplican además filtros de fecha, cuenta y tiendas autorizadas.

### Diagrama ER

```mermaid
erDiagram
    USERS ||--o{ USER_ROLES : tiene
    ROLES ||--o{ USER_ROLES : asigna
    ROLES ||--o{ ROLE_PERMISSIONS : habilita
    PERMISSIONS ||--o{ ROLE_PERMISSIONS : incluye
    USERS ||--o{ USER_STORES : autorizado
    STORES ||--o{ USER_STORES : permite
    USERS ||--o{ AUTH_SESSIONS : inicia
    STORES ||--o{ MONTHLY_PERIODS : contiene
    USERS ||--o{ MONTHLY_PERIODS : cierra
    STORES ||--o{ FINANCIAL_TRANSACTIONS : registra
    FINANCIAL_ACCOUNTS ||--o{ FINANCIAL_TRANSACTIONS : clasifica
    FINANCIAL_ACCOUNTS |o--o{ FINANCIAL_CONCEPTS : agrupa
    FINANCIAL_CONCEPTS |o--o{ FINANCIAL_TRANSACTIONS : seleccionado
    USERS ||--o{ FINANCIAL_TRANSACTIONS : crea
    USERS |o--o{ FINANCIAL_TRANSACTIONS : anula
    FINANCIAL_TRANSACTIONS ||--|{ TRANSACTION_EVENTS : historial
    USERS ||--o{ TRANSACTION_EVENTS : ejecuta
    USERS ||--o{ OPERATION_REQUESTS : solicita
    FINANCIAL_TRANSACTIONS ||--o{ OPERATION_REQUESTS : afectada
```

`MONTHLY_PERIODS` se relaciona lógicamente con cada transacción por `(store_id, mes de operation_date)`; no se guarda una segunda referencia al periodo en la transacción. Así se evita discordancia entre fecha y periodo. La relación de cierre con usuario es opcional mientras el periodo está abierto.

## 2. Modelo lógico relacional

| Relación | Clave primaria | Claves foráneas y candidatas | Cardinalidad / regla |
| --- | --- | --- | --- |
| `users` | `id` | `email` único sin distinción de mayúsculas | Usuario 1:N sesiones y acciones |
| `roles` | `id` | `code` único | Roles iniciales cajero, contador, sistemas, gerente; administrables |
| `permissions` | `code` | — | Códigos de capacidad, no implican ámbito |
| `user_roles` | `(user_id, role_id)` | A `users`, `roles` | Resuelve M:N usuario–rol |
| `role_permissions` | `(role_id, permission_code)` | A `roles`, `permissions` | Resuelve M:N rol–permiso |
| `stores` | `id` | `code` único | Tienda 1:N transacciones y periodos |
| `user_stores` | `(user_id, store_id)` | A `users`, `stores` | Resuelve M:N usuario–tienda |
| `auth_sessions` | `id` | `user_id`; `token_hash` único | Usuario 1:N sesiones |
| `financial_accounts` | `id` | `code` único | Cuenta 1:N transacciones; tipo fijo tras su creación |
| `financial_concepts` | `id` | `account_id` opcional | Concepto 0:N transacciones; cuenta 0:N conceptos |
| `monthly_periods` | `id` | `(store_id, month_start)` único; `closed_by` opcional | Un estado por tienda y mes |
| `financial_transactions` | `id` | `store_id`, `account_id`, `concept_id?`, `created_by`, `annulled_by?` | Cada movimiento tiene una tienda, cuenta y creador |
| `transaction_events` | `id` | `transaction_id`, `actor_id` | Una transacción tiene al menos evento de alta; después 0:N eventos |
| `operation_requests` | `(actor_id, idempotency_key)` | A usuario y transacción | Una mutación confirmada por clave de reintento |

Modelo normalizado: roles, permisos y ámbitos usan tablas de unión; la cuenta determina el tipo del movimiento, por lo que no se duplica `type` en `financial_transactions`. `concept_text` es una desnormalización deliberada: conserva la descripción que se usó aunque el catálogo cambie o se desactive. Las instantáneas de auditoría preservan estados anteriores sin sobrescribir el movimiento original.

## 3. Modelo físico PostgreSQL y diccionario de datos

Convenciones: `uuid` como identificador opaco generado en la aplicación o en PostgreSQL; `timestamptz` para instantes en UTC; `date` para fecha civil de operación; textos obligatorios se validan tras recortar espacios. Todas las FK financieras usan `ON DELETE RESTRICT`; las entidades referenciadas se desactivan, nunca se borran físicamente. El rol de la aplicación usa consultas parametrizadas y privilegios mínimos. Los campos `numeric` se serializan como cadenas decimales en las interfaces para no perder precisión en JavaScript.

### Acceso y ámbito

| Tabla | Campo : tipo | Reglas y significado |
| --- | --- | --- |
| `users` | `id uuid`; `email text`; `full_name text`; `password_hash text`; `active boolean`; `created_at timestamptz`; `updated_at timestamptz` | PK `id`; índice único sobre `lower(email)`; hash irreversible, nunca contraseña plana; textos no vacíos y fechas obligatorias |
| `roles` | `id uuid`; `code text`; `name text`; `active boolean` | PK `id`, `code` único; incluye cuatro roles iniciales, sin limitar el modelo a ellos |
| `permissions` | `code text`; `description text` | PK `code`; código estable para autorización, p. ej. `transactions.create`, `transactions.edit`, `transactions.annul`, `periods.close`, `reports.read`, `users.manage` |
| `user_roles` | `user_id uuid`; `role_id uuid` | PK compuesta; FK a `users` y `roles` |
| `role_permissions` | `role_id uuid`; `permission_code text` | PK compuesta; FK a `roles` y `permissions` |
| `stores` | `id uuid`; `code text`; `name text`; `active boolean`; `created_at timestamptz` | PK `id`, `code` único; una tienda desactivada conserva historial |
| `user_stores` | `user_id uuid`; `store_id uuid` | PK compuesta; FK a `users` y `stores`; representa ámbito actual de operaciones y lectura |
| `auth_sessions` | `id uuid`; `user_id uuid`; `token_hash text`; `created_at timestamptz`; `expires_at timestamptz`; `revoked_at timestamptz null` | PK `id`, FK usuario, hash único; `expires_at > created_at`; cierre de sesión fija `revoked_at` |

La asignación actual a tiendas se comprueba en cada lectura y escritura financiera; `created_by` y actores de auditoría permanecen como FK históricas aunque una asignación sea retirada. La visibilidad de la información histórica depende del ámbito actual del usuario.

### Catálogos y periodos

| Tabla | Campo : tipo | Reglas y significado |
| --- | --- | --- |
| `financial_accounts` | `id uuid`; `code text`; `name text`; `type text`; `active boolean`; `created_at timestamptz`; `updated_at timestamptz` | PK `id`, `code` único, `type CHECK IN ('ingreso','egreso')`; tipo inmutable tras crear; sin eliminación física si fue referenciada |
| `financial_concepts` | `id uuid`; `name text`; `account_id uuid null`; `active boolean`; `created_at timestamptz`; `updated_at timestamptz` | PK `id`, FK opcional a cuenta. `account_id` permite el vínculo que muestra el prototipo; sin vínculo es concepto general. Se conserva si fue usado |
| `monthly_periods` | `id uuid`; `store_id uuid`; `month_start date`; `status text`; `created_at timestamptz`; `closed_at timestamptz null`; `closed_by uuid null` | PK `id`; FK tienda y usuario de cierre; UNIQUE `(store_id, month_start)`; `month_start` debe ser primer día del mes; `status CHECK IN ('abierto','cerrado')`; cierre exige ambos campos no nulos; no reapertura en MVP |

Un concepto asociado a una cuenta solo puede elegirse junto con esa cuenta; un concepto general puede usarse con cualquier cuenta. La transacción siempre conserva `concept_text` para textos de catálogo o manuales. Los periodos se crean como abiertos para una tienda/mes al primer uso o al gestionarlos; la ausencia de fila no se interpreta como un cierre. El servicio debe obtener o crear y bloquear la fila antes de registrar.

### Movimientos, historial e idempotencia

| Tabla | Campo : tipo | Reglas y significado |
| --- | --- | --- |
| `financial_transactions` | `id uuid`; `store_id uuid`; `account_id uuid`; `concept_id uuid null`; `concept_text text`; `amount numeric(18,2)`; `currency char(3)`; `operation_date date`; `recorded_at timestamptz`; `created_by uuid`; `status text`; `version integer`; `updated_at timestamptz`; `annulled_at timestamptz null`; `annulled_by uuid null`; `annulment_reason text null` | PK `id`; FK a tienda, cuenta, concepto y usuarios; `amount > 0`, `currency='PEN'`, `version >= 1`, `status IN ('vigente','anulada')`; motivo, actor y fecha de anulación obligatorios juntos solo en estado anulado; `concept_text` no vacío. `recorded_at` no cambia al editar |
| `transaction_events` | `id uuid`; `transaction_id uuid`; `kind text`; `actor_id uuid`; `occurred_at timestamptz`; `before_state jsonb null`; `after_state jsonb`; `reason text null` | PK `id`; FK movimiento y actor; `kind IN ('registro','modificacion','anulacion')`; evento de registro sin estado previo; anulación con motivo; append-only. Instantáneas contienen montos como cadenas decimales, tienda, cuenta, concepto, fecha de operación y estado |
| `operation_requests` | `actor_id uuid`; `idempotency_key text`; `request_hash text`; `kind text`; `transaction_id uuid`; `response_data jsonb`; `completed_at timestamptz` | PK `(actor_id,idempotency_key)`; FK actor y movimiento; misma clave + carga igual devuelve resultado anterior; misma clave + carga distinta genera conflicto. Solo se confirma con la mutación exitosa |

`status='anulada'` no elimina ni crea movimiento inverso. Una modificación actualiza los datos vigentes y añade un evento con antes/después en la misma unidad atómica. La versión aumenta en cada modificación o anulación. Para una cuenta usada, el tipo no cambia; las cuentas inactivas no pueden seleccionarse para movimientos nuevos. Las reglas que cruzan tablas (cuenta activa, concepto compatible, periodo abierto, ámbito del usuario) se aplican en servicios y se protegen además con restricciones/activadores de integridad en migraciones cuando proceda. El acceso directo a tablas financieras queda restringido a la identidad de servicio.

## 4. Cardinalidades y restricciones críticas

1. `users` ↔ `roles` y `users` ↔ `stores` son M:N mediante tablas puente; `roles` ↔ `permissions` también es M:N. Los permisos financieros siempre se intersectan con `user_stores`.
2. Cada `financial_transaction` referencia exactamente una tienda, una cuenta y un creador; referencia cero o un concepto de catálogo. Una cuenta o concepto puede tener cero o muchas transacciones.
3. Hay cero o un `monthly_period` por pareja tienda/mes, y exactamente uno antes de mutar una transacción de ese mes. Un periodo cerrado no se reabre en el MVP.
4. Cada transacción tiene al menos un evento de creación; modificaciones y anulación añaden eventos posteriores. La creación, modificación, anulación y auditoría se confirman o revierten juntas.
5. El tipo ingreso/egreso se toma de la cuenta. Una transacción conserva el tipo a través de la cuenta referenciada; cambiar de cuenta en una modificación cambia la clasificación solo si ambas cuentas y el periodo están autorizados y abiertos.
6. La tienda de una transacción no se cambia mediante la edición del MVP. Si cambia la fecha de operación, se validan **tanto el mes de origen como el de destino** en esa tienda; ambos periodos deben estar abiertos. Una operación en periodo cerrado no se elude trasladándola a otro mes.
7. No se permite una segunda anulación ni edición de una transacción anulada. No se permite eliminación física de movimientos, eventos, cuentas o conceptos ya referenciados.

## 5. Índices justificados

| Índice | Consulta que favorece |
| --- | --- |
| `UNIQUE lower(users.email)`, `UNIQUE auth_sessions.token_hash` | Inicio de sesión e identificación de sesión sin duplicados |
| PK compuestas y reverso `(store_id,user_id)` en `user_stores` | Comprobación de ámbito y lista de usuarios de tienda |
| `UNIQUE (store_id,month_start)` en `monthly_periods` | Encontrar/bloquear mes de la tienda y evitar cierres duplicados |
| `(store_id,operation_date DESC,id)` parcial `WHERE status='vigente'` en transacciones | Saldo de tienda, rango y listados vigentes |
| `(store_id,status,operation_date DESC,id)` | Consultas de vigentes o anuladas por tienda y fecha |
| `(account_id,operation_date)` parcial `WHERE status='vigente'` | Reportes por cuenta y rango |
| `(transaction_id,occurred_at,id)` en `transaction_events` | Historial ordenado de un movimiento |
| PK `(actor_id,idempotency_key)` en `operation_requests` | Reintentos sin duplicados |

No se propone una tabla de saldos materializados ni índices de texto especiales para el MVP. Las consultas sobre ~1 000 movimientos se verificarán contra el objetivo de aceptación antes de introducir optimizaciones adicionales.

## 6. Transacciones y concurrencia

**Registro:** abrir transacción de base de datos; reservar clave de idempotencia; bloquear la fila de tienda y obtener/bloquear el periodo mensual; comprobar sesión, permiso, ámbito, cuenta y concepto; validar importe y fecha; recalcular saldo vigente de la tienda. Si un egreso lo supera sin confirmación, responder conflicto con advertencia **sin confirmar escritura alguna**. Con confirmación, volver a calcular bajo el mismo bloqueo y guardar movimiento, evento de creación y resultado idempotente; confirmar todo junto. La confirmación posterior usa clave nueva y revalida saldo.

**Modificación:** bloquear la tienda de la transacción y los periodos de origen/destino en orden estable; exigir `version` actual para impedir sobrescritura concurrente; comprobar ámbito y periodos abiertos; actualizar movimiento y versión; agregar evento antes/después y resultado idempotente; confirmar juntos. Una versión obsoleta produce conflicto sin cambios.

**Anulación:** mismos bloqueos y comprobaciones; exigir vigente, versión actual y motivo no vacío; cambiar solo el estado de la fila y registrar motivo, actor, fecha y evento. No insertar movimiento inverso. Una repetición con la misma clave devuelve el resultado previo; una segunda anulación nueva se rechaza.

**Cierre mensual:** bloquear primero la tienda y luego su fila de periodo, como las mutaciones; verificar permiso del contador y ámbito de tienda; pasar de abierto a cerrado, guardar actor y fecha. El bloqueo compartido por tienda serializa cierre y escrituras para que no aparezcan transacciones en un mes cerrado por carrera. No hay operación de reapertura.

**Lecturas financieras:** cálculo `SUM(importe ingreso vigente) - SUM(importe egreso vigente)` de transacciones persistidas y permitidas, usando la clasificación de cuenta. Los filtros de reporte se agregan a la consulta; las anuladas quedan excluidas una sola vez. Los importes se leen y suman como `numeric`, sin pasar por punto flotante binario. Las consultas autorizadas acotan tiendas antes de agregación.

## 7. Estrategia de migraciones y protección

1. Migraciones versionadas y repetibles solo una vez, aplicadas en orden: identidad/roles/tiendas; catálogos y periodos; movimientos e historial/idempotencia; índices y controles de integridad. El mismo conjunto crea el esquema en entornos nuevos.
2. Las migraciones incluyen restricciones, FK, índices y semillas de **códigos** de roles/permisos, pero no usuarios, contraseñas ni operaciones financieras ficticias. La cuenta inicial de Sistemas se aprovisiona mediante un proceso controlado fuera de datos de muestra.
3. Cada migración se revisa antes de ejecutar; los cambios de estructura se hacen de forma compatible con datos existentes y con estrategia de respaldo/reversión. No se ejecuta ninguna migración en esta fase.
4. La conexión del backend usa un rol con privilegios mínimos; secretos fuera del repositorio, transporte protegido, copias de seguridad y prueba periódica de restauración. Consultas siempre parametrizadas. Eventos de auditoría no se actualizan ni eliminan por el rol ordinario.

## 8. Cobertura del MVP

| Historias / requisitos | Soporte del modelo |
| --- | --- |
| US1, FR-001–003, FR-019 | `users`, `auth_sessions`, `roles`, `permissions`, tablas puente, `stores` |
| US2, FR-004–010 | `financial_accounts`, `financial_concepts`, `financial_transactions`, `monthly_periods`, `operation_requests` |
| US3, FR-011, FR-018 | Movimiento consultable, `transaction_events`, índices de filtro y ámbito |
| US4, FR-012–014 | Estado de anulación, versión, motivo/actor/fecha, eventos y agregado de vigentes |
| US5, FR-015–016 | Periodos mensuales por tienda con cierre atribuido y bloqueos |
| US6, FR-017, FR-020 | Agregados de transacciones persistidas, cuentas y tiendas autorizadas |
| FR-021 | El esquema proporciona identidad, catálogos, movimientos, historiales y reportes requeridos por las pantallas; el diseño visual corresponde a frontend |

El modelo es una propuesta técnica para implementar la especificación aprobada; los nombres de columnas, valores enumerados y límites de longitud concretos se revisan con el contrato API antes de crear migraciones.
