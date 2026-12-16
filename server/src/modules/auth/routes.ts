import { Router } from 'express';
import { loginHandler,logoutHandler,meHandler } from './controller.js';
import { requireSession } from '../../middleware/session.js';
import { csrf } from '../../middleware/csrf.js';
export const authRoutes=Router();
authRoutes.post('/login',loginHandler);
authRoutes.post('/logout',requireSession,csrf,logoutHandler);
authRoutes.get('/me',requireSession,meHandler);
