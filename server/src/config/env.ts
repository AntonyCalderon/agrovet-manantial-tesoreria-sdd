import 'dotenv/config';
export const env = {
  databaseUrl: process.env.DATABASE_URL ?? '',
  port: Number(process.env.PORT ?? 3001),
  production: process.env.NODE_ENV === 'production',
  webOrigin: process.env.WEB_ORIGIN ?? 'http://localhost:3000',
};
if (!env.databaseUrl && process.env.NODE_ENV !== 'test') throw new Error('DATABASE_URL requerida');
