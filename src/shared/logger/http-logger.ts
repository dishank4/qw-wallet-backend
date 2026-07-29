import pinoHttp from 'pino-http';

import { Request, Response } from 'express';
import { logger } from './logger.js';

export const httpLogger = pinoHttp({
  logger,
  // customProps() {
  //   return {
  //     requestId: RequestContext.getRequestId(),
  //   };
  // },
  // serializers: {
  //   req(req: Request) {
  //     console.log('Serializer body:', req);
  //     return {
  //       method: req.method,
  //       url: req.url,
  //       body: req.body,
  //     };
  //   },

  //   res(res: Response) {
  //     return {
  //       statusCode: res.statusCode,
  //     };
  //   },
  // },
  customReceivedObject(req: Request, _res: Response, loggableObject: any) {
    return {
      ...loggableObject,
      req: {
        method: req.method,
        url: req.url,
        body: req.body,
      },
    };
  },

  customSuccessObject(req: Request, res: Response, loggableObject: any) {
    return {
      ...loggableObject,
      req: {
        method: req.method,
        url: req.url,
        body: req.body,
      },
      res: {
        statusCode: res.statusCode,
      },
    };
  },
});
