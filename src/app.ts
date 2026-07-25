import cors from 'cors';
import express, { Express } from 'express';
import { errorHandlerMiddleware } from './middlewares/error-handler.middleware.js';
import { requestConextMiddleware } from './middlewares/request-context.middleware.js';
import authRouter from './modules/auth/auth.router.js';
import userRouter from './modules/user/user.route.js';
import { httpLogger } from './shared/logger/http-logger.js';
import { logger } from './shared/logger/logger.js';
import { RequestContext } from './shared/request-context/request-context.js';

const app: Express = express();

app.use(requestConextMiddleware);
app.use(httpLogger);
app.use(express.json());
// app.use(helmet());
app.use(
  cors({
    origin: 'http://localhost',
    credentials: true,
  }),
);

app.get('/health', (_req, res) => {
  logger.info({ reqID: RequestContext.getRequestId() }, 'health check api');
  res.status(200).json({
    status: 'OK',
  });
});

app.use('/auth', authRouter);
app.use(userRouter);

app.use(errorHandlerMiddleware);

export default app;
