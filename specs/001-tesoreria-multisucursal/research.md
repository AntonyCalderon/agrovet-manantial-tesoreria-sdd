# Investigación y decisiones técnicas: tesorería multisucursal

**Fecha**: 2026-12-11  
**Base**: [spec.md](spec.md), constitución 1.0.0 y prototipo en `src/`.

## Arquitectura

**Decisión**: cliente web React y API HTTP en un monolito modular en capas, con una sola base PostgreSQL central. Cada módulo agrupa rutas, controladores, servicios de negocio y repositorios; las dependencias fluyen hacia reglas de negocio y contratos explícitos.

**Razón**: el dominio exige transacciones consistentes, autorización por tienda y consultas consolidadas. Un único backend y una única base permiten coordinar esas reglas con menos despliegues y menos comunicación distribuida. El frontend existente puede evolucionar por pantalla.

**Alternativas evaluadas**: frontend conectado directamente a PostgreSQL (no permite proteger reglas y permisos); microservicios (añaden coordinación transaccional y operación sin necesidad del MVP); arquitectura hexagonal completa (más abstracciones que las requeridas ahora).

## Stack

| Decisión | Razón | Alternativa considerada |
| --- | --- | --- |
| Mantener React, TypeScript, Vite, Tailwind CSS, lucide-react y motion | Ya sostienen la interfaz exportada; conservan apariencia y navegación con cambios graduales | Reescribir frontend: coste sin beneficio para el MVP |
| Node.js 26 LTS y TypeScript para backend | Continuidad de lenguaje y compatibilidad con el entorno existente; línea LTS actual | Otro runtime/lenguaje: duplicaría conocimientos y herramientas |
| Express 4.x con último parche compatible | `package.json` ya declara Express 4 y sigue soportado; superficie simple para API modular | Express 5: soportado, pero introduce cambios incompatibles sin necesidad actual |
| PostgreSQL | Aprobado por el usuario; ofrece transacciones, restricciones, bloqueo y tipos monetarios exactos | Otro motor: contradice decisión aprobada |
| OpenAPI 3.0.3 para contratos HTTP | Define formas y errores compartidos entre frontend y backend antes de implementar | Contratos informales: riesgo de divergencia |
| Pruebas unitarias de reglas, integración de repositorios/API y validación de contrato | Enfoque proporcional al riesgo financiero y de permisos | Solo pruebas manuales: no detectan regresiones críticas |

La [tabla de versiones de Node.js](https://nodejs.org/en/about/previous-releases) indica Node 26 como LTS. [Express](https://expressjs.com/en/support/) mantiene soporte para 4.x y 5.x, y su [guía de migración](https://expressjs.com/en/guide/migrating-5/) documenta incompatibilidades de 5.x. La elección no instala ni actualiza paquetes en esta fase.

## Integridad monetaria y saldos

**Decisión**: almacenar importes en `NUMERIC(18,2)` y manejar decimales como cadenas en el contrato, validando exactamente dos decimales y valor positivo. Los saldos se derivan de movimientos vigentes: suma de ingresos menos suma de egresos, por tienda o filtro autorizado. No se mantiene una cifra editable como fuente principal.

**Razón**: evita errores de punto flotante y saldos desfasados. [PostgreSQL documenta](https://www.postgresql.org/docs/current/datatype-numeric.html) que `numeric` permite cálculo decimal exacto. La precisión elegida es un límite técnico revisable si el volumen financiero real lo requiere.

**Alternativa evaluada**: `float` en memoria y saldos precalculados mutables; ambos elevan el riesgo de redondeo o doble descuento en correcciones y anulaciones.

## Consistencia y concurrencia

**Decisión**: cada alta, corrección, anulación o cierre usa una transacción de base de datos. Para cambios financieros, bloquear el recurso de coordinación de la tienda y el periodo mensual antes de releer saldo, permisos y estado; comprobar versión del movimiento en correcciones; registrar cambio y auditoría en la misma transacción. La confirmación de saldo insuficiente no omite el recálculo al guardar. Usar clave de idempotencia para altas y demás acciones de escritura relevantes.

**Razón**: evita registros duplicados, carreras entre cierre y modificación, y confirmaciones basadas en un saldo obsoleto. El bloqueo y el aislamiento se precisan en [data-model.md](data-model.md). [PostgreSQL explica](https://www.postgresql.org/docs/current/transaction-iso.html) los niveles de aislamiento y el comportamiento de lecturas concurrentes.

**Alternativas evaluadas**: solo validar en la interfaz o confiar en una lectura previa sin bloqueo; ninguna protege la decisión al momento de persistir.

## Autenticación, permisos y seguridad

**Decisión**: credenciales con hash resistente a ataques de diccionario (Argon2id), sesión de servidor mediante cookie `HttpOnly`, `Secure` y `SameSite`, protección frente a CSRF en operaciones de cambio, límites de intentos de acceso y consultas parametrizadas. La API verifica permisos y asignación de tienda en cada solicitud; el frontend solo adapta la navegación.

**Razón**: el prototipo acepta cualquier correo y muestra una sesión ficticia. La seguridad real debe depender del backend y no de elementos ocultos de la interfaz.

**Alternativa evaluada**: token persistido en almacenamiento accesible a JavaScript; aumenta exposición ante scripts maliciosos sin necesidad de la aplicación.

## Evolución del prototipo

**Decisión**: preservar `src/components` y la identidad visual al sustituir gradualmente el estado local y datos precargados por servicios HTTP y estado de servidor. Completar Inicio, Reportes y las funciones de administración y periodos dentro de la navegación actual. Corregir textos del prototipo que prometen reversión mediante transacción adicional.

**Razón**: conserva inversión visual y reduce el riesgo de una reescritura total. Las pantallas concretas y datos requeridos se detallan en [plan.md](plan.md).

**Alternativa evaluada**: reemplazo completo de la interfaz, que rompería la continuidad exigida por la constitución.
