import { createHash,randomUUID } from 'node:crypto';
import type { PoolClient } from 'pg';
import { inTransaction } from '../../infrastructure/db/transaction.js';
import { ApiError,bad,conflict,invalid } from '../../shared/errors.js';
import { cents,positiveCents } from '../../shared/money.js';
import { requireStore } from '../../middleware/authorize.js';
import type { Identity } from '../../middleware/session.js';
import { balance } from '../reports/balanceService.js';
import { transactionById } from './repository.js';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function date(value:unknown):string{if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value)||Number.isNaN(Date.parse(value))||new Date(value).toISOString().slice(0,10)!==value)throw invalid('Fecha inválida');return value}
/** Locks the store/month row before balance and insert, serializing registrations and future closes. */
async function openPeriod(c:PoolClient,storeId:string,operationDate:string){const month=operationDate.slice(0,7)+'-01';await c.query("INSERT INTO monthly_periods(store_id,month_start) VALUES($1,$2) ON CONFLICT(store_id,month_start) DO NOTHING",[storeId,month]);const row=(await c.query('SELECT status FROM monthly_periods WHERE store_id=$1 AND month_start=$2 FOR UPDATE',[storeId,month])).rows[0];if(row.status!=='abierto')throw conflict('Periodo cerrado',undefined,'PERIOD_CLOSED');}
export async function createTransaction(identity:Identity,body:any,key:string){
  if(!identity.permissions.includes('transactions.create'))throw new ApiError(403,'FORBIDDEN','Acceso denegado');
  if(typeof key!=='string'||key.length<8||key.length>200)throw bad('Idempotency-Key requerido');
  if(!body||typeof body!=='object'||!uuid.test(body.storeId??'')||!uuid.test(body.accountId??''))throw invalid('Tienda o cuenta inválida');
  requireStore(identity,body.storeId);
  const operationDate=date(body.operationDate),amount=body.amount,conceptText=typeof body.conceptText==='string'?body.conceptText.trim():'';
  positiveCents(amount);if(!conceptText||conceptText.length>500)throw invalid('Concepto requerido');
  if(body.conceptId!=null&&!uuid.test(body.conceptId))throw invalid('Concepto inválido');
  const normalized={storeId:body.storeId,accountId:body.accountId,conceptId:body.conceptId??null,conceptText,amount,operationDate,confirmInsufficientBalance:body.confirmInsufficientBalance===true,acknowledgedBalance:body.acknowledgedBalance??null};
  const requestHash=createHash('sha256').update(JSON.stringify(normalized)).digest('hex');
  return inTransaction(async c=>{
    await c.query('SELECT pg_advisory_xact_lock(hashtextextended($1,0))',[identity.id+':'+key]);
    const previous=(await c.query('SELECT request_hash,response_data FROM operation_requests WHERE actor_id=$1 AND idempotency_key=$2',[identity.id,key])).rows[0];
    if(previous){if(previous.request_hash!==requestHash)throw conflict('Clave de idempotencia reutilizada con otros datos',undefined,'IDEMPOTENCY_KEY_REUSED');return previous.response_data;}
    const store=(await c.query('SELECT id FROM stores WHERE id=$1 AND active FOR UPDATE',[body.storeId])).rows[0];if(!store)throw invalid('Tienda inactiva');
    await openPeriod(c,body.storeId,operationDate);
    const account=(await c.query('SELECT id,type FROM financial_accounts WHERE id=$1 AND active',[body.accountId])).rows[0];if(!account)throw invalid('Cuenta inactiva o inexistente');
    if(body.conceptId){const concept=(await c.query('SELECT id,account_id FROM financial_concepts WHERE id=$1 AND active',[body.conceptId])).rows[0];if(!concept||concept.account_id&&concept.account_id!==body.accountId)throw invalid('Concepto incompatible');}
    const current=await balance(body.storeId,c);
    if(account.type==='egreso'&&positiveCents(amount)>cents(current.balance)){
      if(!normalized.confirmInsufficientBalance||normalized.acknowledgedBalance!==current.balance)throw conflict('Saldo insuficiente; confirme el saldo vigente',{storeId:body.storeId,currentBalance:current.balance,currency:'PEN'},normalized.confirmInsufficientBalance?'BALANCE_CHANGED':'INSUFFICIENT_BALANCE_CONFIRMATION_REQUIRED');
    }
    const id=randomUUID();await c.query('INSERT INTO financial_transactions(id,store_id,account_id,concept_id,concept_text,amount,operation_date,created_by) VALUES($1,$2,$3,$4,$5,$6,$7,$8)',[id,body.storeId,body.accountId,body.conceptId??null,conceptText,amount,operationDate,identity.id]);
    const result=await transactionById(c,id);
    await c.query('INSERT INTO transaction_events(transaction_id,kind,actor_id,after_state) VALUES($1,$2,$3,$4)',[id,'registro',identity.id,JSON.stringify(result)]);
    await c.query('INSERT INTO operation_requests(actor_id,idempotency_key,request_hash,kind,transaction_id,response_data) VALUES($1,$2,$3,$4,$5,$6)',[identity.id,key,requestHash,'registro',id,JSON.stringify(result)]);
    return result;
  });
}

function mutationHeaders(key:string,versionHeader:string){if(typeof key!=='string'||!uuid.test(key))throw bad('Idempotency-Key UUID requerido');if(!/^"[1-9]\d*"$/.test(versionHeader))throw bad('If-Match requerido');return Number(versionHeader.slice(1,-1))}
async function replay(c:PoolClient,identity:Identity,key:string,hashValue:string){await c.query('SELECT pg_advisory_xact_lock(hashtextextended($1,0))',[identity.id+':'+key]);const previous=(await c.query('SELECT request_hash,response_data FROM operation_requests WHERE actor_id=$1 AND idempotency_key=$2',[identity.id,key])).rows[0];if(previous){if(previous.request_hash!==hashValue)throw conflict('Clave de idempotencia reutilizada',undefined,'IDEMPOTENCY_KEY_REUSED');requireStore(identity,previous.response_data.storeId);return previous.response_data}return undefined}
async function storeAndTransaction(c:PoolClient,identity:Identity,id:string){if(!uuid.test(id))throw bad('ID inválido');const found=(await c.query('SELECT store_id FROM financial_transactions WHERE id=$1',[id])).rows[0];if(!found)return undefined;requireStore(identity,found.store_id);await c.query('SELECT id FROM stores WHERE id=$1 FOR UPDATE',[found.store_id]);const row=(await c.query("SELECT t.*,a.type FROM financial_transactions t JOIN financial_accounts a ON a.id=t.account_id WHERE t.id=$1 FOR UPDATE OF t",[id])).rows[0];return row}
async function remember(c:PoolClient,identity:Identity,key:string,hashValue:string,kind:string,id:string,response:unknown){await c.query('INSERT INTO operation_requests(actor_id,idempotency_key,request_hash,kind,transaction_id,response_data) VALUES($1,$2,$3,$4,$5,$6)',[identity.id,key,hashValue,kind,id,JSON.stringify(response)])}
function requestDigest(kind:string,id:string,version:number,body:unknown){return createHash('sha256').update(JSON.stringify({kind,id,version,body})).digest('hex')}
/** Applies a correction atomically after store, origin month and destination month locks. */
export async function changeTransaction(identity:Identity,id:string,body:any,key:string,versionHeader:string){
  if(!identity.permissions.includes('transactions.edit'))throw new ApiError(403,'FORBIDDEN','Acceso denegado');const version=mutationHeaders(key,versionHeader);
  if(!body||typeof body!=='object'||Array.isArray(body)||!Object.keys(body).length)throw invalid('Cambios requeridos');
  const allowed=['accountId','conceptId','conceptText','amount','operationDate','confirmInsufficientBalance','acknowledgedBalance'];if(Object.keys(body).some(x=>!allowed.includes(x)))throw invalid('Campo no permitido');
  const hashValue=requestDigest('modificacion',id,version,body);
  return inTransaction(async c=>{const previous=await replay(c,identity,key,hashValue);if(previous)return previous;
    const row=await storeAndTransaction(c,identity,id);if(!row)return undefined;if(row.status!=='vigente')throw conflict('Movimiento anulado',undefined,'ALREADY_ANNULLED');if(row.version!==version)throw conflict('Versión obsoleta',undefined,'VERSION_CONFLICT');
    const newDate=body.operationDate===undefined?(row.operation_date instanceof Date?row.operation_date.toISOString().slice(0,10):row.operation_date):date(body.operationDate);
    const oldDate=row.operation_date instanceof Date?row.operation_date.toISOString().slice(0,10):row.operation_date;
    for(const day of [...new Set([oldDate,newDate])].sort())await openPeriod(c,row.store_id,day);
    const accountId=body.accountId??row.account_id;if(!uuid.test(accountId))throw invalid('Cuenta inválida');const account=(await c.query('SELECT type FROM financial_accounts WHERE id=$1 AND active',[accountId])).rows[0];if(!account)throw invalid('Cuenta inactiva');
    const conceptId=body.conceptId===undefined?row.concept_id:body.conceptId;if(conceptId!==null){if(!uuid.test(conceptId))throw invalid('Concepto inválido');const concept=(await c.query('SELECT account_id FROM financial_concepts WHERE id=$1 AND active',[conceptId])).rows[0];if(!concept||concept.account_id&&concept.account_id!==accountId)throw invalid('Concepto incompatible')}
    const conceptText=body.conceptText===undefined?row.concept_text:typeof body.conceptText==='string'?body.conceptText.trim():'';if(!conceptText||conceptText.length>500)throw invalid('Concepto inválido');
    const amount=body.amount??row.amount;positiveCents(amount);
    const current=await balance(row.store_id,c);const oldContribution=row.type==='ingreso'?cents(row.amount):-cents(row.amount);const available=cents(current.balance)-oldContribution;
    if(account.type==='egreso'&&positiveCents(amount)>available){if(body.confirmInsufficientBalance!==true||body.acknowledgedBalance!==current.balance)throw conflict('Saldo insuficiente; confirme el saldo vigente',{storeId:row.store_id,currentBalance:current.balance,currency:'PEN'},body.confirmInsufficientBalance?'BALANCE_CHANGED':'INSUFFICIENT_BALANCE_CONFIRMATION_REQUIRED')}
    const before=await transactionById(c,id);
    await c.query('UPDATE financial_transactions SET account_id=$1,concept_id=$2,concept_text=$3,amount=$4,operation_date=$5,version=version+1,updated_at=now() WHERE id=$6',[accountId,conceptId,conceptText,amount,newDate,id]);
    const after=await transactionById(c,id);await c.query('INSERT INTO transaction_events(transaction_id,kind,actor_id,before_state,after_state) VALUES($1,$2,$3,$4,$5)',[id,'modificacion',identity.id,JSON.stringify(before),JSON.stringify(after)]);await remember(c,identity,key,hashValue,'modificacion',id,after);return after;
  });
}
/** Logical annulment changes one row and appends one immutable event; it never inserts an inverse. */
export async function annulTransaction(identity:Identity,id:string,reasonValue:unknown,key:string,versionHeader:string){
  if(!identity.permissions.includes('transactions.annul'))throw new ApiError(403,'FORBIDDEN','Acceso denegado');const version=mutationHeaders(key,versionHeader);const reason=typeof reasonValue==='string'?reasonValue.trim():'';if(!reason||reason.length>500)throw invalid('Motivo requerido');const hashValue=requestDigest('anulacion',id,version,{reason});
  return inTransaction(async c=>{const previous=await replay(c,identity,key,hashValue);if(previous)return previous;const row=await storeAndTransaction(c,identity,id);if(!row)return undefined;if(row.status!=='vigente')throw conflict('Ya anulada',undefined,'ALREADY_ANNULLED');if(row.version!==version)throw conflict('Versión obsoleta',undefined,'VERSION_CONFLICT');const day=row.operation_date instanceof Date?row.operation_date.toISOString().slice(0,10):row.operation_date;await openPeriod(c,row.store_id,day);const before=await transactionById(c,id);
    await c.query("UPDATE financial_transactions SET status='anulada',version=version+1,updated_at=now(),annulled_at=now(),annulled_by=$1,annulment_reason=$2 WHERE id=$3",[identity.id,reason,id]);const after=await transactionById(c,id);await c.query('INSERT INTO transaction_events(transaction_id,kind,actor_id,before_state,after_state,reason) VALUES($1,$2,$3,$4,$5,$6)',[id,'anulacion',identity.id,JSON.stringify(before),JSON.stringify(after),reason]);await remember(c,identity,key,hashValue,'anulacion',id,after);return after;
  });
}
