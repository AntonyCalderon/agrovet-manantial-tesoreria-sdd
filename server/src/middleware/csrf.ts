import type { RequestHandler } from 'express';
import { forbidden } from '../shared/errors.js';
import { hash } from './session.js';
export const csrf:RequestHandler=(req,_res,next)=>{ const token=req.header('X-CSRF-Token'); if(!token || !req.identity || hash(token)!==req.identity.csrfHash) return next(forbidden()); next(); };
