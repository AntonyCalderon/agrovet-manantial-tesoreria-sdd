# Feature Specification: Tesorería multisucursal

**Feature Branch**: `No creada; el usuario prohibió operaciones Git`

**Created**: 2026-12-11

**Status**: Approved

**Input**: Solicitud del usuario del 2026-12-11 para convertir el prototipo de Google AI Studio en el MVP de tesorería multisucursal, con las decisiones de negocio y exclusiones expresamente aprobadas.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Acceso y administración básica (Priority: P1)

Sistemas administra usuarios, roles, permisos, tiendas y asignaciones; cada persona inicia y cierra sesión y solo accede a funciones e información autorizadas. El gerente tiene acceso de consulta sin capacidad de registrar movimientos.

**Why this priority**: Ninguna operación financiera debe estar disponible sin identidad y ámbito comprobados.

**Independent Test**: Con usuarios de los cuatro roles y dos tiendas, comprobar inicio y cierre de sesión, acceso permitido y rechazo de acciones y datos fuera del ámbito de cada usuario.

**Acceptance Scenarios**:

1. **Given** un usuario activo con credenciales válidas, **When** inicia sesión, **Then** accede a sus funciones y tiendas autorizadas.
2. **Given** una contraseña incorrecta o una sesión cerrada, **When** intenta acceder a información protegida, **Then** no obtiene acceso ni datos financieros.
3. **Given** un cajero asignado solo a la tienda A, **When** busca información de la tienda B, **Then** la consulta se rechaza o no devuelve registros de B.
4. **Given** un gerente autenticado, **When** intenta registrar un movimiento, **Then** la operación se rechaza.

### User Story 2 - Registro y saldo vigente (Priority: P1)

El cajero registra ingresos y egresos de su tienda con cuenta, concepto de catálogo o texto manual, importe en PEN y fecha de operación. El sistema conserva aparte la fecha de registro, atribuye el usuario y calcula saldos a partir de movimientos persistidos.

**Why this priority**: Es el flujo operativo central y produce información financiera utilizable.

**Independent Test**: Registrar un ingreso y un egreso en una tienda y verificar que ambos persisten, que sus fechas y responsable son distinguibles y que el saldo vigente refleja sus efectos una sola vez.

**Acceptance Scenarios**:

1. **Given** una tienda y periodo abiertos, una cuenta activa del tipo elegido y un usuario habilitado, **When** registra un importe mayor que cero, **Then** el movimiento queda asociado a tienda, usuario, cuenta, concepto, fecha de operación y fecha de registro.
2. **Given** un concepto de catálogo o uno escrito manualmente, **When** guarda el movimiento, **Then** se conserva el concepto usado sin obligar a crear una entrada de catálogo para el texto manual.
3. **Given** una fecha anterior dentro de un periodo abierto, **When** registra el movimiento, **Then** se acepta y la fecha de registro indica cuándo se creó realmente.
4. **Given** un egreso superior al saldo vigente de la tienda, **When** intenta guardarlo, **Then** ve la advertencia y solo se registra si confirma expresamente.
5. **Given** un importe cero, negativo o inválido, **When** intenta guardar, **Then** se rechaza sin crear un movimiento parcial.

### User Story 3 - Consulta y trazabilidad de movimientos (Priority: P1)

Los usuarios autorizados consultan, buscan y filtran movimientos vigentes y anulados en su ámbito. Un contador revisa el historial de modificaciones y anulaciones para entender cómo se llegó al estado actual.

**Why this priority**: Permite revisar las operaciones y detectar errores sin depender de datos simulados.

**Independent Test**: Consultar movimientos de dos tiendas con un usuario limitado y otro de ámbito amplio; verificar filtros, detalles, historial y visibilidad de anulados.

**Acceptance Scenarios**:

1. **Given** movimientos persistidos de varias tiendas, **When** un usuario filtra por fecha, cuenta o tienda autorizada, **Then** obtiene solo resultados que cumplen los filtros y sus permisos.
2. **Given** una transacción anulada, **When** abre la consulta de anuladas, **Then** puede ver el registro original, motivo, responsable y fecha de anulación.
3. **Given** una transacción modificada, **When** revisa su historial, **Then** puede distinguir los valores anteriores y posteriores y la persona y fecha del cambio.

### User Story 4 - Corrección y anulación controladas (Priority: P1)

El personal autorizado corrige o anula movimientos de periodos abiertos. La anulación requiere motivo, conserva el movimiento original y lo retira del cálculo del saldo vigente sin crear una transacción inversa.

**Why this priority**: Evita alterar el resultado financiero sin dejar evidencia.

**Independent Test**: Modificar y anular movimientos en un periodo abierto; comprobar historial, permisos, saldo y rechazo de anulaciones repetidas.

**Acceptance Scenarios**:

1. **Given** un movimiento vigente de periodo abierto y un usuario autorizado, **When** lo modifica, **Then** se conserva el historial de valores anteriores y nuevos, responsable y fecha.
2. **Given** un movimiento vigente de periodo abierto, **When** un usuario autorizado lo anula con motivo, **Then** queda marcado como anulado, permanece consultable y deja de contribuir al saldo vigente una sola vez.
3. **Given** un movimiento ya anulado, **When** intentan anularlo otra vez, **Then** se rechaza sin cambiar saldo ni historial.
4. **Given** un usuario sin permiso, **When** intenta modificar o anular, **Then** la operación se rechaza y no modifica datos.

### User Story 5 - Control de periodos mensuales (Priority: P1)

El contador autorizado consulta y cierra periodos mensuales. Un periodo cerrado bloquea el registro, la modificación y la anulación de operaciones cuya fecha de operación pertenece a ese mes. No hay reapertura en el MVP.

**Why this priority**: Da estabilidad a la información financiera de meses cerrados.

**Independent Test**: Cerrar un mes y comprobar que las tres clases de cambios se rechazan para sus fechas, mientras siguen disponibles en un mes abierto.

**Acceptance Scenarios**:

1. **Given** un periodo mensual abierto, **When** lo cierra un contador autorizado, **Then** aparece como cerrado y se conserva quién y cuándo lo cerró.
2. **Given** un periodo cerrado, **When** intentan registrar, modificar o anular un movimiento de ese mes, **Then** la operación se rechaza sin cambios parciales.
3. **Given** un periodo anterior abierto, **When** un usuario autorizado registra una operación de ese mes, **Then** se acepta aunque la fecha de registro sea posterior.

### User Story 6 - Reportes y visión consolidada (Priority: P2)

Contador y gerente consultan ingresos, egresos, saldos e indicadores básicos por rango de fechas, cuenta y tienda, respetando su ámbito; el gerente puede ver el consolidado de las tiendas que tenga autorizadas.

**Why this priority**: Convierte los movimientos en información de gestión, después de asegurar el registro correcto.

**Independent Test**: Con movimientos vigentes, modificados y anulados en dos tiendas, comparar los totales visibles con el detalle autorizado para cada filtro.

**Acceptance Scenarios**:

1. **Given** movimientos persistidos, **When** consulta un reporte por rango, cuenta y tienda, **Then** ve ingresos, egresos y saldo coherentes con el detalle vigente filtrado.
2. **Given** movimientos anulados, **When** calcula un reporte o indicador vigente, **Then** esos movimientos no contribuyen al total.
3. **Given** un usuario con ámbito de una tienda, **When** intenta obtener un consolidado fuera de ese ámbito, **Then** no recibe datos de otras tiendas.

### Edge Cases

- Importe con más precisión que la permitida para PEN, vacío, cero o negativo: rechazarlo antes de registrar.
- Intentos repetidos de guardar una operación por reenvío de la misma solicitud: no duplicar el movimiento.
- Dos personas intentando modificar o anular el mismo registro: evitar sobrescribir silenciosamente un cambio concurrente.
- Cuenta inactiva o vinculada con movimientos históricos: no ofrecerla para nuevos movimientos y conservar legible el historial.
- Concepto de catálogo inactivo: conservar los movimientos anteriores que lo utilizaron; admitir texto manual según permiso de registro.
- Cambio de fecha de operación hacia un mes cerrado o desde un mes cerrado: aplicar el bloqueo correspondiente sin permitir eludir el cierre.
- Filtros sin resultados: mostrar estado vacío sin totales ficticios.
- Saldo insuficiente sin confirmación explícita: no registrar el egreso.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: El sistema DEBE autenticar usuarios reales, permitir cerrar sesión y negar el acceso a sesiones inválidas; las contraseñas DEBEN protegerse mediante hash seguro.
- **FR-002**: Sistemas DEBE poder administrar usuarios, roles, permisos, tiendas y asignaciones de tiendas. El sistema DEBE evaluar permisos y ámbito en cada operación protegida.
- **FR-003**: El cajero DEBE poder registrar movimientos de sus tiendas; el contador DEBE poder consultar y actuar según permisos; el gerente DEBE disponer solo de consulta y reportes; Sistemas DEBE poder administrar la configuración sin recibir por ello permiso implícito para registrar movimientos.
- **FR-004**: Las cuentas configurables por personal administrador autorizado DEBEN tener exactamente uno de los tipos ingreso o egreso. Representan categorías financieras y no requieren representar cuentas bancarias.
- **FR-005**: El sistema DEBE conservar cuentas usadas por movimientos históricos sin eliminación física que rompa su trazabilidad.
- **FR-006**: El sistema DEBE permitir administrar un catálogo de conceptos y seleccionar uno o ingresar texto manual al registrar movimientos.
- **FR-007**: Cada movimiento DEBE registrar tipo, cuenta compatible, concepto, importe mayor que cero en PEN, tienda, usuario responsable, fecha de operación y fecha de registro diferenciadas.
- **FR-008**: El sistema DEBE aceptar fechas de operación anteriores cuando pertenezcan a periodos abiertos y rechazar registros en periodos cerrados.
- **FR-009**: Antes de registrar un egreso que supere el saldo vigente de la tienda, el sistema DEBE advertirlo y requerir confirmación explícita; una cancelación no debe crear el movimiento.
- **FR-010**: Registrar, modificar y anular movimientos DEBE ser atómico, mantener importes precisos y evitar duplicaciones por reenvíos de la misma operación.
- **FR-011**: El sistema DEBE permitir consultar, buscar y filtrar transacciones por rango de fechas, cuenta y tienda dentro del ámbito autorizado, con acceso separado a anuladas.
- **FR-012**: El cajero DEBE poder modificar y anular directamente movimientos de su tienda y el contador los de su ámbito autorizado, siempre que el periodo esté abierto. El sistema DEBE exigir el permiso correspondiente y conservar los valores anteriores, los nuevos, responsable y fecha de cada cambio.
- **FR-013**: La anulación DEBE ser lógica, exigir motivo, conservar el registro original, impedir una segunda anulación y no crear una transacción inversa adicional.
- **FR-014**: Los ingresos, egresos, saldos y reportes vigentes DEBEN calcularse con información persistida y excluir las transacciones anuladas exactamente una vez.
- **FR-015**: El sistema DEBE gestionar periodos mensuales abiertos y cerrados, sin exigir cierres diarios, y bloquear registro, modificación y anulación de movimientos pertenecientes a periodos cerrados.
- **FR-016**: Un contador autorizado DEBE poder cerrar periodos mensuales de su ámbito; el cierre DEBE quedar atribuido a usuario y fecha. No se permite reabrir periodos en el MVP.
- **FR-017**: El sistema DEBE ofrecer reportes básicos de ingresos, egresos y saldo por rango de fechas, cuenta y tienda, además de una vista consolidada para quien tenga permiso.
- **FR-018**: El sistema DEBE conservar un historial consultable de modificaciones y anulaciones, con actor, fecha, motivo de anulación y cambios efectuados.
- **FR-019**: Las consultas y operaciones DEBEN impedir que usuarios operativos accedan a información de tiendas no autorizadas; los permisos DEBEN comprobarse del lado que protege los datos.
- **FR-020**: Los resultados financieros visibles DEBEN proceder de datos persistidos; los datos de muestra del prototipo no pueden presentarse como reales.
- **FR-021**: La aplicación DEBE conservar la identidad visual, navegación y componentes existentes cuando sean compatibles con estas reglas y distinguir funciones activas de pantallas todavía pendientes.

### Key Entities

- **Usuario**: Persona identificada que accede al sistema; se relaciona con roles, permisos, tiendas y operaciones realizadas.
- **Rol y permiso**: Conjunto de capacidades autorizadas y su ámbito de consulta o acción.
- **Tienda**: Sucursal cuyas operaciones se registran y consultan dentro de una base centralizada.
- **Cuenta financiera**: Categoría configurable de ingreso o egreso, con estado y referencia histórica.
- **Concepto**: Descripción de catálogo opcional; un movimiento también puede conservar texto manual.
- **Transacción**: Movimiento financiero con importe, tipo, cuenta, concepto, tienda, responsable, fechas y estado vigente o anulado.
- **Cambio o anulación**: Evidencia histórica de una modificación o anulación con actor, fecha, valores afectados y motivo cuando corresponda.
- **Periodo mensual**: Mes con estado abierto o cerrado y datos de su cierre.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: En la validación del MVP, el 100 % de los intentos de registro, modificación y anulación sobre meses cerrados se rechaza sin alterar los movimientos.
- **SC-002**: En casos de prueba con ingresos, egresos, modificaciones y anulaciones, el 100 % de los saldos y totales coincide al céntimo con el detalle vigente correspondiente.
- **SC-003**: En pruebas de los cuatro roles y al menos dos tiendas, el 100 % de los accesos fuera de permiso o ámbito se rechaza y no revela datos financieros.
- **SC-004**: El 100 % de las operaciones financieras completadas conserva tienda, responsable, fecha de operación y fecha de registro; el 100 % de las anulaciones conserva motivo e historial.
- **SC-005**: Al menos 9 de 10 participantes representativos completan el registro de un movimiento y la búsqueda de su resultado sin ayuda, conservando el flujo visual del prototipo.
- **SC-006**: En una muestra de 1 000 movimientos, el 95 % de las consultas de movimientos y reportes básicos presenta resultados en 3 segundos o menos durante la prueba de aceptación.

## Assumptions

- **Restricción tecnológica aprobada**: PostgreSQL es el motor de base de datos solicitado. Plan debe justificar su encaje y actualizar la decisión pendiente que la constitución de versión 1.0.0 dejó abierta; no se define aquí el esquema físico.
- Las asignaciones de tienda y los permisos concretos serán configurables; esta especificación no presupone que cada contador o gerente pueda ver todas las tiendas.
- La creación pública de cuentas que sugiere el prototipo no está aprobada como autoservicio. Sistemas administra las altas de usuario.
- La unidad monetaria inicial es PEN y no se contemplan conversiones de moneda en el MVP.
- No se incluye migración de datos históricos: las transacciones de ejemplo del prototipo son demostrativas y no se importan como operaciones reales.
- Inventarios, facturación electrónica SUNAT, contabilidad de partida doble, proyecciones avanzadas, gestión avanzada de acreedores y vencimientos, migración de Microsoft Access y exportación avanzada de reportes quedan fuera del MVP.
- La aplicación es web y las operaciones requieren acceso al sistema central; no se solicita modo desconectado.
- El cajero autorizado corrige y anula directamente en su tienda; no se requiere un flujo de solicitudes para esas acciones. El contador autorizado cierra periodos mensuales y no hay reapertura en el MVP.

### Correspondencia con el prototipo existente

| Funcionalidad del MVP | Pantalla o navegación actual | Estado observado y cambio funcional requerido |
| --- | --- | --- |
| Acceso y cierre de sesión | `LoginScreen`, `CrearCuentaScreen`, `Sidebar`, `Header` | El inicio acepta cualquier correo y la aplicación arranca autenticada; el alta es simulada. Sustituir por acceso real y administración de usuarios por Sistemas. |
| Transacciones, búsqueda y filtros | `RegistroScreen`, búsqueda en `Header` | Registra y filtra en memoria; faltan tienda, usuario, fecha de registro, saldos, filtros completos y persistencia. |
| Anulación y consulta de anuladas | `AnulacionScreen`, `TransaccionesAnuladasScreen` | Hay flujo visual y motivo, pero solo cambia estado en memoria; ajustar el texto que promete reversión de fondos para reflejar la regla aprobada. |
| Cuentas y conceptos | `ConfiguracionScreen`/ruta Cuentas, `ConceptosScreen` | Alta y eliminación en memoria; Cuentas y Configuración muestran el mismo componente. Adecuar tipos y preservación histórica. |
| Reportes y consolidado | rutas Reportes e Inicio, `PlaceholderScreen` | Solo hay pantallas de espera; requieren resultados de movimientos persistidos. |
| Tiendas, roles, permisos, periodos, modificaciones y auditoría | Sin pantalla funcional específica | Requieren incorporación al flujo visual existente, sin cambiar la identidad general. |
| Perfil | ruta Perfil, `PlaceholderScreen` | Solo pantalla de espera; puede mostrar identidad real sin ampliar el alcance de administración. |

El prototipo usa importes y cuentas de ejemplo en USD, fechas fijas y un perfil mostrado como texto fijo. Esos valores son demostrativos y no cumplen las reglas aprobadas de PEN, identidad real y datos persistidos.
