import { pool } from '../../infrastructure/db/pool.js';
export async function allStores(ids?:string[]){const result=await pool.query('SELECT id,code,name,active FROM stores WHERE ($1::uuid[] IS NULL OR id=ANY($1)) ORDER BY name',[ids??null]);return result.rows.map(s=>({id:s.id,code:s.code,name:s.name,status:s.active?'activo':'inactivo'}));}
