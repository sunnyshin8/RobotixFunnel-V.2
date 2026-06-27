import type { Database } from "../database/connection.js";
import { platformLog } from "../database/schema/index.js";

type LogLevel = "debug" | "info" | "warn" | "error" | "fatal";

interface LogEntry {
  level: LogLevel;
  source?: string;
  category?: string;
  action?: string;
  message: string;
  details?: Record<string, unknown>;
  url?: string;
  durationMs?: number;
}

/**
 * Platform Logger
 * Writes to platform_log table with buffered writes for non-critical logs.
 * Immediate writes for error/fatal. Silently swallows errors.
 */
export class PlatformLogger {
  private buffer: LogEntry[] = [];
  private flushTimer: NodeJS.Timeout | null = null;
  private readonly BUFFER_SIZE = 100;
  private readonly FLUSH_INTERVAL = 3_000;

  constructor(private db: Database) {
    this.startFlushTimer();
  }

  debug(message: string, meta?: Partial<Omit<LogEntry, "level" | "message">>) {
    this.log({ level: "debug", message, ...meta });
  }

  info(message: string, meta?: Partial<Omit<LogEntry, "level" | "message">>) {
    this.log({ level: "info", message, ...meta });
  }

  warn(message: string, meta?: Partial<Omit<LogEntry, "level" | "message">>) {
    this.log({ level: "warn", message, ...meta });
  }

  error(message: string, meta?: Partial<Omit<LogEntry, "level" | "message">>) {
    this.log({ level: "error", message, ...meta });
  }

  fatal(message: string, meta?: Partial<Omit<LogEntry, "level" | "message">>) {
    this.log({ level: "fatal", message, ...meta });
  }

  /** Measure async operation duration */
  async timed<T>(
    action: string,
    fn: () => Promise<T>,
    meta?: Partial<Omit<LogEntry, "level" | "message" | "action" | "durationMs">>
  ): Promise<T> {
    const start = Date.now();
    try {
      const result = await fn();
      this.info(`${action} completed`, {
        ...meta,
        action,
        durationMs: Date.now() - start,
      });
      return result;
    } catch (error: any) {
      this.error(`${action} failed: ${error.message}`, {
        ...meta,
        action,
        durationMs: Date.now() - start,
        details: { error: error.message, stack: error.stack },
      });
      throw error;
    }
  }

  async flush(): Promise<void> {
    if (this.buffer.length === 0) return;
    const entries = [...this.buffer];
    this.buffer = [];

    try {
      await this.db.insert(platformLog).values(
        entries.map((e) => ({
          level: e.level as any,
          source: e.source ?? null,
          category: e.category ?? null,
          action: e.action ?? null,
          message: e.message,
          details: e.details ?? null,
          url: e.url ?? null,
          durationMs: e.durationMs ?? null,
        }))
      );
    } catch {
      // Silently swallow — never crash the app for logging
    }
  }

  async shutdown(): Promise<void> {
    if (this.flushTimer) clearInterval(this.flushTimer);
    await this.flush();
  }

  private log(entry: LogEntry): void {
    // Console output
    const ts = new Date().toISOString();
    const prefix = `[${ts}] [${entry.level.toUpperCase()}]`;
    const ctx = entry.source ? ` [${entry.source}]` : "";
    console.log(`${prefix}${ctx} ${entry.message}`);

    // Immediate write for critical levels
    if (entry.level === "error" || entry.level === "fatal") {
      this.writeImmediate(entry);
      return;
    }

    // Buffer non-critical logs
    this.buffer.push(entry);
    if (this.buffer.length >= this.BUFFER_SIZE) {
      this.flush();
    }
  }

  private async writeImmediate(entry: LogEntry): Promise<void> {
    try {
      await this.db.insert(platformLog).values({
        level: entry.level as any,
        source: entry.source ?? null,
        category: entry.category ?? null,
        action: entry.action ?? null,
        message: entry.message,
        details: entry.details ?? null,
        url: entry.url ?? null,
        durationMs: entry.durationMs ?? null,
      });
    } catch {
      // Silently swallow
    }
  }

  private startFlushTimer(): void {
    this.flushTimer = setInterval(() => this.flush(), this.FLUSH_INTERVAL);
  }
}
