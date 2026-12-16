import type { RequestHandler } from 'express';
import { forbidden } from '../shared/errors.js';
export const permit=(code:string):RequestHandler=>(req,_res,next)=> req.identity?.permissions.includes(code)?next():next(forbidden());
/** Financial access requires both an effective role permission and current store assignment. */
export function requireStore(identity:Express.Request['identity'],storeId:string) { if(!identity?.storeIds.includes(storeId)) throw forbidden(); }
