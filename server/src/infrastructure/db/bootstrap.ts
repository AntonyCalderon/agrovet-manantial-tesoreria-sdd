import argon2 from 'argon2';
import { pool } from './pool.js';
const definitions:Record<string,string[]>={
  sistemas:['users.manage','roles.manage','stores.manage','catalog.manage'],
  cajero:['transactions.create','transactions.read','transactions.edit','transactions.annul','balance.read'],
  contador:['transactions.read','transactions.edit','transactions.annul','balance.read','periods.close','reports.read','audit.read'],
  gerente:['transactions.read','balance.read','reports.read']
};
const client=await pool.connect();
try { await client.query('BEGIN');
  for(const code of [...new Set(Object.values(definitions).flat())]) await client.query('INSERT INTO permissions(code,description) VALUES($1,$2) ON CONFLICT DO NOTHING',[code,code]);
  for(const [code,perms] of Object.entries(definitions)) {const role=(await client.query('INSERT INTO roles(code,name) VALUES($1,$2) ON CONFLICT(code) DO UPDATE SET name=excluded.name RETURNING id',[code,code[0].toUpperCase()+code.slice(1)])).rows[0]; for(const permission of perms) await client.query('INSERT INTO role_permissions(role_id,permission_code) VALUES($1,$2) ON CONFLICT DO NOTHING',[role.id,permission]);}
  const email=process.env.BOOTSTRAP_EMAIL;const password=process.env.BOOTSTRAP_PASSWORD;const name=process.env.BOOTSTRAP_NAME;
  if(email||password||name) {if(!email||!name||!password||password.length<12) throw new Error('BOOTSTRAP_EMAIL, BOOTSTRAP_NAME y BOOTSTRAP_PASSWORD (12+ caracteres) requeridos');const exists=await client.query('SELECT 1 FROM users LIMIT 1');if(!exists.rowCount){const hash=await argon2.hash(password,{type:argon2.argon2id});const user=(await client.query('INSERT INTO users(email,full_name,password_hash) VALUES($1,$2,$3) RETURNING id',[email,name,hash])).rows[0];await client.query("INSERT INTO user_roles(user_id,role_id) SELECT $1,id FROM roles WHERE code='sistemas'",[user.id]);}}
  await client.query('COMMIT');
} catch(e){await client.query('ROLLBACK');throw e;} finally{client.release();await pool.end();}
