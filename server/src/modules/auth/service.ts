import argon2 from 'argon2';
import { randomBytes } from 'node:crypto';
import { pool } from '../../infrastructure/db/pool.js';
import { ApiError } from '../../shared/errors.js';
import { context,hash } from '../../middleware/session.js';
import { userByEmail } from './repository.js';
import { revokeSession } from '../../infrastructure/session/store.js';
const attempts=new Map<string,{count:number,until:number}>();
export async function login(email:string,password:string) { const key=email.toLowerCase(); const state=attempts.get(key); if(state && state.count>=5 && state.until>Date.now()) throw new ApiError(429,'TOO_MANY_REQUESTS','Espere antes de reintentar'); const user=await userByEmail(email); const valid=user?.active && await argon2.verify(user.password_hash,password).catch(()=>false); if(!valid) { const count=(state?.until??0)>Date.now()?(state?.count??0)+1:1; attempts.set(key,{count,until:Date.now()+15*60_000}); throw new ApiError(401,'UNAUTHORIZED','Credenciales inválidas'); } attempts.delete(key); const token=randomBytes(32).toString('base64url'); const csrfToken=randomBytes(32).toString('base64url'); const row=(await pool.query("INSERT INTO auth_sessions(user_id,token_hash,csrf_hash,expires_at) VALUES($1,$2,$3,now()+interval '12 hours') RETURNING id",[user.id,hash(token),hash(csrfToken)])).rows[0]; return {token,context:{...await context(user.id,row.id,hash(csrfToken)),csrfToken}}; }
export async function logout(sessionId:string) { await revokeSession(sessionId); }
