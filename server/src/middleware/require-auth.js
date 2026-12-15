import { AppError } from '../errors/app-error.js';

export function requireAuth(request, response, next) {
  const userId = request.session?.userId;
  if (!userId) {
    return next(new AppError(401, 'UNAUTHENTICATED', 'Sign in first'));
  }

  request.userId = userId;
  next();
}