import { ErrorRequestHandler } from 'express';
import { AppError } from '../common/errors/app-error.js';
import { logger } from '../shared/logger/logger.js';
import { RequestContext } from '../shared/request-context/request-context.js';

export const errorHandlerMiddleware: ErrorRequestHandler = (err, req, res, next) => {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      statusCode: err.statusCode,
      success: false,
      data: null,
      errors: err.errors.length ? err.errors : [{ message: err.message }],
    });
  }

  logger.error(
    {
      requestID: RequestContext.getRequestId(),
      path: req.path,
      method: req.method,
      error: err,
    },
    'unhandle error occured',
  );

  return res.status(500).json({
    statusCode: 500,
    success: false,
    data: null,
    errors: [
      {
        message: 'Internal Server Error',
      },
    ],
  });
};
