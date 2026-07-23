import express, { Express } from 'express';
import healthRouter from './routes/health.route';

const server: Express = express();

server.use(express.json());
server.use('/health', healthRouter);

export default server;
