/**
 * Environment configuration
 * Access environment variables through Vite
 */

export const config = {
  apiUrl: import.meta.env.VITE_API_URL || 'http://localhost:5001',
  loggerUrl: import.meta.env.VITE_LOGGER_URL || 'http://localhost:5003',
} as const;

/**
 * Validate environment configuration
 */
export function validateConfig(): void {
  if (!config.apiUrl) {
    throw new Error('VITE_API_URL is not defined');
  }

  if (!config.apiUrl.startsWith('http')) {
    throw new Error('VITE_API_URL must start with http:// or https://');
  }

  if (!config.loggerUrl) {
    throw new Error('VITE_LOGGER_URL is not defined');
  }

  if (!config.loggerUrl.startsWith('http')) {
    throw new Error('VITE_LOGGER_URL must start with http:// or https://');
  }
}

// Validate on module load
validateConfig();
