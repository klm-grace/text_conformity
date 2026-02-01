/// <reference path="../../src/global.d.ts" />

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import axios from "axios";
import { LoggerClient } from "../../src/utils/logger";
import { TC_LogIntent, TC_LogType } from "../../src/types/logger.types";

// Mock axios
vi.mock("axios");

describe("LoggerClient", () => {
  let logger: LoggerClient;
  const mockLoggerUrl = "http://test-logger:5003";
  const mockServiceName = "test-service";

  beforeEach(() => {
    vi.clearAllMocks();
    logger = new LoggerClient(mockServiceName, mockLoggerUrl);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe("constructor", () => {
    it("should create instance with provided values", () => {
      const client = new LoggerClient("my-service", "http://custom:5003");
      expect(client).toBeInstanceOf(LoggerClient);
    });

    it("should use default logger URL if not provided", () => {
      const client = new LoggerClient("my-service");
      expect(client).toBeInstanceOf(LoggerClient);
    });

    it("should use environment variable for logger URL", () => {
      process.env.LOGGER_URL = "http://env-logger:5003";
      const client = new LoggerClient("my-service");
      expect(client).toBeInstanceOf(LoggerClient);
      delete process.env.LOGGER_URL;
    });
  });

  describe("info()", () => {
    it("should send info log to logger service", async () => {
      (axios.post as any).mockResolvedValue({ data: { success: true } });

      await logger.info(TC_LogIntent.REQUEST_START, "Test info message", { key: "value" }, "test-flow");

      expect(axios.post).toHaveBeenCalledWith(`${mockLoggerUrl}/log`, {
        type: TC_LogType.INFO,
        intent: TC_LogIntent.REQUEST_START,
        message: "Test info message",
        data: { key: "value" },
        flow: "test-flow",
        service: mockServiceName,
      });
    });

    it("should send info log without optional parameters", async () => {
      (axios.post as any).mockResolvedValue({ data: { success: true } });

      await logger.info(TC_LogIntent.REQUEST_START, "Test message");

      expect(axios.post).toHaveBeenCalledWith(`${mockLoggerUrl}/log`, {
        type: TC_LogType.INFO,
        intent: TC_LogIntent.REQUEST_START,
        message: "Test message",
        data: undefined,
        flow: undefined,
        service: mockServiceName,
      });
    });

    it("should handle axios errors silently", async () => {
      const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
      const error = new Error("Network error");
      (axios.post as any).mockRejectedValue(error);

      await logger.info(TC_LogIntent.REQUEST_START, "Test message");

      expect(consoleErrorSpy).toHaveBeenCalledWith(
        "[Logger] Failed to send log to logger service:",
        expect.objectContaining({
          loggerUrl: mockLoggerUrl,
          serviceName: mockServiceName,
          error: "Network error",
          stack: expect.any(String),
        }),
      );

      consoleErrorSpy.mockRestore();
    });

    it("should handle non-Error errors", async () => {
      const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
      (axios.post as any).mockRejectedValue("String error");

      await logger.info(TC_LogIntent.REQUEST_START, "Test message");

      expect(consoleErrorSpy).toHaveBeenCalledWith(
        "[Logger] Failed to send log to logger service:",
        expect.objectContaining({
          loggerUrl: mockLoggerUrl,
          serviceName: mockServiceName,
          error: "String error",
          stack: undefined,
        }),
      );

      consoleErrorSpy.mockRestore();
    });
  });

  describe("error()", () => {
    it("should send error log with Error object", async () => {
      (axios.post as any).mockResolvedValue({ data: { success: true } });
      const testError = new Error("Test error");

      await logger.error(
        TC_LogIntent.ERROR_HANDLER,
        "Error occurred",
        testError,
        { key: "value" },
        "test-flow",
      );

      expect(axios.post).toHaveBeenCalledWith(`${mockLoggerUrl}/log`, {
        type: TC_LogType.ERROR,
        intent: TC_LogIntent.ERROR_HANDLER,
        message: "Error occurred",
        data: { key: "value" },
        flow: "test-flow",
        error: "Test error",
        service: mockServiceName,
      });
    });

    it("should send error log with string error", async () => {
      (axios.post as any).mockResolvedValue({ data: { success: true } });

      await logger.error(TC_LogIntent.ERROR_HANDLER, "Error occurred", "String error");

      expect(axios.post).toHaveBeenCalledWith(`${mockLoggerUrl}/log`, {
        type: TC_LogType.ERROR,
        intent: TC_LogIntent.ERROR_HANDLER,
        message: "Error occurred",
        data: undefined,
        flow: undefined,
        error: "String error",
        service: mockServiceName,
      });
    });

    it("should send error log without error parameter", async () => {
      (axios.post as any).mockResolvedValue({ data: { success: true } });

      await logger.error(TC_LogIntent.ERROR_HANDLER, "Error occurred");

      expect(axios.post).toHaveBeenCalledWith(`${mockLoggerUrl}/log`, {
        type: TC_LogType.ERROR,
        intent: TC_LogIntent.ERROR_HANDLER,
        message: "Error occurred",
        data: undefined,
        flow: undefined,
        error: undefined,
        service: mockServiceName,
      });
    });
  });

  describe("warning()", () => {
    it("should send warning log", async () => {
      (axios.post as any).mockResolvedValue({ data: { success: true } });

      await logger.warning(
        TC_LogIntent.ERROR_HANDLER,
        "Warning message",
        { key: "value" },
        "test-flow",
      );

      expect(axios.post).toHaveBeenCalledWith(`${mockLoggerUrl}/log`, {
        type: TC_LogType.WARNING,
        intent: TC_LogIntent.ERROR_HANDLER,
        message: "Warning message",
        data: { key: "value" },
        flow: "test-flow",
        service: mockServiceName,
      });
    });

    it("should send warning log without optional parameters", async () => {
      (axios.post as any).mockResolvedValue({ data: { success: true } });

      await logger.warning(TC_LogIntent.ERROR_HANDLER, "Warning message");

      expect(axios.post).toHaveBeenCalledWith(`${mockLoggerUrl}/log`, {
        type: TC_LogType.WARNING,
        intent: TC_LogIntent.ERROR_HANDLER,
        message: "Warning message",
        data: undefined,
        flow: undefined,
        service: mockServiceName,
      });
    });
  });

  describe("debug()", () => {
    it("should send debug log", async () => {
      (axios.post as any).mockResolvedValue({ data: { success: true } });

      await logger.debug(
        TC_LogIntent.DATABASE_QUERY,
        "Debug message",
        { key: "value" },
        "test-flow",
      );

      expect(axios.post).toHaveBeenCalledWith(`${mockLoggerUrl}/log`, {
        type: TC_LogType.DEBUG,
        intent: TC_LogIntent.DATABASE_QUERY,
        message: "Debug message",
        data: { key: "value" },
        flow: "test-flow",
        service: mockServiceName,
      });
    });

    it("should send debug log without optional parameters", async () => {
      (axios.post as any).mockResolvedValue({ data: { success: true } });

      await logger.debug(TC_LogIntent.DATABASE_QUERY, "Debug message");

      expect(axios.post).toHaveBeenCalledWith(`${mockLoggerUrl}/log`, {
        type: TC_LogType.DEBUG,
        intent: TC_LogIntent.DATABASE_QUERY,
        message: "Debug message",
        data: undefined,
        flow: undefined,
        service: mockServiceName,
      });
    });
  });

  describe("http() - backward compatibility", () => {
    it("should call info with REQUEST_END intent", async () => {
      (axios.post as any).mockResolvedValue({ data: { success: true } });

      logger.http("HTTP message", { status: 200 });

      // Wait for async call
      await new Promise((resolve) => setTimeout(resolve, 0));

      expect(axios.post).toHaveBeenCalledWith(`${mockLoggerUrl}/log`, {
        type: TC_LogType.INFO,
        intent: TC_LogIntent.REQUEST_END,
        message: "HTTP message",
        data: { status: 200 },
        flow: undefined,
        service: mockServiceName,
      });
    });

    it("should call http without data", async () => {
      (axios.post as any).mockResolvedValue({ data: { success: true } });

      logger.http("HTTP message");

      await new Promise((resolve) => setTimeout(resolve, 0));

      expect(axios.post).toHaveBeenCalledWith(`${mockLoggerUrl}/log`, {
        type: TC_LogType.INFO,
        intent: TC_LogIntent.REQUEST_END,
        message: "HTTP message",
        data: undefined,
        flow: undefined,
        service: mockServiceName,
      });
    });
  });

  describe("warn() - backward compatibility", () => {
    it("should call warning with ERROR_HANDLER intent", async () => {
      (axios.post as any).mockResolvedValue({ data: { success: true } });

      logger.warn("Warning message", { code: "WARN_001" });

      await new Promise((resolve) => setTimeout(resolve, 0));

      expect(axios.post).toHaveBeenCalledWith(`${mockLoggerUrl}/log`, {
        type: TC_LogType.WARNING,
        intent: TC_LogIntent.ERROR_HANDLER,
        message: "Warning message",
        data: { code: "WARN_001" },
        flow: undefined,
        service: mockServiceName,
      });
    });

    it("should call warn without data", async () => {
      (axios.post as any).mockResolvedValue({ data: { success: true } });

      logger.warn("Warning message");

      await new Promise((resolve) => setTimeout(resolve, 0));

      expect(axios.post).toHaveBeenCalledWith(`${mockLoggerUrl}/log`, {
        type: TC_LogType.WARNING,
        intent: TC_LogIntent.ERROR_HANDLER,
        message: "Warning message",
        data: undefined,
        flow: undefined,
        service: mockServiceName,
      });
    });
  });
});
