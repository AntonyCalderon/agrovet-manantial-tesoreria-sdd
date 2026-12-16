import { pool } from '../db/pool.js';
export async function findActiveSession(tokenHash:string){return (await pool.query('SELECT id,user_id,csrf_hash FROM auth_sessions WHERE token_hash=$1 AND revoked_at IS NULL AND expires_at>now()',[tokenHash])).rows[0] as {id:string;user_id:string;csrf_hash:string}|undefined;}
export async function revokeSession(id:string){await pool.query('UPDATE auth_sessions SET revoked_at=now() WHERE id=$1 AND revoked_at IS NULL',[id]);}
