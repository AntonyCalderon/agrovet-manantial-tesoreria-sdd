import type { RequestHandler } from 'express';import * as service from './service.js';
export const history:RequestHandler=async(req,res,next)=>{try{const result=await service.history(req.identity!,req.params.transactionId);res.status(result?200:404).json(result??{code:'NOT_FOUND',message:'No encontrado'})}catch(e){next(e)}};
export const financialEvents:RequestHandler=async(req,res,next)=>{try{res.json(await service.financialEvents(req.identity!,req.query))}catch(e){next(e)}};
