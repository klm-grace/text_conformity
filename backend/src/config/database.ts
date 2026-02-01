import "reflect-metadata";
import { DataSource } from "typeorm";
import { Analysis } from "../models/analysis.model";
import { TC_LogIntent } from "../types/logger.types";
import logger from "../utils/logger";
import { databaseConfig } from "./env";

/**
 * TypeORM Data Source Configuration
 */
export const AppDataSource = new DataSource({
  type: "postgres",
  host: databaseConfig.host,
  port: databaseConfig.port,
  username: databaseConfig.username,
  password: databaseConfig.password,
  database: databaseConfig.database,
  synchronize: databaseConfig.synchronize,
  logging: databaseConfig.logging,
  entities: [Analysis],
  subscribers: [],
  migrations: [],
});

/**
 * Initialize database connection and seed initial data if needed
 */
export async function initializeDatabase(): Promise<void> {
  try {
    await AppDataSource.initialize();
    logger.info(TC_LogIntent.STARTUP, "Database connected successfully", {
      host: databaseConfig.host,
      port: databaseConfig.port,
      database: databaseConfig.database,
    });

    // Import and run initial seed
    const { AnalysisRepository } = await import("../repositories/analysis.repository");
    const repository = new AnalysisRepository();
    await repository.initialSeed();
  } catch (error) {
    logger.error(
      TC_LogIntent.ERROR_HANDLER,
      "Database connection failed",
      error instanceof Error ? error : "Unknown error",
      {
        stack: error instanceof Error ? error.stack : undefined,
      },
    );
    throw error;
  }
}

/**
 * Check database connection status
 */
export function isDatabaseConnected(): boolean {
  return AppDataSource.isInitialized;
}

/**
 * Close database connection
 */
export async function closeDatabase(): Promise<void> {
  if (AppDataSource.isInitialized) {
    await AppDataSource.destroy();
    logger.info(TC_LogIntent.SHUTDOWN, "Database connection closed");
  }
}
