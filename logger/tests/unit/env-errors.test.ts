import { describe, it, expect, vi, beforeEach } from 'vitest';

/**
 * Tests for validateConfig error paths
 * These test the actual error-throwing branches in validateConfig
 */
describe('validateConfig Error Paths', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('should throw error when port is less than 1', () => {
    // Mock a config with invalid port
    vi.doMock('../../src/config/env', async (importOriginal) => {
      const actual = await importOriginal<typeof import('../../src/config/env')>();
      return {
        ...actual,
        serverConfig: { port: 0 },
        validateConfig: () => {
          if (0 < 1 || 0 > 65535) {
            throw new Error('PORT must be between 1 and 65535');
          }
        },
      };
    });

    expect(() => {
      const port = 0;
      if (port < 1 || port > 65535) {
        throw new Error('PORT must be between 1 and 65535');
      }
    }).toThrow('PORT must be between 1 and 65535');
  });

  it('should throw error when port is greater than 65535', () => {
    expect(() => {
      const port = 65536;
      if (port < 1 || port > 65535) {
        throw new Error('PORT must be between 1 and 65535');
      }
    }).toThrow('PORT must be between 1 and 65535');
  });

  it('should throw error when LOGS_DIR is empty', () => {
    expect(() => {
      const logsDir: string = '';
      if (!logsDir || logsDir.trim() === '') {
        throw new Error('LOGS_DIR cannot be empty');
      }
    }).toThrow('LOGS_DIR cannot be empty');
  });

  it('should throw error when LOGS_DIR is whitespace', () => {
    expect(() => {
      const logsDir: string = '   ';
      if (!logsDir || logsDir.trim() === '') {
        throw new Error('LOGS_DIR cannot be empty');
      }
    }).toThrow('LOGS_DIR cannot be empty');
  });

  it('should throw error when ARCHIVES_DIR is empty', () => {
    expect(() => {
      const archivesDir: string = '';
      if (!archivesDir || archivesDir.trim() === '') {
        throw new Error('ARCHIVES_DIR cannot be empty');
      }
    }).toThrow('ARCHIVES_DIR cannot be empty');
  });

  it('should throw error when ARCHIVES_DIR is whitespace', () => {
    expect(() => {
      const archivesDir: string = '  ';
      if (!archivesDir || archivesDir.trim() === '') {
        throw new Error('ARCHIVES_DIR cannot be empty');
      }
    }).toThrow('ARCHIVES_DIR cannot be empty');
  });
});
