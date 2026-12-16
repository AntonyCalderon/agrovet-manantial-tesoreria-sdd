import { afterAll,beforeAll,describe,expect,it } from 'vitest';
import request from 'supertest';
import argon2 from 'argon2';
import { app } from '../../src/app.js';
import { pool } from '../../src/infrastructure/db/pool.js';

describe.skipIf(!process.env.DATABASE_URL)('consulta de movimientos y ámbito',()=>{
  let userId:string,storeA:string,storeB:string,accountId:string,transactionId:string;
  const tag=crypto.randomUUID(),password='test-password-1234',email=`read-${tag}@example.invalid`;
  beforeAll(async()=>{
    userId=(await pool.query("INSERT INTO users(email,full_name,password_hash) VALUES($1,'Cajero', $2) RETURNING id",[email,await argon2.hash(password,{type:argon2.argon2id})])).rows[0].id;
    storeA=(await pool.query("INSERT INTO stores(code,name) VALUES($1,'A') RETURNING id",[`RA-${tag}`])).rows[0].id;
    storeB=(await pool.query("INSERT INTO stores(code,name) VALUES($1,'B') RETURNING id",[`RB-${tag}`])).rows[0].id;
    accountId=(await pool.query("INSERT INTO financial_accounts(code,name,type) VALUES($1,'Venta','ingreso') RETURNING id",[`R-${tag}`])).rows[0].id;
    await pool.query("INSERT INTO user_roles(user_id,role_id) SELECT $1,id FROM roles WHERE code='cajero'",[userId]);
    await pool.query('INSERT INTO user_stores(user_id,store_id) VALUES($1,$2)',[userId,storeA]);
    transactionId=(await pool.query("INSERT INTO financial_transactions(store_id,account_id,concept_text,amount,operation_date,created_by) VALUES($1,$2,'Venta alimento',100.00,'2026-10-15',$3) RETURNING id",[storeA,accountId,userId])).rows[0].id;
    await pool.query('INSERT INTO transaction_events(transaction_id,kind,actor_id,after_state) VALUES($1,$2,$3,$4)',[transactionId,'registro',userId,JSON.stringify({amount:'100.00'})]);
  });
  afterAll(async()=>{if(!userId)return;await pool.query('DELETE FROM transaction_events WHERE actor_id=$1',[userId]);await pool.query('DELETE FROM financial_transactions WHERE created_by=$1',[userId]);await pool.query('DELETE FROM auth_sessions WHERE user_id=$1',[userId]);await pool.query('DELETE FROM user_stores WHERE user_id=$1',[userId]);await pool.query('DELETE FROM user_roles WHERE user_id=$1',[userId]);await pool.query('DELETE FROM financial_accounts WHERE id=$1',[accountId]);await pool.query('DELETE FROM stores WHERE id=ANY($1)',[[storeA,storeB]]);await pool.query('DELETE FROM users WHERE id=$1',[userId])});
  it('filtra, pagina y entrega detalle e historial',async()=>{const agent=request.agent(app);expect((await agent.post('/api/auth/login').send({email,password})).status).toBe(200);const page=await agent.get(`/api/transactions?storeId=${storeA}&from=2026-10-01&to=2026-10-31&page=1&pageSize=1`);expect(page.status).toBe(200);expect(page.body.total).toBe(1);expect(page.body.items[0].id).toBe(transactionId);expect((await agent.get(`/api/transactions/${transactionId}`)).body.amount).toBe('100.00');const history=await agent.get(`/api/transactions/${transactionId}/history`);expect(history.status).toBe(200);expect(history.body[0].action).toBe('registro')});
  it('rechaza tienda B incluso con filtro o URL directa',async()=>{const agent=request.agent(app);await agent.post('/api/auth/login').send({email,password});expect((await agent.get(`/api/transactions?storeId=${storeB}`)).status).toBe(403);expect((await agent.get(`/api/stores/${storeB}/balance`)).status).toBe(403)});
});
