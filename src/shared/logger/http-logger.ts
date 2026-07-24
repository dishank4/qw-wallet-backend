import pinoHttp from 'pino-http';

import { Request, Response } from 'express';
import { RequestContext } from '../request-context/request-context.js';
import { logger } from './logger.js';

export const httpLogger = pinoHttp({
  logger,
  customProps() {
    return {
      requestId: RequestContext.getRequestId(),
    };
  },
  serializers: {
    req(req: Request) {
      return {
        method: req.method,
        url: req.url,
      };
    },

    res(res: Response) {
      return {
        statusCode: res.statusCode,
      };
    },
  },
});
