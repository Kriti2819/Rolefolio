import { Router } from 'express';
import { login, register } from '../controllers/auth.controller.js';
import { validateBody } from '../middleware/validate-body.js';
import { loginSchema, registerSchema } from '../validators/auth.validator.js';

const authRouter = Router();

authRouter.post('/auth/register', validateBody(registerSchema), register);
authRouter.post('/auth/login', validateBody(loginSchema), login);

export default authRouter;
