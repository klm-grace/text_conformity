import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LoggerService } from "../../src/loggerService";
import { FileManager } from "../../src/fileManager";
import { LogType, LogIntent } from "../../src/types";

// Mock FileManager
vi.mock("../../src/fileManager");

describe("LoggerService", () => {
  let logger: LoggerService;
  let mockFileManager: any;

  beforeEach(() => {
    vi.clearAllMocks();
    mockFileManager = {
      writeLog: vi.fn().mockResolvedValue(undefined),
    };
    (FileManager as any).mockImplementation(() => mockFileManager);
    logger = new LoggerService();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe("log()", () => {
    it("should log entry and write to file", () => {
      const consoleSpy = vi.spyOn(console, "log").mockImplementation(() => {});
      const entry = {
        timestamp: "2024-01-01T10:00:00.000Z",
        type: LogType.INFO,
        intent: LogIntent.REQUEST_START,
        service: "test-service",
        message: "Test message",
      };

      logger.log(entry);

      expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining("Test message"));
      expect(mockFileManager.writeLog).toHaveBeenCalledWith(expect.stringContaining("Test message"));

      consoleSpy.mockRestore();
    });

    it("should add entry to buffer", () => {
      const entry = {
        timestamp: "2024-01-01T10:00:00.000Z",
        type: LogType.INFO,
        intent: LogIntent.REQUEST_START,
        service: "test-service",
        message: "Test message",
      };

      logger.log(entry);

      const recentLogs = logger.getRecentLogs();
      expect(recentLogs).toHaveLength(1);
      expect(recentLogs[0]).toEqual(entry);
    });

    it("should limit buffer size to MAX_BUFFER_SIZE", () => {
      const maxSize = 500;

      for (let i = 0; i < maxSize + 10; i++) {
        logger.log({
          timestamp: new Date().toISOString(),
          type: LogType.INFO,
          intent: LogIntent.REQUEST_START,
          service: "test-service",
          message: `Message ${i}`,
        });
      }

      const recentLogs = logger.getRecentLogs(1000);
      expect(recentLogs.length).toBeLessThanOrEqual(maxSize);
    });

    it("should emit newLog event", () => {
      return new Promise<void>((resolve) => {
        const entry = {
          timestamp: "2024-01-01T10:00:00.000Z",
          type: LogType.INFO,
          intent: LogIntent.REQUEST_START,
          service: "test-service",
          message: "Test message",
        };

        logger.on("newLog", (emittedEntry) => {
          expect(emittedEntry).toEqual(entry);
          resolve();
        });

        logger.log(entry);
      });
    });

    it("should include flow in formatted message", () => {
      const consoleSpy = vi.spyOn(console, "log").mockImplementation(() => {});
      const entry = {
        timestamp: "2024-01-01T10:00:00.000Z",
        type: LogType.INFO,
        intent: LogIntent.REQUEST_START,
        service: "test-service",
        flow: "user-login",
        message: "Test message",
      };

      logger.log(entry);

      expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining("[user-login]"));

      consoleSpy.mockRestore();
    });

    it("should include data in formatted message", () => {
      const consoleSpy = vi.spyOn(console, "log").mockImplementation(() => {});
      const entry = {
        timestamp: "2024-01-01T10:00:00.000Z",
        type: LogType.INFO,
        intent: LogIntent.REQUEST_START,
        service: "test-service",
        message: "Test message",
        data: { key: "value" },
      };

      logger.log(entry);

      expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('{"key":"value"}'));

      consoleSpy.mockRestore();
    });

    it("should include error in formatted message", () => {
      const consoleSpy = vi.spyOn(console, "log").mockImplementation(() => {});
      const entry = {
        timestamp: "2024-01-01T10:00:00.000Z",
        type: LogType.ERROR,
        intent: LogIntent.ERROR_HANDLER,
        service: "test-service",
        message: "Error occurred",
        error: "Something went wrong",
      };

      logger.log(entry);

      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining("ERROR: Something went wrong"),
      );

      consoleSpy.mockRestore();
    });

    it("should handle file write errors silently", async () => {
      const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
      const consoleLogSpy = vi.spyOn(console, "log").mockImplementation(() => {});
      mockFileManager.writeLog.mockRejectedValue(new Error("Write failed"));

      const entry = {
        timestamp: "2024-01-01T10:00:00.000Z",
        type: LogType.INFO,
        intent: LogIntent.REQUEST_START,
        service: "test-service",
        message: "Test message",
      };

      logger.log(entry);

      // Wait for async error handler
      await new Promise((resolve) => setTimeout(resolve, 50));

      expect(consoleErrorSpy).toHaveBeenCalledWith(
        "Failed to write log to file:",
        expect.any(Error),
      );

      consoleLogSpy.mockRestore();
      consoleErrorSpy.mockRestore();
    });
  });

  describe("getRecentLogs()", () => {
    it("should return recent logs with default limit", () => {
      for (let i = 0; i < 10; i++) {
        logger.log({
          timestamp: new Date().toISOString(),
          type: LogType.INFO,
          intent: LogIntent.REQUEST_START,
          service: "test-service",
          message: `Message ${i}`,
        });
      }

      const recentLogs = logger.getRecentLogs();
      expect(recentLogs).toHaveLength(10);
    });

    it("should return recent logs with custom limit", () => {
      for (let i = 0; i < 50; i++) {
        logger.log({
          timestamp: new Date().toISOString(),
          type: LogType.INFO,
          intent: LogIntent.REQUEST_START,
          service: "test-service",
          message: `Message ${i}`,
        });
      }

      const recentLogs = logger.getRecentLogs(20);
      expect(recentLogs).toHaveLength(20);
      expect(recentLogs[0].message).toContain("Message 30"); // Last 20 messages
    });

    it("should return all logs if limit is greater than buffer size", () => {
      for (let i = 0; i < 10; i++) {
        logger.log({
          timestamp: new Date().toISOString(),
          type: LogType.INFO,
          intent: LogIntent.REQUEST_START,
          service: "test-service",
          message: `Message ${i}`,
        });
      }

      const recentLogs = logger.getRecentLogs(100);
      expect(recentLogs).toHaveLength(10);
    });
  });

  describe("info()", () => {
    it("should create info log entry", () => {
      const consoleSpy = vi.spyOn(console, "log").mockImplementation(() => {});

      logger.info("test-service", LogIntent.REQUEST_START, "Info message", { key: "value" }, "test-flow");

      expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining("[INFO]"));
      expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining("Info message"));
      expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining("[test-flow]"));

      consoleSpy.mockRestore();
    });

    it("should create info log without optional parameters", () => {
      const consoleSpy = vi.spyOn(console, "log").mockImplementation(() => {});

      logger.info("test-service", LogIntent.REQUEST_START, "Info message");

      expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining("[INFO]"));
      expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining("Info message"));

      consoleSpy.mockRestore();
    });
  });

  describe("error()", () => {
    it("should create error log entry with Error object", () => {
      const consoleSpy = vi.spyOn(console, "log").mockImplementation(() => {});
      const testError = new Error("Test error");

      logger.error("test-service", LogIntent.ERROR_HANDLER, "Error occurred", testError, { key: "value" }, "test-flow");

      expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining("[ERROR]"));
      expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining("Error occurred"));
      expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining("ERROR: Test error"));

      consoleSpy.mockRestore();
    });

    it("should create error log with string error", () => {
      const consoleSpy = vi.spyOn(console, "log").mockImplementation(() => {});

      logger.error("test-service", LogIntent.ERROR_HANDLER, "Error occurred", "String error");

      expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining("ERROR: String error"));

      consoleSpy.mockRestore();
    });

    it("should create error log without error parameter", () => {
      const consoleSpy = vi.spyOn(console, "log").mockImplementation(() => {});

      logger.error("test-service", LogIntent.ERROR_HANDLER, "Error occurred");

      expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining("[ERROR]"));
      expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining("Error occurred"));

      consoleSpy.mockRestore();
    });
  });

  describe("warning()", () => {
    it("should create warning log entry", () => {
      const consoleSpy = vi.spyOn(console, "log").mockImplementation(() => {});

      logger.warning("test-service", LogIntent.ERROR_HANDLER, "Warning message", { key: "value" }, "test-flow");

      expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining("[WARNING]"));
      expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining("Warning message"));

      consoleSpy.mockRestore();
    });

    it("should create warning log without optional parameters", () => {
      const consoleSpy = vi.spyOn(console, "log").mockImplementation(() => {});

      logger.warning("test-service", LogIntent.ERROR_HANDLER, "Warning message");

      expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining("[WARNING]"));

      consoleSpy.mockRestore();
    });
  });

  describe("debug()", () => {
    it("should create debug log entry", () => {
      const consoleSpy = vi.spyOn(console, "log").mockImplementation(() => {});

      logger.debug("test-service", LogIntent.DATABASE_QUERY, "Debug message", { key: "value" }, "test-flow");

      expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining("[DEBUG]"));
      expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining("Debug message"));

      consoleSpy.mockRestore();
    });

    it("should create debug log without optional parameters", () => {
      const consoleSpy = vi.spyOn(console, "log").mockImplementation(() => {});

      logger.debug("test-service", LogIntent.DATABASE_QUERY, "Debug message");

      expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining("[DEBUG]"));

      consoleSpy.mockRestore();
    });
  });
});
