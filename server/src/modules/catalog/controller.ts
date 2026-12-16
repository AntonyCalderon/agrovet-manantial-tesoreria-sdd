import type { RequestHandler } from 'express';import * as s from './service.js';
const wrap=(fn:(req:any)=>Promise<any>,code=200):RequestHandler=>async(req,res,next)=>{try{const result=await fn(req);res.status(result===undefined?404:code).json(result??{code:'NOT_FOUND',message:'No encontrado'})}catch(e){next(e)}};
export const getAccounts=wrap(()=>s.listAccounts());export const postAccount=wrap(r=>s.createAccount(r.body),201);export const patchAccount=wrap(r=>s.patchAccount(r.params.accountId,r.body));
export const getConcepts=wrap(()=>s.listConcepts());export const postConcept=wrap(r=>s.createConcept(r.body),201);export const patchConcept=wrap(r=>s.patchConcept(r.params.conceptId,r.body));
