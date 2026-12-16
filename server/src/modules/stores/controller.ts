import type { RequestHandler } from 'express';import * as s from './service.js';
export const getStores:RequestHandler=async(req,res,next)=>{try{res.json(await s.list(req.identity?.permissions.includes('stores.manage')?undefined:req.identity?.storeIds))}catch(e){next(e)}};
export const postStore:RequestHandler=async(req,res,next)=>{try{res.status(201).json(await s.create(req.body))}catch(e){next(e)}};
export const patchStore:RequestHandler=async(req,res,next)=>{try{const result=await s.update(req.params.storeId,req.body);res.status(result?200:404).json(result??{code:'NOT_FOUND',message:'No encontrado'})}catch(e){next(e)}};
