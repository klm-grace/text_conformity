/**
 * Parse and validate environment variables
 * Note: dotenv is loaded in index.ts before this file is imported
 */
export function getEnvVar(key: string, defaultValue?: string): string {
  const value = process.env[key] || defaultValue;
  if (value === undefined) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

export function getEnvNumber(key: string, defaultValue?: number): number {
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

/**
 * Server Configuration
 */
export const serverConfig = {
  port: getEnvNumber('PORT', 5003),
};

/**
 * Logging Configuration
 */
export const loggingConfig = {
  logsDir: getEnvVar('LOGS_DIR', './logs'),
  archivesDir: getEnvVar('ARCHIVES_DIR', './logs/archives'),
};

/**
 * Validate configuration on startup
 */
export function validateConfig(): void {
  // Validate port
  if (serverConfig.port < 1 || serverConfig.port > 65535) {
    throw new Error('PORT must be between 1 and 65535');
  }

  // Validate paths are not empty
  if (!loggingConfig.logsDir || loggingConfig.logsDir.trim() === '') {
    throw new Error('LOGS_DIR cannot be empty');
  }

  if (!loggingConfig.archivesDir || loggingConfig.archivesDir.trim() === '') {
    throw new Error('ARCHIVES_DIR cannot be empty');
  }
}
