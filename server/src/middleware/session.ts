import type { RequestHandler } from 'express';
import { createHash } from 'node:crypto';
import { pool } from '../infrastructure/db/pool.js';
import { ApiError } from '../shared/errors.js';
import { findActiveSession } from '../infrastructure/session/store.js';
export type Identity = { id:string; sessionId:string; csrfHash:string; permissions:string[]; storeIds:string[]; roleNames:string[]; user:{id:string;name:string;email:string;status:'activo'|'inactivo';roleIds:string[];storeIds:string[]}; stores:{id:string;code:string;name:string;status:'activo'|'inactivo'}[] };
declare global { namespace Express { interface Request { identity?: Identity } } }
export const hash = (value:string) => createHash('sha256').update(value).digest('hex');
export async function context(userId:string, sessionId:string, csrfHash:string):Promise<Identity> {
  const u=(await pool.query('SELECT id,email,full_name,active FROM users WHERE id=$1',[userId])).rows[0];
  if(!u?.active) throw new ApiError(401,'UNAUTHORIZED','Sesión inválida');
  const roles=await pool.query('SELECT r.id,r.name FROM roles r JOIN user_roles ur ON ur.role_id=r.id WHERE ur.user_id=$1 AND r.active',[userId]);
  const perms=await pool.query('SELECT DISTINCT rp.permission_code FROM role_permissions rp JOIN user_roles ur ON ur.role_id=rp.role_id JOIN roles r ON r.id=ur.role_id WHERE ur.user_id=$1 AND r.active',[userId]);
  const stores=await pool.query('SELECT s.id,s.code,s.name,s.active FROM stores s JOIN user_stores us ON us.store_id=s.id WHERE us.user_id=$1 AND s.active',[userId]);
  const storeRows=stores.rows.map(s=>({id:s.id,code:s.code,name:s.name,status:s.active?'activo':'inactivo' as 'activo'|'inactivo'}));
  return {id:userId,sessionId,csrfHash,permissions:perms.rows.map(x=>x.permission_code),storeIds:storeRows.map(s=>s.id),roleNames:roles.rows.map(x=>x.name),stores:storeRows,user:{id:u.id,name:u.full_name,email:u.email,status:'activo',roleIds:roles.rows.map(x=>x.id),storeIds:storeRows.map(s=>s.id)}};
}
export const requireSession:RequestHandler = async (req,_res,next) => { try { const token=req.cookies?.agrovet_session; if(!token) throw new ApiError(401,'UNAUTHORIZED','Sesión requerida'); const row=await findActiveSession(hash(token)); if(!row) throw new ApiError(401,'UNAUTHORIZED','Sesión inválida'); req.identity=await context(row.user_id,row.id,row.csrf_hash); next(); } catch(e) { next(e); } };
