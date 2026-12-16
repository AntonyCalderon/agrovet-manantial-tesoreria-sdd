import { pool } from '../../infrastructure/db/pool.js';
import { bad,forbidden } from '../../shared/errors.js';
import { requireStore } from '../../middleware/authorize.js';
import type { Identity } from '../../middleware/session.js';
import { transactionById,transactionFromRow } from './repository.js';

const date=/^\d{4}-\d{2}-\d{2}$/;
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function parseFilters(query:Record<string,unknown>){
  const page=Number(query.page??1),pageSize=Number(query.pageSize??25);
  if(!Number.isInteger(page)||page<1||!Number.isInteger(pageSize)||pageSize<1||pageSize>100)throw bad('Paginación inválida');
  for(const key of ['from','to'])if(query[key]!==undefined&&(typeof query[key]!=='string'||!date.test(query[key] as string)))throw bad('Fecha inválida');
  if(query.from&&query.to&&query.from>query.to)throw bad('Rango de fechas inválido');
  for(const key of ['storeId','accountId'])if(query[key]!==undefined&&(typeof query[key]!=='string'||!uuid.test(query[key] as string)))throw bad('Identificador inválido');
  if(query.status!==undefined&&!['vigente','anulada'].includes(String(query.status)))throw bad('Estado inválido');
  if(query.q!==undefined&&(typeof query.q!=='string'||query.q.length>120))throw bad('Búsqueda inválida');
  return {page,pageSize,from:query.from as string|undefined,to:query.to as string|undefined,storeId:query.storeId as string|undefined,accountId:query.accountId as string|undefined,status:query.status as string|undefined,q:query.q as string|undefined};
}
export async function listTransactions(identity:Identity,query:Record<string,unknown>){
  if(!identity.permissions.includes('transactions.read'))throw forbidden();
  const f=parseFilters(query);if(f.storeId)requireStore(identity,f.storeId);
  const values:any[]=[identity.storeIds];const conditions=['t.store_id=ANY($1::uuid[])'];
  const add=(sql:string,value:unknown)=>{values.push(value);conditions.push(sql.replace('?',`$${values.length}`))};
  if(f.storeId)add('t.store_id=?',f.storeId);if(f.accountId)add('t.account_id=?',f.accountId);if(f.from)add('t.operation_date>=?',f.from);if(f.to)add('t.operation_date<=?',f.to);if(f.status)add('t.status=?',f.status);if(f.q){values.push(`%${f.q}%`);conditions.push(`(t.concept_text ILIKE $${values.length} OR t.id::text ILIKE $${values.length})`)}
  const where=conditions.join(' AND ');
  const client=await pool.connect();try{const total=Number((await client.query(`SELECT count(*) AS total FROM financial_transactions t WHERE ${where}`,values)).rows[0].total);const rows=(await client.query(`SELECT t.*,s.name AS store_name,a.name AS account_name,a.type,u.full_name AS creator_name FROM financial_transactions t JOIN stores s ON s.id=t.store_id JOIN financial_accounts a ON a.id=t.account_id JOIN users u ON u.id=t.created_by WHERE ${where} ORDER BY t.operation_date DESC,t.recorded_at DESC,t.id DESC LIMIT $${values.length+1} OFFSET $${values.length+2}`,[...values,f.pageSize,(f.page-1)*f.pageSize])).rows;return {items:rows.map(transactionFromRow),page:f.page,pageSize:f.pageSize,total}}finally{client.release()}
}
export async function getTransaction(identity:Identity,id:string){if(!identity.permissions.includes('transactions.read'))throw forbidden();if(!uuid.test(id))throw bad('ID inválido');const client=await pool.connect();try{const tx=await transactionById(client,id);if(!tx)return undefined;requireStore(identity,tx.storeId);return tx}finally{client.release()}}
