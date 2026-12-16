# Guía de validación del MVP

Esta guía permite comprobar la implementación local. Los resultados esperados remiten a [spec.md](spec.md), el modelo a [data-model.md](data-model.md) y las interfaces a [contracts/openapi.yaml](contracts/openapi.yaml).

## Preparación de un entorno de prueba

1. Disponer de Node.js y PostgreSQL. Para pruebas automatizadas usar exclusivamente `agrovet_manantial_test` mediante la configuración raíz `.env.test`; verificar el nombre de la base antes de ejecutar comandos que escriban datos.
2. Instalar dependencias. Desde `server/`, cargar la configuración de prueba y ejecutar `npm run migrate` y `npm run bootstrap`. Iniciar la API con `npm run dev`.
3. Crear dos tiendas A y B; usuarios Cajero A, Cajero B, Contador autorizado para A y B, Sistemas y Gerente con ámbito definido; cuentas activas de ingreso y egreso, y un concepto de catálogo. Usar credenciales de prueba, nunca las del prototipo.
4. Abrir la aplicación desde la raíz con `npm run dev`. Ejecutar `npm run lint` y `npm run build` desde la raíz. Desde `server/`, con `.env.test` cargado, ejecutar `npm test`.

## Recorrido verificable

| Paso | Acción | Resultado esperado |
| --- | --- | --- |
| 1 | Abrir sin sesión; ingresar credenciales incorrectas y luego válidas; cerrar sesión | Acceso denegado hasta autenticar; tras salir, no se accede a datos protegidos (US1). |
| 2 | Como Cajero A, abrir transacciones de A e intentar obtener las de B | Solo A es visible; una solicitud directa fuera de ámbito tampoco revela B (US1, FR-019). |
| 3 | Registrar ingreso de S/ 100,00 y egreso de S/ 30,00 en A, con fecha de operación anterior en mes abierto | Ambos aparecen persistidos con usuario y fechas distintas; saldo vigente A = S/ 70,00 (US2). |
| 4 | Intentar egreso de S/ 80,00 sin confirmar; repetir y confirmar | Primer intento no escribe; segundo muestra advertencia y solo escribe al confirmar. Reintentar la misma operación no duplica el movimiento (US2). |
| 5 | Corregir un movimiento como Cajero A; consultar historial; anularlo con motivo y volver a intentar | Se conservan valores antes/después, actor y fecha; anulación única, sin movimiento inverso; saldo se recalcula una sola vez (US3–US4). |
| 6 | Buscar vigentes y anulados por fecha, cuenta y tienda; consultar detalle | Resultados y filtros corresponden a datos persistidos y ámbito autorizado; el original anulado sigue consultable (US3). |
| 7 | Como Contador autorizado, cerrar el mes de A; intentar crear, editar y anular movimientos de ese mes | Tres acciones rechazadas sin cambios parciales; B permanece según su propio periodo; no hay reapertura (US5). |
| 8 | Como Gerente, abrir Inicio y Reportes; filtrar A/B, fechas y cuenta; intentar registrar | Totales igualan el detalle vigente autorizado; el gerente no puede registrar (US6, US1). |
| 9 | Como Sistemas, inactivar una cuenta usada en un movimiento e intentar crear otro con ella | El movimiento histórico mantiene su cuenta; la inactiva no se usa en nuevas operaciones (FR-004–005). |

## Comprobaciones automatizadas necesarias

- Comparar importes y saldos al céntimo, incluso tras corrección y anulación (SC-002).
- Probar permisos de los cuatro roles y cruces entre tiendas tanto por interfaz como por API (SC-003).
- Probar carrera de dos ediciones, cierre simultáneo con registro y reintento con misma clave de idempotencia (FR-010, FR-015).
- Validar que contratos y respuestas de error coincidan con OpenAPI, incluido saldo insuficiente, periodo cerrado y conflicto de versión.
- Medir consultas y reportes con al menos 1 000 movimientos para SC-006; documentar resultados reales, no inferir aprobación.

## Evidencia de esta implementación

- Migraciones y preparación de la base de prueba ejecutadas; las pruebas de integración escribieron únicamente en `agrovet_manantial_test`. No se publican credenciales.
- `npm run lint` y `npm run build` terminaron correctamente. La suite de backend terminó con 11 archivos y 36 pruebas aprobadas, incluidas autenticación, permisos y aislamiento de tiendas, precisión de importes, idempotencia, concurrencia, periodos, historial y reportes.
- SC-006, capa backend: con 1 000 movimientos, 20 consultas de movimientos de 100 filas y 20 consultas de resumen cumplieron el límite de 3 segundos en al menos 19 de 20 mediciones de cada tipo. En ejecución aislada, la consulta de movimientos registró p95 de 32 ms y máximo de 80 ms. Falta medir la presentación completa en una prueba de aceptación sin navegador automatizado.
- Las pruebas API cubren los resultados financieros y de autorización de los pasos 1–9 del recorrido. El recorrido manual de interfaz, incluido el control visual, foco y teclado, no se ha registrado todavía como completado.
- SC-005 sigue pendiente: se necesitan los resultados observados de registro y búsqueda de 10 participantes representativos, con al menos 9 éxitos sin ayuda. No se atribuyen resultados a participantes sin evidencia.
- La comprobación de las seis historias y FR-001–FR-020 está respaldada por implementación y pruebas automatizadas según el alcance de cada caso. FR-021 tiene ajustes de interfaz implementados, pero su aceptación visual y manual sigue pendiente junto con SC-005. La medición completa de SC-006 también sigue pendiente.
- Estas verificaciones corrieron con Node.js 24.22.1; `server/package.json` declara Node.js 26 o superior. Se debe repetir la suite en la versión declarada antes de dar por validado ese entorno objetivo.
