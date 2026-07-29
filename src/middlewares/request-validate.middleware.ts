import { NextFunction, Request, Response } from 'express';
import { ZodType } from 'zod';
import { AppResponse } from '../common/Response/app-response.js';

export function validate<T>(schema: ZodType<T>, target: 'body' | 'params' = 'body') {
  return (req: Request, res: Response, next: NextFunction) => {
    const source = target === 'params' ? req.params : req.body;
    const result = schema.safeParse(source);

    if (!result.success) {
      const validationError = result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }));
      return res.status(400).json(AppResponse.failure(400, validationError));
    }

    if (target === 'params') {
      req.params = result.data as unknown as Record<string, string>;
    } else {
      req.body = result.data;
    }

    next();
  };
}
