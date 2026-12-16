import { pool } from '../../infrastructure/db/pool.js';import { invalid } from '../../shared/errors.js';import { allStores } from './repository.js';
const val=(v:unknown,max:number)=>{if(typeof v!=='string'||!v.trim()||v.trim().length>max)throw invalid('Texto inválido');return v.trim()};
export async function list(ids?:string[]){return allStores(ids)}
export async function create(body:any){const row=(await pool.query('INSERT INTO stores(code,name) VALUES($1,$2) RETURNING id',[val(body.code,40),val(body.name,120)])).rows[0];return (await allStores()).find(s=>s.id===row.id)}
export async function update(id:string,body:any){if(body.name!==undefined)await pool.query('UPDATE stores SET name=$1 WHERE id=$2',[val(body.name,120),id]);if(body.status!==undefined){if(!['activo','inactivo'].includes(body.status))throw invalid('Estado inválido');await pool.query('UPDATE stores SET active=$1 WHERE id=$2',[body.status==='activo',id])}return (await allStores()).find(s=>s.id===id)}
