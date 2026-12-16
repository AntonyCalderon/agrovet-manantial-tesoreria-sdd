import type { ErrorRequestHandler } from 'express';
import { ApiError } from '../shared/errors.js';
export const errorMiddleware: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof ApiError) { res.status(err.status).json({code:err.code,message:err.message,...(err.details?{details:err.details}:{})}); return; }
  if (err?.code === '23505') { res.status(409).json({code:'CONFLICT',message:'El valor ya existe'}); return; }
  if (err?.code === '23503' || err?.code === '22P02' || err?.code === '23514') { res.status(422).json({code:'UNPROCESSABLE',message:'Referencia o valor inválido'}); return; }
  console.error(err);
  res.status(500).json({code:'INTERNAL',message:'Error interno'});
};
