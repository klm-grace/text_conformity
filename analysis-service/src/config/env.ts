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

function getEnvArray(key: string, defaultValue?: string[]): string[] {
  const value = process.env[key];
  if (!value) {
    if (defaultValue !== undefined) return defaultValue;
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value.split(',').map(item => item.trim()).filter(item => item.length > 0);
}

/**
 * Server Configuration
 */
export const serverConfig: TC_ServerConfig = {
  nodeEnv: getEnvVar('NODE_ENV', 'development'),
  port: getEnvNumber('PORT', 5002),
  logLevel: getEnvVar('LOG_LEVEL', 'info'),
};

/**
 * Analysis Configuration
 */
export const analysisConfig: TC_AnalysisConfig = {
  baseScore: getEnvNumber('BASE_SCORE', 50),
  lengthThreshold: getEnvNumber('LENGTH_THRESHOLD', 100),
  lengthBonus: getEnvNumber('LENGTH_BONUS', 20),
  forbiddenWords: getEnvArray('FORBIDDEN_WORDS', ['fraude', 'illégal', 'faux']),
  forbiddenWordPenalty: getEnvNumber('FORBIDDEN_WORD_PENALTY', 10),
  minScore: getEnvNumber('MIN_SCORE', 0),
  maxScore: getEnvNumber('MAX_SCORE', 100),
};

/**
 * Validate configuration on startup
 */
export function validateConfig(): void {
  // Validate score ranges
  if (analysisConfig.minScore >= analysisConfig.maxScore) {
    throw new Error('MIN_SCORE must be less than MAX_SCORE');
  }

  if (analysisConfig.baseScore < analysisConfig.minScore ||
      analysisConfig.baseScore > analysisConfig.maxScore) {
    throw new Error('BASE_SCORE must be between MIN_SCORE and MAX_SCORE');
  }

  // Validate positive values
  if (analysisConfig.lengthThreshold <= 0) {
    throw new Error('LENGTH_THRESHOLD must be positive');
  }

  if (analysisConfig.lengthBonus < 0) {
    throw new Error('LENGTH_BONUS cannot be negative');
  }

  if (analysisConfig.forbiddenWordPenalty < 0) {
    throw new Error('FORBIDDEN_WORD_PENALTY cannot be negative');
  }

  // Validate forbidden words
  if (analysisConfig.forbiddenWords.length === 0) {
    console.warn('Warning: No forbidden words configured');
  }

  // Validate port
  if (serverConfig.port < 1 || serverConfig.port > 65535) {
    throw new Error('PORT must be between 1 and 65535');
  }
}
