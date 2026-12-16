# Implementation Plan: Tesorería multisucursal

**Branch**: `No creada (sin operaciones Git)` | **Date**: 2026-12-11 | **Spec**: [spec.md](spec.md)

**Input**: Especificación de las seis historias y 21 requisitos en `specs/001-tesoreria-multisucursal/spec.md`.

## Summary

Convertir el prototipo React de Google AI Studio en una aplicación web centralizada de tesorería para varias tiendas. Se adopta cliente-servidor con backend monolítico modular en capas, PostgreSQL aprobado por el usuario y contratos HTTP documentados en OpenAPI. La interfaz existente se integra por incrementos sin rediseñar la identidad visual. Los movimientos, cierres y auditoría se persisten de forma atómica; permisos y ámbito se verifican en el backend. Las decisiones y alternativas se justifican en [research.md](research.md).

## Technical Context

**Language/Version**: TypeScript en frontend y backend; Node.js 26 LTS para servidor; versión TypeScript existente `~5.8.2` como punto de partida, su actualización solo si compatibilidad lo exige.

**Primary Dependencies**: React 19, Vite 6, Tailwind CSS 4, lucide-react y motion existentes; Express 4.x soportado para API. Cliente PostgreSQL, hash Argon2id, sesiones persistidas y validación de entrada por seleccionar e incorporar durante Implement según los contratos; no se instalan en Plan.

**Storage**: PostgreSQL centralizado, aprobado previamente; modelo físico propuesto en [data-model.md](data-model.md).

**Testing**: pruebas unitarias de importes, saldos y permisos; integración de API con PostgreSQL aislado; contrato OpenAPI; pruebas de aceptación de las seis historias. Herramientas candidatas: Vitest y Supertest, a incorporar solo al implementar.

**Target Platform**: navegador web actual y servidor Node.js; interfaz adaptable a pantallas estrechas sin perder diseño.

**Project Type**: aplicación web cliente-servidor de tesorería multisucursal.

**Performance Goals**: objetivo SC-006: al menos 95 % de consultas y reportes de una muestra de 1 000 movimientos en 3 s o menos, medido desde la experiencia de usuario.

**Constraints**: PEN, importes positivos y dos decimales; no usar punto flotante para importes; historial y anulaciones lógicas; permisos por tienda; cierres mensuales sin reapertura en MVP; cero datos financieros simulados como reales; no ejecución de código/migraciones durante Plan.

**Scale/Scope**: cuatro actores, varias tiendas, seis historias y 21 requisitos; volumen de referencia de 1 000 movimientos para aceptación. Sin inventario, SUNAT, partida doble, migración Access ni exportación avanzada.

## Constitution Check

*GATE previo a investigación: aprobado. Revisión posterior al diseño: aprobada con decisiones documentadas.*

| Principio | Comprobación en este plan |
| --- | --- |
| Arquitectura modular y simple | Monolito modular en capas, responsabilidades separadas y sin servicios distribuidos; elección justificada en `research.md`. |
| Integridad financiera | Decimal exacto, transacción por cambio, bloqueo de concurrencia, idempotencia, historial y saldo derivado de vigentes. |
| Seguridad efectiva | Sesión real, hash, autorización y ámbito por tienda en servicios; consultas parametrizadas. |
| Continuidad del frontend | Se conservan componentes, estilos, navegación, tipografía e iconos; migración por pantalla. |
| Calidad proporcional | Pruebas concentradas en dinero, permisos, cierres, concurrencia y contratos; sin documentación de implementación redundante. |
| Coordinación | Modelo y OpenAPI acordados antes de implementar; agentes con propiedad de artefactos separada. |

La constitución 1.0.0 dejó el motor pendiente de Plan. La aprobación posterior del usuario fija PostgreSQL y este plan justifica su uso; no se modifica la constitución en este comando.

## Project Structure

### Documentation (this feature)

```text
specs/001-tesoreria-multisucursal/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── contracts/
│   └── openapi.yaml
├── quickstart.md
└── checklists/requirements.md
```

### Source Code (repository root)

**Estructura objetivo propuesta, todavía no creada:**

```text
src/                             # React existente; evolución gradual
├── app/                         # composición, sesión, navegación y layout
├── features/
│   ├── auth/                    # login y sesión
│   ├── admin/                   # usuarios, roles, permisos y tiendas
│   ├── accounts/                # cuentas clasificadoras
│   ├── concepts/                # catálogo de conceptos
│   ├── transactions/            # registro, consulta, edición, anulación, historial
│   ├── periods/                 # consulta y cierre mensual
│   └── reports/                 # Inicio, reportes y consolidado
├── shared/                      # cliente HTTP, formato PEN y componentes comunes
├── components/                  # pantallas actuales mientras se integran
├── assets/                      # recursos visuales existentes
└── index.css                    # estilos y tipografía existentes
server/
├── src/
│   ├── app.ts                   # ensamblaje de módulos y middleware
│   ├── config/                  # configuración validada
│   ├── middleware/              # sesión, CSRF, autorización, errores
│   ├── modules/
│   │   ├── auth/                # credenciales y sesiones
│   │   ├── access/              # usuarios, roles, permisos y ámbitos
│   │   ├── stores/              # tiendas
│   │   ├── catalog/             # cuentas y conceptos
│   │   ├── periods/             # periodos mensuales
│   │   ├── transactions/        # cambios financieros e historial
│   │   ├── reports/             # saldos y agregados
│   │   └── audit/               # consulta de trazas
│   ├── infrastructure/          # PostgreSQL, sesiones, criptografía
│   └── shared/                  # errores y dinero decimal
└── tests/                       # unidad, integración y contrato
```

**Structure Decision**: mantener `src/` como frontend real y añadir `server/`; migrar componentes existentes por funcionalidad solo cuando cada flujo se conecte. No crear carpetas vacías por anticipado. Cada módulo backend contiene `routes`, `controller`, `service`, `repository` y validaciones solo cuando se necesiten. Rutas reciben solicitudes; controladores transforman entrada/salida; servicios autorizan y aplican reglas; repositorios encapsulan SQL parametrizado. Ningún controlador ni componente React consulta PostgreSQL directamente.

Los servicios financieros coordinan validación, permisos, periodo, saldo, idempotencia y auditoría dentro de una transacción. Un middleware central resuelve sesión, CSRF, errores y códigos HTTP; las respuestas usan la forma documentada en OpenAPI. Documentar con JSDoc las funciones cuyo contrato o efecto no sea evidente, especialmente cálculo monetario, autorización, límites transaccionales y concurrencia; evitar comentarios que repitan el código.

### Responsabilidades y dependencias

```mermaid
flowchart LR
  UI[React: pantallas existentes] --> HTTP[Servicios HTTP por funcionalidad]
  HTTP --> API[Express: rutas y controladores]
  API --> S[Servicios de negocio]
  S --> R[Repositorios]
  R --> DB[(PostgreSQL central)]
  S --> AUTH[Autorización y ámbito]
  S --> AUD[Auditoría]
```

La dirección de dependencia evita ciclos: presentación → aplicación/servicios → persistencia. `transactions` consulta `periods`, `catalog` y `access` mediante interfaces de servicio; `reports` lee movimientos vigentes y ámbito autorizado; `audit` registra eventos dentro de la transacción que los origina. Los contratos compartidos se definen en [contracts/openapi.yaml](contracts/openapi.yaml), no en tipos React derivados de datos simulados.

### Módulos funcionales e integración

| Módulo | Responsabilidad | Datos y dependencia principal | Pantalla existente o destino |
| --- | --- | --- | --- |
| Acceso | Login, logout, sesión y perfil autorizado | Usuario, rol, permisos, tiendas | `LoginScreen`, `Header`, `Sidebar`; `CrearCuentaScreen` solo para alta administrada |
| Administración | Usuarios, roles, permisos y tiendas | Ámbito de usuario | Nuevas vistas en Configuración |
| Catálogos | Cuentas ingreso/egreso y conceptos | Referencias históricas | `ConfiguracionScreen`/Cuentas, `ConceptosScreen` |
| Transacciones | Alta, búsqueda, corrección, anulación e historial | Tienda, periodo, cuenta, actor, auditoría | `RegistroScreen`, `AnulacionScreen`, `TransaccionesAnuladasScreen`; detalle/edición nuevo |
| Periodos | Estado mensual y cierre por contador autorizado | Periodo por tienda, actor de cierre | Nueva vista dentro de navegación actual |
| Reportes | Ingresos, egresos, saldo y consolidado autorizado | Movimientos vigentes persistidos | Inicio y Reportes, hoy `PlaceholderScreen` |

### Contratos de pantalla

| Pantalla | Datos de API necesarios | Estados principales |
| --- | --- | --- |
| Login/Perfil | sesión actual, identidad, permisos, tiendas | error de credenciales, sesión vencida |
| Registro/Transacciones | tiendas autorizadas, cuentas activas, conceptos, lista filtrada, detalle, saldo de tienda | vacío, error, periodo cerrado, saldo insuficiente, conflicto de versión |
| Anulación/Anuladas/Historial | detalle vigente, versión, motivo, actor/fecha y cambios | anulación repetida, permiso denegado |
| Cuentas/Conceptos | catálogos y estados | inactivación, uso histórico |
| Configuración | usuarios, roles, permisos, asignaciones y tiendas | acceso restringido a Sistemas |
| Periodos | meses por tienda, estado y datos de cierre | cierre concurrente, sin reapertura |
| Inicio/Reportes | agregados y detalle por filtros de fecha, tienda y cuenta | carga, vacío, error, ámbito limitado |

El estado de formularios queda local; sesión y tienda seleccionada son estado compartido mínimo; datos remotos llegan por servicios de cada funcionalidad y un único cliente HTTP. Reutilizar Hanken Grotesk, paleta verde existente, `lucide-react` y transiciones `motion`. Adaptar navegación a viewport estrecho, etiquetas, foco, teclado y confirmación accesible sin rediseño. Cambiar los textos de “reversión de fondos” y “Monto Revertido” por el comportamiento aprobado de anulación lógica.

### Secuencia de integración

1. Preparar migraciones, sesión/usuarios/tiendas y ámbito; conectar Login y navegación con identidad real.
2. Conectar catálogos y periodos; retirar borrado físico de cuentas usadas y creación pública simulada.
3. Conectar registro, consultas y saldo con PEN exacto; retirar transacciones USD, fechas fijas y `parseFloat` del flujo financiero.
4. Integrar edición, anulación lógica, historial y conflictos de concurrencia.
5. Completar Inicio y Reportes con agregados persistidos; validar las seis historias y métricas de aceptación.

Esta secuencia expresa dependencias del diseño; las tareas ejecutables se definirán en `$speckit-tasks`.
