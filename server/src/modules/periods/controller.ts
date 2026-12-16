import type { RequestHandler } from 'express';import * as service from './service.js';
export const getPeriods:RequestHandler=async(req,res,next)=>{try{res.json(await service.listPeriods(req.identity!,req.query))}catch(e){next(e)}};
export const postClose:RequestHandler=async(req,res,next)=>{try{const value=await service.closePeriod(req.identity!,req.params.storeId,req.params.month);res.status(value?200:404).json(value??{code:'NOT_FOUND',message:'No encontrado'})}catch(e){next(e)}};
