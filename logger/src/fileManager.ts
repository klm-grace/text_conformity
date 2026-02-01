import fs from 'fs';
import path from 'path';
import { exec } from 'child_process';
import { promisify } from 'util';
import { loggingConfig } from './config/env';

const execAsync = promisify(exec);

const LOGS_DIR = loggingConfig.logsDir;
const ARCHIVES_DIR = loggingConfig.archivesDir;
const MAX_FILE_SIZE = 1 * 1024 * 1024; // 1MB

export class FileManager {
  private firstLogDate: string | null = null;

  constructor() {
    this.ensureDirectories();
  }

  private ensureDirectories(): void {
    if (!fs.existsSync(LOGS_DIR)) {
      fs.mkdirSync(LOGS_DIR, { recursive: true });
    }
    if (!fs.existsSync(ARCHIVES_DIR)) {
      fs.mkdirSync(ARCHIVES_DIR, { recursive: true });
    }
  }

  private getDateString(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  private getCurrentLogFilePath(): string {
    const dateString = this.getDateString();
    return path.join(LOGS_DIR, `log-${dateString}.txt`);
  }

  private async checkAndRotate(): Promise<void> {
    const logFile = this.getCurrentLogFilePath();

    if (!fs.existsSync(logFile)) {
      return;
    }

    const stats = fs.statSync(logFile);
    if (stats.size >= MAX_FILE_SIZE) {
      await this.archiveLogs();
    }
  }

  private async archiveLogs(): Promise<void> {
    try {
      const files = fs.readdirSync(LOGS_DIR).filter(f => f.startsWith('log-') && f.endsWith('.txt'));

      if (files.length === 0) {
        return;
      }

      const dates = files.map(f => f.replace('log-', '').replace('.txt', '')).sort();
      const firstDate = dates[0];
      const lastDate = dates[dates.length - 1];

      let archiveName: string;
      if (firstDate === lastDate) {
        archiveName = `log-${firstDate}.tar.gz`;
      } else {
        archiveName = `log-${firstDate}_${lastDate}.tar.gz`;
      }

      const archivePath = path.join(ARCHIVES_DIR, archiveName);

      await execAsync(`tar -czf ${archivePath} -C ${LOGS_DIR} ${files.join(' ')}`);

      files.forEach(f => {
        fs.unlinkSync(path.join(LOGS_DIR, f));
      });

      this.firstLogDate = null;
    } catch (error) {
      console.error('Failed to archive logs:', error);
    }
  }

  async writeLog(logLine: string): Promise<void> {
    await this.checkAndRotate();

    const logFile = this.getCurrentLogFilePath();
    const isNewFile = !fs.existsSync(logFile);

    if (isNewFile && !this.firstLogDate) {
      this.firstLogDate = this.getDateString();
    }

    fs.appendFileSync(logFile, logLine + '\n', 'utf8');
  }

  getCurrentLogFile(): string {
    return this.getCurrentLogFilePath();
  }
}
