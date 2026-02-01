import axios from 'axios';
import { LogType, LogIntent, LogEntry } from './types';

// Re-export types for convenience
export { LogType, LogIntent };

export class LoggerClient {
  private loggerUrl: string;
  private serviceName: string;

  constructor(serviceName: string, loggerUrl?: string) {
    this.serviceName = serviceName;
    this.loggerUrl = loggerUrl || process.env.LOGGER_URL || 'http://logger:5003';
  }

  private async sendLog(entry: Omit<LogEntry, 'service' | 'timestamp'>): Promise<void> {
    try {
      await axios.post(`${this.loggerUrl}/log`, {
        ...entry,
        service: this.serviceName,
      });
    } catch (error) {
      // Silently fail - logging should not break the application
    }
  }

  info(intent: LogIntent, message: string, data?: Record<string, unknown>, flow?: string): void {
    this.sendLog({ type: LogType.INFO, intent, message, data, flow });
  }

  error(intent: LogIntent, message: string, error?: Error | string, data?: Record<string, unknown>, flow?: string): void {
    this.sendLog({
      type: LogType.ERROR,
      intent,
      message,
      data,
      flow,
      error: error instanceof Error ? error.message : error,
    });
  }

  warning(intent: LogIntent, message: string, data?: Record<string, unknown>, flow?: string): void {
    this.sendLog({ type: LogType.WARNING, intent, message, data, flow });
  }

  debug(intent: LogIntent, message: string, data?: Record<string, unknown>, flow?: string): void {
    this.sendLog({ type: LogType.DEBUG, intent, message, data, flow });
  }
}
