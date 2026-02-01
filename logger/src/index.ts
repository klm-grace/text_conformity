import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { LoggerService } from './loggerService';
import { LogIntent } from './types';
import { createLogRoutes } from './routes/logger.routes';
import { serverConfig, validateConfig } from './config/env';

// Validate configuration on startup
validateConfig();

const app = express();
const logger = new LoggerService();

app.use(cors());
app.use(express.json());

// Routes
app.use(createLogRoutes(logger));

app.listen(serverConfig.port, () => {
  logger.info('logger-service', LogIntent.STARTUP, `Logger service running on port ${serverConfig.port}`);
});
