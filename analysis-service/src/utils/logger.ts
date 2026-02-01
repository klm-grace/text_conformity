import axios from "axios";
import { TC_LogIntent, TC_LogType } from "../types/logger.types";

export class LoggerClient {
  private loggerUrl: string;
  private serviceName: string;

  constructor(serviceName: string, loggerUrl?: string) {
    this.serviceName = serviceName;
    this.loggerUrl = loggerUrl || process.env.LOGGER_URL || "http://logger:5003";
  }

  private async sendLog(entry: Omit<TC_LogEntry, "service">): Promise<void> {
    try {
      await axios.post(`${this.loggerUrl}/log`, {
        ...entry,
        service: this.serviceName,
      });
    } catch (error) {
      console.error("[Logger] Failed to send log to logger service:", {
        loggerUrl: this.loggerUrl,
        serviceName: this.serviceName,
        error: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
      });
    }
  }

  info(intent: TC_LogIntent, message: string, data?: Record<string, unknown>, flow?: string): Promise<void> {
    return this.sendLog({ type: TC_LogType.INFO, intent, message, data, flow });
  }

  error(
    intent: TC_LogIntent,
    message: string,
    error?: Error | string,
    data?: Record<string, unknown>,
    flow?: string,
  ): Promise<void> {
    return this.sendLog({
      type: TC_LogType.ERROR,
      intent,
      message,
      data,
      flow,
      error: error instanceof Error ? error.message : error,
    });
  }

  warning(intent: TC_LogIntent, message: string, data?: Record<string, unknown>, flow?: string): Promise<void> {
    return this.sendLog({ type: TC_LogType.WARNING, intent, message, data, flow });
  }

  debug(intent: TC_LogIntent, message: string, data?: Record<string, unknown>, flow?: string): Promise<void> {
    return this.sendLog({ type: TC_LogType.DEBUG, intent, message, data, flow });
  }

  // Backward compatibility methods
  http(message: string, data?: Record<string, unknown>): void {
    this.info(TC_LogIntent.REQUEST_END, message, data);
  }

  warn(message: string, data?: Record<string, unknown>): void {
    this.warning(TC_LogIntent.ERROR_HANDLER, message, data);
  }
}

const logger = new LoggerClient("analysis-service");
export default logger;
