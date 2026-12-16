import { readdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';
import { pool } from './pool.js';
const dir = join(dirname(fileURLToPath(import.meta.url)), '../../../migrations');
const client = await pool.connect();
try {
  await client.query('CREATE TABLE IF NOT EXISTS schema_migrations(name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())');
  for (const name of (await readdir(dir)).filter(x => x.endsWith('.sql')).sort()) {
    await client.query('BEGIN');
    try { const done = await client.query('SELECT 1 FROM schema_migrations WHERE name=$1',[name]); if (!done.rowCount) { await client.query(await readFile(join(dir,name),'utf8')); await client.query('INSERT INTO schema_migrations(name) VALUES($1)',[name]); } await client.query('COMMIT'); }
    catch(e) { await client.query('ROLLBACK'); throw e; }
  }
} finally { client.release(); await pool.end(); }
