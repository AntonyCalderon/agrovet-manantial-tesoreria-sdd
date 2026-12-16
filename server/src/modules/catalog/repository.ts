import { pool } from '../../infrastructure/db/pool.js';
export async function accounts(){return (await pool.query("SELECT id,code,name,type,CASE WHEN active THEN 'activo' ELSE 'inactivo' END AS status FROM financial_accounts ORDER BY name")).rows;}
export async function concepts(){return (await pool.query("SELECT id,name,account_id AS \"accountId\",CASE WHEN active THEN 'activo' ELSE 'inactivo' END AS status FROM financial_concepts ORDER BY name")).rows;}
