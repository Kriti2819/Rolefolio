import { AppError } from '../errors/app-error.js';

export function errorHandler(error, _request, response, next) {
  if (response.headersSent) {
    return next(error);
  }

  const isClientError =
    Number.isInteger(error?.status) && error.status >= 400 && error.status < 500;
  const status = isClientError ? error.status : 500;

  if (status === 500) {
    console.error(error);
  }

  const body = {
    error: {
      code: error instanceof AppError
        ? error.code
        : status === 400
          ? 'BAD_REQUEST'
          : status < 500
            ? 'CLIENT_ERROR'
            : 'INTERNAL_SERVER_ERROR',
      message: error instanceof AppError
        ? error.message
        : status < 500
          ? 'Request could not be processed'
          : 'An unexpected error occurred',
    },
  };

  if (error instanceof AppError && error.details) {
    body.error.details = error.details;
  }

  response.status(status).json(body);
}
