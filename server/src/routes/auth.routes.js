import { Router, urlencoded } from 'express';
import { login, register, googleSignIn } from '../controllers/auth.controller.js';
import { validateBody } from '../middleware/validate-body.js';
import { loginSchema, registerSchema } from '../validators/auth.validator.js';
import cookieParser from 'cookie-parser';

const authRouter = Router();

authRouter.post('/auth/register', validateBody(registerSchema), register);
authRouter.post('/auth/login', validateBody(loginSchema), login);
authRouter.post(
  '/auth/google',
  cookieParser(),
  urlencoded({ extended: false }),
  googleSignIn,
);

authRouter.get('/auth/me', (request, response) => {
  const userId = request.session.userId;

  if (!userId) {
    return response.status(401).json({
      error: { code: 'UNAUTHENTICATED', message: 'Sign in first' },
    });
  }

  response.json({ data: { user: { id: userId } } });
});

export default authRouter;
