import { config } from 'dotenv';
import path from 'path';

// Load environment-specific .env file
const envFile = process.env.NODE_ENV === 'production' ? '.env.production' : '.env.development';
config({ path: path.resolve(process.cwd(), envFile) });

/// <reference path="./global.d.ts" />
import express, { Request, Response } from 'express';
import cors from 'cors';
import { serverConfig, validateConfig } from './config/env';
import analyzeRoutes from './routes/analyze.routes';
import settingsRoutes from './routes/settings.routes';
import { loggingMiddleware } from './middleware/logging.middleware';
import { errorHandler, notFoundHandler } from './middleware/error.middleware';
import logger from './utils/logger';
import { TC_LogIntent } from './types/logger.types';

const app = express();
const startTime = Date.now();

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(loggingMiddleware);

/**
 * Health check endpoint
 */
app.get('/health', (req: Request, res: Response) => {
  const uptime = Math.floor((Date.now() - startTime) / 1000);

  const response: TC_HealthResponse = {
    status: 'ok',
    service: 'analysis-service',
    timestamp: new Date().toISOString(),
    uptime,
  };

  res.json(response);
});

// Routes
app.use('/', analyzeRoutes);
app.use('/', settingsRoutes);

// Error handlers
app.use(notFoundHandler);
app.use(errorHandler);

// Start server
async function startServer() {
  try {
    // Validate configuration
    validateConfig();
    console.log("✅ Configuration validated");
    logger.info(TC_LogIntent.STARTUP, 'Configuration validated successfully');

    // Start Express server
    app.listen(serverConfig.port, () => {
      console.log("\n🚀 Analysis Service started successfully");
      console.log(`   Port: ${serverConfig.port}`);
      console.log(`   Environment: ${serverConfig.nodeEnv}`);
      console.log(`   Logger sync: ✅ OK (${logger['loggerUrl']})`);
      console.log("");

      logger.info(TC_LogIntent.STARTUP, 'Analysis Service started', {
        port: serverConfig.port,
        nodeEnv: serverConfig.nodeEnv,
        logLevel: serverConfig.logLevel,
      });
    });
  } catch (error) {
    await logger.error(
      TC_LogIntent.STARTUP,
      'Failed to start server',
      error instanceof Error ? error : 'Unknown error'
    );
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info(TC_LogIntent.SHUTDOWN, 'SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  logger.info(TC_LogIntent.SHUTDOWN, 'SIGINT received, shutting down gracefully');
  process.exit(0);
});

startServer();

export default app;
