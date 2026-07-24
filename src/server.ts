import 'dotenv/config';
import app from './app.js';
import logger from './config/pino.js';

const port = Number(process.env.PORT) || 3000;
app.listen(port, () => {
  logger.info(
    {
      port,
      environment: process.env.NODE_ENV,
    },
    'Server started',
  );
});
