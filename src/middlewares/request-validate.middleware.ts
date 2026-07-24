import { NextFunction, Request, Response } from 'express';
import { ZodType } from 'zod';
import { AppResponse } from '../common/Response/app-response.js';

export function validate<T>(schema: ZodType<T>) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      const validationError = result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }));
      return res.status(400).json(AppResponse.failure(400, validationError));
    }

    req.body = result.data;
    next();
  };
}
