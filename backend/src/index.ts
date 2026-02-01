import { config } from "dotenv";
import path from "path";

// Load environment-specific .env file
const envFile = process.env.NODE_ENV === "production" ? ".env.production" : ".env.development";
config({ path: path.resolve(process.cwd(), envFile) });

import "reflect-metadata";
/// <reference path="./global.d.ts" />
import cors from "cors";
import express, { NextFunction, Request, Response } from "express";
import { closeDatabase, initializeDatabase, isDatabaseConnected } from "./config/database";
import { serverConfig, validateConfig } from "./config/env";
import { errorHandler, notFoundHandler } from "./middleware/error.middleware";
import { loggingMiddleware } from "./middleware/logging.middleware";
import analysisRoutes from "./routes/analysis.routes";
import settingsRoutes from "./routes/settings.routes";
import { TC_LogIntent } from "./types/logger.types";
import logger from "./utils/logger";

const app = express();
const startTime = Date.now();

// Middleware
app.use(
  cors({
    origin: "*", // In production, specific origins
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(loggingMiddleware);

/**
 * Health check endpoint
 */
app.get("/health", (req: Request, res: Response) => {
  const uptime = Math.floor((Date.now() - startTime) / 1000);

  const response: TC_HealthResponse = {
    status: "ok",
    service: "backend-api",
    timestamp: new Date().toISOString(),
    uptime,
    database: {
      connected: isDatabaseConnected(),
    },
  };

  res.json(response);
});

// API Routes
app.use("/api", analysisRoutes);
app.use("/api", settingsRoutes);

// Error handlers
app.use(notFoundHandler);
app.use(errorHandler);

/**
 * Start server
 */
async function startServer() {
  try {
    // Validate configuration
    validateConfig();
    console.log("✅ Configuration validated");
    logger.info(TC_LogIntent.STARTUP, "Configuration validated successfully");

    // Initialize database
    console.log("🔄 Connecting to database...");
    await initializeDatabase();
    console.log("✅ Database connected");

    // Start Express server
    app.listen(serverConfig.port, () => {
      console.log("\n🚀 Backend API started successfully");
      console.log(`   Port: ${serverConfig.port}`);
      console.log(`   Environment: ${serverConfig.nodeEnv}`);
      console.log(`   Logger sync: ✅ OK (${logger['loggerUrl']})`);
      console.log("");

      logger.info(TC_LogIntent.STARTUP, "Backend API started", {
        port: serverConfig.port,
        nodeEnv: serverConfig.nodeEnv,
        logLevel: serverConfig.logLevel,
      });
    });
  } catch (error) {
    await logger.error(TC_LogIntent.STARTUP, "Failed to start server", error instanceof Error ? error : "Unknown error", {
      stack: error instanceof Error ? error.stack : undefined,
    });
    process.exit(1);
  }
}

// Graceful shutdown
async function gracefulShutdown(signal: string) {
  logger.info(TC_LogIntent.SHUTDOWN, `${signal} received, shutting down gracefully`);

  try {
    await closeDatabase();
    process.exit(0);
  } catch (error) {
    await logger.error(TC_LogIntent.SHUTDOWN, "Error during shutdown", error instanceof Error ? error : "Unknown error");
    process.exit(1);
  }
}

process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
process.on("SIGINT", () => gracefulShutdown("SIGINT"));

// Start the server
startServer();

export default app;
