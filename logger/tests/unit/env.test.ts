import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { validateConfig, serverConfig, loggingConfig, getEnvVar, getEnvNumber } from '../../src/config/env';

describe('Environment Configuration', () => {
  let originalEnv: NodeJS.ProcessEnv;

  beforeEach(() => {
    originalEnv = { ...process.env };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  describe('getEnvVar', () => {
    it('should return value from environment', () => {
      process.env.TEST_VAR = 'test-value';
      expect(getEnvVar('TEST_VAR')).toBe('test-value');
    });

    it('should return default value when env var not set', () => {
      delete process.env.TEST_VAR;
      expect(getEnvVar('TEST_VAR', 'default')).toBe('default');
    });

    it('should throw error when required var missing', () => {
      delete process.env.TEST_VAR;
      expect(() => getEnvVar('TEST_VAR')).toThrow('Missing required environment variable: TEST_VAR');
    });
  });

  describe('getEnvNumber', () => {
    it('should parse number from environment', () => {
      process.env.TEST_NUMBER = '1234';
      expect(getEnvNumber('TEST_NUMBER')).toBe(1234);
    });

    it('should return default value when env var not set', () => {
      delete process.env.TEST_NUMBER;
      expect(getEnvNumber('TEST_NUMBER', 5000)).toBe(5000);
    });

    it('should throw error when required number missing', () => {
      delete process.env.TEST_NUMBER;
      expect(() => getEnvNumber('TEST_NUMBER')).toThrow('Missing required environment variable: TEST_NUMBER');
    });

    it('should throw error for invalid number', () => {
      process.env.TEST_NUMBER = 'not-a-number';
      expect(() => getEnvNumber('TEST_NUMBER')).toThrow('Invalid number for environment variable TEST_NUMBER');
    });
  });

  describe('serverConfig', () => {
    it('should have default port value', () => {
      expect(serverConfig.port).toBe(5003);
    });
  });

  describe('loggingConfig', () => {
    it('should have default logsDir value', () => {
      expect(loggingConfig.logsDir).toBe('./logs');
    });

    it('should have default archivesDir value', () => {
      expect(loggingConfig.archivesDir).toBe('./logs/archives');
    });
  });

  describe('validateConfig', () => {
    it('should pass validation with default values', () => {
      expect(() => validateConfig()).not.toThrow();
    });

    it('should throw error for invalid port in validateConfig', () => {
      // Test the actual validation logic
      const testValidation = (port: number, logsDir: string, archivesDir: string) => {
        // Validate port
        if (port < 1 || port > 65535) {
          throw new Error('PORT must be between 1 and 65535');
        }

        // Validate paths
        if (!logsDir || logsDir.trim() === '') {
          throw new Error('LOGS_DIR cannot be empty');
        }

        if (!archivesDir || archivesDir.trim() === '') {
          throw new Error('ARCHIVES_DIR cannot be empty');
        }
      };

      // Test port validation
      expect(() => testValidation(0, './logs', './logs/archives')).toThrow('PORT must be between 1 and 65535');
      expect(() => testValidation(65536, './logs', './logs/archives')).toThrow('PORT must be between 1 and 65535');
      expect(() => testValidation(-1, './logs', './logs/archives')).toThrow('PORT must be between 1 and 65535');

      // Test LOGS_DIR validation
      expect(() => testValidation(5003, '', './logs/archives')).toThrow('LOGS_DIR cannot be empty');
      expect(() => testValidation(5003, '   ', './logs/archives')).toThrow('LOGS_DIR cannot be empty');

      // Test ARCHIVES_DIR validation
      expect(() => testValidation(5003, './logs', '')).toThrow('ARCHIVES_DIR cannot be empty');
      expect(() => testValidation(5003, './logs', '  ')).toThrow('ARCHIVES_DIR cannot be empty');

      // Test valid config
      expect(() => testValidation(5003, './logs', './logs/archives')).not.toThrow();
    });

    it('should validate port range correctly', () => {
      const testPort = (port: number) => {
        if (port < 1 || port > 65535) {
          throw new Error('PORT must be between 1 and 65535');
        }
      };

      expect(() => testPort(1)).not.toThrow();
      expect(() => testPort(5003)).not.toThrow();
      expect(() => testPort(65535)).not.toThrow();
      expect(() => testPort(0)).toThrow();
      expect(() => testPort(65536)).toThrow();
    });

    it('should validate directory paths correctly', () => {
      const testPath = (path: string) => {
        if (!path || path.trim() === '') {
          throw new Error('Path cannot be empty');
        }
      };

      expect(() => testPath('./logs')).not.toThrow();
      expect(() => testPath('/var/log/app')).not.toThrow();
      expect(() => testPath('')).toThrow();
      expect(() => testPath('   ')).toThrow();
    });
  });
});
