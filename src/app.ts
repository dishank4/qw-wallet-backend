import cors from 'cors';
import express, { Express } from 'express';
import { authenticate } from './middlewares/auth.middleware.js';
import { errorHandlerMiddleware } from './middlewares/error-handler.middleware.js';
import { requestConextMiddleware } from './middlewares/request-context.middleware.js';
import accountsRouter from './modules/accounts/accounts.route.js';
import authRouter from './modules/auth/auth.router.js';
import transactionRouter from './modules/transaction/transaction.route.js';
import userRouter from './modules/user/user.route.js';
import { httpLogger } from './shared/logger/http-logger.js';
import { logger } from './shared/logger/logger.js';
import { RequestContext } from './shared/request-context/request-context.js';

const app: Express = express();

app.use(requestConextMiddleware);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(httpLogger);
// app.use(helmet());
app.use(
  cors({
    origin: '*',
    credentials: true,
  }),
);

app.get('/health', (_req, res) => {
  logger.info({ reqID: RequestContext.getRequestId() }, 'health check api');
  res.status(200).json({
    status: 'OK',
  });
});

app.use('/api/auth', authRouter);
app.use(userRouter);
app.use(authenticate);
app.use(accountsRouter);
app.use(transactionRouter);

app.use(errorHandlerMiddleware);

export default app;
