# Agrovet Manantial — tesorería multisucursal

Aplicación web para registrar y consultar ingresos y egresos en PEN por tienda. Incluye acceso por roles y tiendas, cuentas y conceptos, corrección y anulación con historial, cierres mensuales y reportes básicos. El proyecto se desarrolló con los artefactos SDD de Spec Kit en [`specs/001-tesoreria-multisucursal/`](specs/001-tesoreria-multisucursal/).

## Tecnologías

Frontend: React 19, TypeScript, Vite 6 y Tailwind CSS 4. API: Node.js, Express 4 y TypeScript. Persistencia: PostgreSQL con migraciones SQL. Pruebas: Vitest y Supertest.

## Ejecución local

1. Instala Node.js y PostgreSQL. El servidor declara Node.js 26 o superior como versión objetivo.
2. Instala dependencias en la raíz y en `server/` con `npm install`.
3. Copia `.env.example` a `server/.env` y configura una base PostgreSQL de desarrollo y las credenciales iniciales. No publiques archivos `.env`.
4. En `server/`, ejecuta `npm run migrate`, `npm run bootstrap` y `npm run dev`.
5. En la raíz, ejecuta `npm run dev`. La interfaz usa el puerto 3000 y la API el 3001 de forma predeterminada.

## Verificación y documentación

`npm run lint` y `npm run build` se ejecutan desde la raíz. Las pruebas de integración necesitan una base **exclusiva para pruebas** configurada mediante `DATABASE_URL`; no ejecutes las pruebas sobre una base de uso real. Los resultados registrados y los criterios pendientes están en [`quickstart.md`](specs/001-tesoreria-multisucursal/quickstart.md) y [`tasks.md`](specs/001-tesoreria-multisucursal/tasks.md).

La memoria académica está en [`documentacion/ProyectoFinal_mejorado.docx`](documentacion/ProyectoFinal_mejorado.docx). La documentación de la API está en [`contracts/openapi.yaml`](specs/001-tesoreria-multisucursal/contracts/openapi.yaml).
