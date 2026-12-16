import type { RequestHandler } from 'express';
import * as service from './service.js';
const wrap=(fn:(req:any)=>Promise<unknown>,status=200):RequestHandler=>async(req,res,next)=>{try{const value=await fn(req);if(value===undefined){res.status(404).json({code:'NOT_FOUND',message:'No encontrado'});return}res.status(status).json(value)}catch(e){next(e)}};
export const getUsers=wrap(()=>service.listUsers());export const postUser=wrap(req=>service.createUser(req.body),201);export const patchUser=wrap(req=>service.updateUser(req.params.userId,req.body));
export const getRoles=wrap(()=>service.listRoles());export const postRole=wrap(req=>service.createRole(req.body),201);export const patchRole=wrap(req=>service.updateRole(req.params.roleId,req.body));export const getPermissions=wrap(()=>service.listPermissions());
