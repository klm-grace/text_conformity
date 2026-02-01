import { EventEmitter } from 'events';
import { LogEntry, LogType, LogIntent } from './types';
import { FileManager } from './fileManager';

export class LoggerService extends EventEmitter {
  private fileManager: FileManager;
  private logBuffer: LogEntry[] = [];
  private readonly MAX_BUFFER_SIZE = 500;

  constructor() {
    super();
    this.fileManager = new FileManager();
  }

  log(entry: LogEntry): void {
    const logLine = this.formatLogEntry(entry);

    console.log(logLine);

    // Add to buffer
    this.logBuffer.push(entry);
    if (this.logBuffer.length > this.MAX_BUFFER_SIZE) {
      this.logBuffer.shift();
    }

    // Emit event for SSE clients
    this.emit('newLog', entry);

    this.fileManager.writeLog(logLine).catch(err => {
      console.error('Failed to write log to file:', err);
    });
  }

  getRecentLogs(limit: number = 100): LogEntry[] {
    return this.logBuffer.slice(-limit);
  }

  private formatLogEntry(entry: LogEntry): string {
    const parts = [
      `[${entry.timestamp}]`,
      `[${entry.type}]`,
      `[${entry.intent}]`,
      `[${entry.service}]`,
    ];

    if (entry.flow) {
      parts.push(`[${entry.flow}]`);
    }

    parts.push(entry.message);

    if (entry.data) {
      parts.push(JSON.stringify(entry.data));
    }

    if (entry.error) {
      parts.push(`ERROR: ${entry.error}`);
    }

    return parts.join(' ');
  }

  info(service: string, intent: LogIntent, message: string, data?: Record<string, unknown>, flow?: string): void {
    this.log({
      timestamp: new Date().toISOString(),
      type: LogType.INFO,
      intent,
      service,
      flow,
      message,
      data,
    });
  }

  error(service: string, intent: LogIntent, message: string, error?: Error | string, data?: Record<string, unknown>, flow?: string): void {
    this.log({
      timestamp: new Date().toISOString(),
      type: LogType.ERROR,
      intent,
      service,
      flow,
      message,
      data,
      error: error instanceof Error ? error.message : error,
    });
  }

  warning(service: string, intent: LogIntent, message: string, data?: Record<string, unknown>, flow?: string): void {
    this.log({
      timestamp: new Date().toISOString(),
      type: LogType.WARNING,
      intent,
      service,
      flow,
      message,
      data,
    });
  }

  debug(service: string, intent: LogIntent, message: string, data?: Record<string, unknown>, flow?: string): void {
    this.log({
      timestamp: new Date().toISOString(),
      type: LogType.DEBUG,
      intent,
      service,
      flow,
      message,
      data,
    });
  }
}
