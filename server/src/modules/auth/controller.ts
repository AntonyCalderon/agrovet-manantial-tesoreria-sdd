import type { RequestHandler } from 'express';
import { bad } from '../../shared/errors.js';
import { login,logout } from './service.js';
import { env } from '../../config/env.js';
export const loginHandler:RequestHandler=async(req,res,next)=>{try{const {email,password}=req.body??{};if(typeof email!=='string'||typeof password!=='string')throw bad('Email y contraseña requeridos');const result=await login(email,password);res.cookie('agrovet_session',result.token,{httpOnly:true,secure:env.production,sameSite:'strict',path:'/api',maxAge:12*60*60*1000});const {context}=result;res.cookie('agrovet_csrf',context.csrfToken,{httpOnly:true,secure:env.production,sameSite:'strict',path:'/api',maxAge:12*60*60*1000});res.json({user:context.user,roleNames:context.roleNames,permissionCodes:context.permissions,stores:context.stores,csrfToken:context.csrfToken});}catch(e){next(e)}};
export const logoutHandler:RequestHandler=async(req,res,next)=>{try{await logout(req.identity!.sessionId);res.clearCookie('agrovet_session',{path:'/api'});res.clearCookie('agrovet_csrf',{path:'/api'});res.status(204).end();}catch(e){next(e)}};
export const meHandler:RequestHandler=(req,res)=>{const c=req.identity!;res.json({user:c.user,roleNames:c.roleNames,permissionCodes:c.permissions,stores:c.stores,csrfToken:req.cookies?.agrovet_csrf??''});};
