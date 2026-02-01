export enum LogType {
  INFO = 'INFO',
  ERROR = 'ERROR',
  WARNING = 'WARNING',
  DEBUG = 'DEBUG',
}

export enum LogIntent {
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

export interface LogEntry {
  timestamp: string;
  type: LogType;
  intent: LogIntent;
  service: string;
  flow?: string;
  message: string;
  data?: Record<string, unknown>;
  error?: string;
}
