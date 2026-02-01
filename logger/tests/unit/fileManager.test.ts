import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import fs from "fs";
import { FileManager } from "../../src/fileManager";

// Mock fs
vi.mock("fs");

// Mock util module to mock promisify(exec)
vi.mock("util", async (importOriginal) => {
  const actual = await importOriginal<typeof import("util")>();
  return {
    ...actual,
    promisify: () => vi.fn().mockResolvedValue({ stdout: "", stderr: "" }),
  };
});

describe("FileManager", () => {
  let fileManager: FileManager;
  const mockLogsDir = "./logs";
  const mockArchivesDir = "./logs/archives";

  beforeEach(() => {
    vi.clearAllMocks();
    (fs.existsSync as any).mockReturnValue(true);
    (fs.mkdirSync as any).mockReturnValue(undefined);
    fileManager = new FileManager();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe("constructor", () => {
    it("should create directories if they don't exist", () => {
      (fs.existsSync as any).mockReturnValue(false);

      new FileManager();

      expect(fs.mkdirSync).toHaveBeenCalledWith(mockLogsDir, { recursive: true });
      expect(fs.mkdirSync).toHaveBeenCalledWith(mockArchivesDir, { recursive: true });
    });

    it("should not create directories if they already exist", () => {
      (fs.existsSync as any).mockReturnValue(true);

      new FileManager();

      expect(fs.mkdirSync).not.toHaveBeenCalled();
    });
  });

  describe("getCurrentLogFile()", () => {
    it("should return current log file path", () => {
      const result = fileManager.getCurrentLogFile();

      expect(result).toMatch(/log-\d{4}-\d{2}-\d{2}\.txt$/);
      expect(result).toContain("logs");
    });
  });

  describe("writeLog()", () => {
    it("should write log to file", async () => {
      (fs.existsSync as any).mockReturnValue(false);
      (fs.appendFileSync as any).mockReturnValue(undefined);
      (fs.statSync as any).mockReturnValue({ size: 100 });

      await fileManager.writeLog("Test log line");

      expect(fs.appendFileSync).toHaveBeenCalledWith(
        expect.stringContaining("log-"),
        "Test log line\n",
        "utf8",
      );
    });

    it("should trigger rotation if file size exceeds limit", async () => {
      (fs.existsSync as any).mockReturnValue(true);
      (fs.statSync as any).mockReturnValue({ size: 2 * 1024 * 1024 }); // 2MB
      (fs.readdirSync as any).mockReturnValue(["log-2024-01-01.txt"]);
      (fs.unlinkSync as any).mockReturnValue(undefined);
      (fs.appendFileSync as any).mockReturnValue(undefined);

      await fileManager.writeLog("Test log line");

      expect(fs.unlinkSync).toHaveBeenCalled();
    });

    it("should not rotate if file size is below limit", async () => {
      (fs.existsSync as any).mockReturnValue(true);
      (fs.statSync as any).mockReturnValue({ size: 500 * 1024 }); // 500KB
      (fs.appendFileSync as any).mockReturnValue(undefined);
      (fs.unlinkSync as any).mockReturnValue(undefined);

      await fileManager.writeLog("Test log line");

      expect(fs.unlinkSync).not.toHaveBeenCalled();
    });

    it("should not rotate if file does not exist", async () => {
      (fs.existsSync as any).mockReturnValue(false);
      (fs.appendFileSync as any).mockReturnValue(undefined);

      await fileManager.writeLog("Test log line");

      expect(fs.statSync).not.toHaveBeenCalled();
    });

    it("should handle archiving with single date", async () => {
      (fs.existsSync as any).mockReturnValue(true);
      (fs.statSync as any).mockReturnValue({ size: 2 * 1024 * 1024 });
      (fs.readdirSync as any).mockReturnValue(["log-2024-01-15.txt"]);
      (fs.unlinkSync as any).mockReturnValue(undefined);
      (fs.appendFileSync as any).mockReturnValue(undefined);

      await fileManager.writeLog("Test log line");

      expect(fs.unlinkSync).toHaveBeenCalledWith(expect.stringContaining("log-2024-01-15.txt"));
    });

    it("should handle archiving with date range", async () => {
      (fs.existsSync as any).mockReturnValue(true);
      (fs.statSync as any).mockReturnValue({ size: 2 * 1024 * 1024 });
      (fs.readdirSync as any).mockReturnValue(["log-2024-01-10.txt", "log-2024-01-15.txt"]);
      (fs.unlinkSync as any).mockReturnValue(undefined);
      (fs.appendFileSync as any).mockReturnValue(undefined);

      await fileManager.writeLog("Test log line");

      expect(fs.unlinkSync).toHaveBeenCalledTimes(2);
    });

    it("should handle archiving errors silently", async () => {
      const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
      (fs.existsSync as any).mockReturnValue(true);
      (fs.statSync as any).mockReturnValue({ size: 2 * 1024 * 1024 });
      (fs.readdirSync as any).mockImplementation(() => {
        throw new Error("Read failed");
      });
      (fs.appendFileSync as any).mockReturnValue(undefined);

      await fileManager.writeLog("Test log line");

      expect(consoleErrorSpy).toHaveBeenCalledWith(
        "Failed to archive logs:",
        expect.any(Error),
      );

      consoleErrorSpy.mockRestore();
    });

    it("should not archive if no log files exist", async () => {
      (fs.existsSync as any).mockReturnValue(true);
      (fs.statSync as any).mockReturnValue({ size: 2 * 1024 * 1024 });
      (fs.readdirSync as any).mockReturnValue([]);
      (fs.appendFileSync as any).mockReturnValue(undefined);
      (fs.unlinkSync as any).mockReturnValue(undefined);

      await fileManager.writeLog("Test log line");

      expect(fs.unlinkSync).not.toHaveBeenCalled();
    });
  });
});
