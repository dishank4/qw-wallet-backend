import { NextFunction, Request, Response } from 'express';
import { RequestContext } from '../shared/request-context/request-context.js';

export function requestConextMiddleware(req: Request, res: Response, next: NextFunction) {
  const reqId = req.get('X-Request-ID') ?? crypto.randomUUID();

  RequestContext.run(
    {
      requestId: reqId,
    },
    () => {
      next();
    },
  );
}
