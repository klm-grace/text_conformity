/**
 * Logger Type Definitions
 * These enums are exported for runtime use
 */

export enum TC_LogType {
  INFO = 'INFO',
  ERROR = 'ERROR',
  WARNING = 'WARNING',
  DEBUG = 'DEBUG',
}

export enum TC_LogIntent {
  REQUEST_START = 'REQUEST_START',
  REQUEST_END = 'REQUEST_END',
  SERVICE_CALL = 'SERVICE_CALL',
  SERVICE_RESPONSE = 'SERVICE_RESPONSE',
  DATABASE_QUERY = 'DATABASE_QUERY',
  VALIDATION = 'VALIDATION',
  ERROR_HANDLER = 'ERROR_HANDLER',
  STARTUP = 'STARTUP',
  SHUTDOWN = 'SHUTDOWN',
}
