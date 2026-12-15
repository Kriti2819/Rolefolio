import {
  findOrCreateGoogleUser,
  loginUser,
  registerUser,
  verifyGoogleCredential,
} from '../services/auth.service.js';
import { AppError } from '../errors/app-error.js';

export async function register(request, response, next) {
  try {
    const user = await registerUser(request.validatedBody);
    response.status(201).json({ data: { user } });
  } catch (error) {
    next(error);
  }
}

export async function login(request, response, next) {
  try {
    const result = await loginUser(request.validatedBody);
    response.status(200).json({ data: result });
  } catch (error) {
    next(error);
  }
}
export async function googleSignIn(request, response, next) {
  try {
    const { credential, g_csrf_token: bodyToken } = request.body ?? {};
    const cookieToken = request.cookies.g_csrf_token;

    if (typeof bodyToken !== 'string' || !bodyToken || bodyToken !== cookieToken) {
      throw new AppError(400, 'INVALID_CSRF_TOKEN', 'Google sign-in check failed');
    }

    if (typeof credential !== 'string' || !credential.trim()) {
      throw new AppError(400, 'GOOGLE_CREDENTIAL_REQUIRED', 'Google credential is required');
    }

    const identity = await verifyGoogleCredential(credential);
    const user = await findOrCreateGoogleUser(identity);

      request.session.regenerate((error) => {
        if (error) return next(error);

        request.session.userId = user.id;

        request.session.save((saveError) => {
          if (saveError) return next(saveError);

          response.redirect(303, '/');
        });
      });
  } catch (error) {
    next(error);
  }
}
