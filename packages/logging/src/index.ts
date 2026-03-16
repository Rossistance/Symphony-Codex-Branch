import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import type { LogRecord } from '@symphony-assistant/shared-types';

export interface Logger {
  logfile: string;
  log(record: Omit<LogRecord, 'timestamp'> & { timestamp?: string }): LogRecord;
  readRecent(limit?: number): LogRecord[];
}

const redact = (serialized: string): string =>
  serialized.replace(
    /((?:api[_-]?key|access[_-]?token|refresh[_-]?token|client[_-]?secret|authorization)"?\s*:\s*")([^"]+)/gi,
    '$1[REDACTED]'
  );

export const createLogger = (logDir: string): Logger => {
  fs.mkdirSync(logDir, { recursive: true });
  const logfile = path.join(logDir, 'gateway.log');

  return {
    logfile,
    log(record) {
      const entry: LogRecord = {
        timestamp: record.timestamp ?? new Date().toISOString(),
        level: record.level,
        subsystem: record.subsystem,
        message: record.message,
        correlationId: record.correlationId ?? randomUUID(),
        data: record.data
      };

      fs.appendFileSync(logfile, `${redact(JSON.stringify(entry))}\n`, 'utf8');
      return entry;
    },
    readRecent(limit = 200) {
      if (!fs.existsSync(logfile)) {
        return [];
      }

      const lines = fs.readFileSync(logfile, 'utf8').trim().split(/\r?\n/).filter(Boolean);
      return lines
        .slice(-limit)
        .map((line) => JSON.parse(line) as LogRecord)
        .reverse();
    }
  };
};
