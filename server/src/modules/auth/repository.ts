import { pool } from '../../infrastructure/db/pool.js';
export async function userByEmail(email:string) { return (await pool.query('SELECT id,password_hash,active FROM users WHERE lower(email)=lower($1)',[email])).rows[0]; }
