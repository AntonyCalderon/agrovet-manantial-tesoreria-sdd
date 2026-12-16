<!--
Sync Impact Report
- Version change: plantilla sin ratificar -> 1.0.0
- Modified principles: cinco marcadores de principio -> Arquitectura modular y simple;
  Integridad financiera; Seguridad efectiva; Continuidad del frontend;
  Calidad proporcional al riesgo.
- Added sections: Restricciones del proyecto; Flujo de desarrollo y coordinación.
- Removed sections: ninguna; se reemplazaron los marcadores de la plantilla.
- Follow-up TODOs: ninguno.
Este reporte es temporal y debe retirarse antes de confirmar la constitución en Git.
-->
# Agrovet Manantial Constitution

## Core Principles

### I. Arquitectura modular y simple

La arquitectura DEBE seleccionarse y justificarse durante Plan según el problema, el MVP,
las restricciones y el prototipo existente. El código DEBE separar presentación, lógica de
negocio y persistencia, y organizarse por módulos funcionales con responsabilidades claras.
Las dependencias entre módulos y capas DEBEN ser explícitas y evitar ciclos. Se DEBEN aplicar
SOLID, KISS, YAGNI, DRY, alta cohesión y bajo acoplamiento de forma proporcional; cada
abstracción nueva DEBE resolver una necesidad concreta. Estas reglas facilitan cambios y
pruebas sin imponer una arquitectura o tecnología antes de evaluarla.

### II. Integridad financiera

Los importes monetarios DEBEN representarse y calcularse con precisión adecuada al dominio;
las operaciones financieras NO DEBEN depender de aritmética binaria de punto flotante sin
control de precisión. Cada operación DEBE validarse y persistirse de forma consistente y
transaccional. El diseño DEBE impedir duplicaciones y pérdidas de información, conservar el
historial de operaciones y anulaciones, y permitir rastrear quién realizó cada cambio. Ninguna
modificación financiera DEBE ejecutarse sin las validaciones y autorizaciones definidas para
la operación. Estas garantías protegen saldos, trazabilidad y capacidad de revisión.

### III. Seguridad efectiva

El sistema DEBE implementar autenticación real y verificar los permisos en el backend para
cada operación protegida. Las credenciales y la información financiera DEBEN resguardarse
durante almacenamiento, transmisión y acceso. El acceso a datos DEBE evitar consultas
inseguras y exposición de información no autorizada. La interfaz PUEDE reflejar permisos
para orientar al usuario, pero la autorización efectiva DEBE residir en el backend.

### IV. Continuidad del frontend

La implementación DEBE conservar el diseño visual generado en Google AI Studio y reutilizar
los componentes existentes cuando cumplan su función. Las interfaces, el estado y los
servicios de comunicación DEBEN tener responsabilidades separadas. Las interacciones
simuladas en memoria DEBEN identificarse como tales y sustituirse progresivamente por
operaciones reales conforme avance el MVP. La integración DEBE preservar la navegación y
la experiencia existente salvo que un requisito aprobado justifique un cambio.

### V. Calidad proporcional al riesgo

El trabajo DEBE priorizar un MVP funcional y ejecutar pruebas automatizadas proporcionales
al riesgo, con atención especial a cálculos, transacciones, permisos y contratos de
integración. Los resultados de pruebas DEBEN distinguir lo ejecutado y verificado de lo
pendiente. La documentación DEBE aportar información necesaria para implementar o revisar,
sin duplicar artefactos. Se DEBE evitar sobreingeniería y optimizar el consumo de tokens
mediante consultas y entregables pertinentes. Las pruebas prolongadas mediante navegador
automatizado REQUIEREN autorización previa.

## Restricciones del proyecto

- El punto de partida es un prototipo de Google AI Studio con interfaces, navegación e
  interacciones simuladas en memoria; su existencia NO acredita persistencia, autenticación
  ni operaciones financieras reales.
- El motor de base de datos y el framework backend permanecen sin selección definitiva.
  Durante Plan se DEBEN evaluar y justificar junto con la arquitectura propuesta.
- Los requisitos y las reglas de negocio DEBEN provenir de información confirmada. Las
  ambigüedades que afecten cálculos, permisos o datos DEBEN aclararse antes de implementar.
- No se DEBEN realizar commits, push ni despliegues sin autorización del usuario.

## Flujo de desarrollo y coordinación

- El orquestador coordina a los especialistas de base de datos, backend y frontend. Todos
  DEBEN trabajar con los mismos requisitos y reglas de negocio vigentes.
- Durante Specify se define el alcance y durante Plan se concilian el modelo de datos,
  los contratos API y las necesidades de las interfaces. El modelo y los contratos DEBEN
  acordarse antes de implementar las partes que dependen de ellos.
- Cada especialista DEBE comunicar decisiones que afecten a otros. El orquestador DEBE
  resolver incompatibilidades y asignar archivos de forma que ningún agente modifique el
  mismo archivo simultáneamente.
- Los incrementos DEBEN diferenciar propuesta, simulación, implementación, verificación y
  pendientes. Se DEBE consultar únicamente al especialista necesario para cada decisión.

## Governance

Esta constitución rige el trabajo de especificación, planificación, implementación y
revisión del proyecto. Toda excepción DEBE justificarse y aprobarse antes de aplicarse.
Las enmiendas DEBEN registrar el cambio y su motivo, revisar el impacto en artefactos
dependientes y obtener aprobación del usuario. La versión sigue SemVer: MAJOR para cambios
incompatibles de principios o reglas, MINOR para principios o secciones nuevas o ampliaciones
materiales, y PATCH para aclaraciones sin cambio normativo. En cada revisión se DEBE comprobar
la conformidad con estos principios, la coherencia entre requisitos, diseño, contratos y
pruebas, y el estado real de las funcionalidades. El flujo de referencia es
`D:/MiStaffIA/flujos-trabajo/desarrollo-sdd.md`.

**Version**: 1.0.0 | **Ratified**: 2026-12-11 | **Last Amended**: 2026-12-11
