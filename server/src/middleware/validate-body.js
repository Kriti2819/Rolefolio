import { AppError } from '../errors/app-error.js';

export function validateBody(schema) {
  return (request, _response, next) => {
    const result = schema.safeParse(request.body);

    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join('.') || 'body',
        message: issue.message,
      }));

      return next(
        new AppError(400, 'VALIDATION_ERROR', 'Invalid request body', details),
      );
    }

    request.validatedBody = result.data;
    next();
  };
}
