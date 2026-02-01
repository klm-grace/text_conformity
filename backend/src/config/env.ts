/**
 * Parse and validate environment variables
 * Note: dotenv is loaded in index.ts before this file is imported
 */
function getEnvVar(key: string, defaultValue?: string): string {
  const value = process.env[key] || defaultValue;
  if (value === undefined) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

function getEnvNumber(key: string, defaultValue?: number): number {
  const value = process.env[key];
  if (value === undefined) {
    if (defaultValue !== undefined) return defaultValue;
    throw new Error(`Missing required environment variable: ${key}`);
  }
  const parsed = parseInt(value, 10);
  if (isNaN(parsed)) {
    throw new Error(`Invalid number for environment variable ${key}: ${value}`);
  }
  return parsed;
}

function getEnvBoolean(key: string, defaultValue?: boolean): boolean {
  const value = process.env[key];
  if (value === undefined) {
    if (defaultValue !== undefined) return defaultValue;
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value.toLowerCase() === "true";
}

/**
 * Server Configuration
 */
export const serverConfig: TC_ServerConfig = {
  nodeEnv: getEnvVar("NODE_ENV", "development"),
  port: getEnvNumber("PORT", 5001),
  logLevel: getEnvVar("LOG_LEVEL", "info"),
};

/**
 * Database Configuration
 */
export const databaseConfig: TC_DatabaseConfig = {
  host: getEnvVar("DB_HOST", "localhost"),
  port: getEnvNumber("DB_PORT", 5432),
  database: getEnvVar("DB_NAME", "text_conformity"),
  username: getEnvVar("DB_USER", "postgres"),
  password: getEnvVar("DB_PASSWORD"),
  synchronize: getEnvBoolean("DB_SYNCHRONIZE", true),
  logging: getEnvBoolean("DB_LOGGING", false),
};

/**
 * Analysis Service Configuration
 */
export const analysisServiceConfig: TC_AnalysisServiceConfig = {
  url: getEnvVar("ANALYSIS_SERVICE_URL", "http://localhost:5002"),
  timeout: getEnvNumber("ANALYSIS_SERVICE_TIMEOUT", 5000),
};

/**
 * Pagination Configuration
 */
export const paginationConfig: TC_PaginationConfig = {
  defaultPageSize: getEnvNumber("DEFAULT_PAGE_SIZE", 10),
  maxPageSize: getEnvNumber("MAX_PAGE_SIZE", 100),
};

/**
 * Validate configuration on startup
 */
export function validateConfig(): void {
  // Validate port
  if (serverConfig.port < 1 || serverConfig.port > 65535) {
    throw new Error("PORT must be between 1 and 65535");
  }

  // Validate database port
  if (databaseConfig.port < 1 || databaseConfig.port > 65535) {
    throw new Error("DB_PORT must be between 1 and 65535");
  }

  // Validate analysis service URL
  if (!analysisServiceConfig.url.startsWith("http")) {
    throw new Error("ANALYSIS_SERVICE_URL must start with http:// or https://");
  }

  // Validate analysis service timeout
  if (analysisServiceConfig.timeout < 1000) {
    throw new Error("ANALYSIS_SERVICE_TIMEOUT must be at least 1000ms");
  }

  // Validate pagination
  if (paginationConfig.defaultPageSize < 1) {
    throw new Error("DEFAULT_PAGE_SIZE must be positive");
  }

  if (paginationConfig.maxPageSize < paginationConfig.defaultPageSize) {
    throw new Error("MAX_PAGE_SIZE must be greater than or equal to DEFAULT_PAGE_SIZE");
  }
}
