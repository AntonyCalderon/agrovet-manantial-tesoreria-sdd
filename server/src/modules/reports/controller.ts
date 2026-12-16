import type { RequestHandler } from 'express';import { reportSummary } from './service.js';
export const getSummary:RequestHandler=async(req,res,next)=>{try{res.json(await reportSummary(req.identity!,req.query))}catch(e){next(e)}};
