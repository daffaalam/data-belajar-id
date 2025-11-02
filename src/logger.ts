import fs from "fs/promises";
import path from "path";
import { context } from "./config";

interface LoggerConfig {
  console: boolean;
  file: boolean;
}

const DEFAULT_CONFIG: LoggerConfig = {
  console: true,
  file: true,
};

const config: LoggerConfig = { ...DEFAULT_CONFIG };

function formatMessage(level: string, args: any[], includeStack = false): string {
  const now = new Date();
  const formattedArgs = args.map((arg) => {
    if (arg instanceof Error) {
      return includeStack ? arg.stack || arg.message : arg.message;
    }
    if (arg && typeof arg === "object") {
      try {
        return `\n${JSON.stringify(arg, null, 2)}\n`;
      } catch {
        return String(arg);
      }
    }
    return String(arg);
  });

  return [`[${now.toISOString()}]`, `[${level.toUpperCase()}]`, ...formattedArgs].join(" ");
}

async function logToFile(level = "FILE", ...args: any[]): Promise<void> {
  if (!args.length || !config.file) return;

  try {
    await fs.mkdir(context.logsDir, { recursive: true });

    const today = new Date().toISOString().split("T")[0];
    const logPath = path.join(context.logsDir, `${today}.log`);

    await fs.appendFile(logPath, formatMessage(level, args, true) + "\n", "utf8");
  } catch (err) {
    console.error("❌ Failed to write log:", (err as Error).message);
  }
}

const consoleMap = {
  log: console.log,
  info: console.info,
  warn: console.warn,
  error: console.error,
  debug: console.debug,
} as const;

function writeLog(level: string, ...args: any[]): void {
  if (!args.length) return;

  if (config.console) {
    const logFn = consoleMap[level as keyof typeof consoleMap] || console.log;
    logFn(formatMessage(level, args));
  }

  void logToFile(level, ...args);
}

export interface Logger {
  log: (...args: any[]) => void;
  info: (...args: any[]) => void;
  warn: (...args: any[]) => void;
  error: (...args: any[]) => void;
  debug: (...args: any[]) => void;
  file: (level: string, ...args: any[]) => Promise<void>;
  setMode: (config: Partial<LoggerConfig>) => void;
  reset: () => void;
}

const logger = {} as Logger;

logger.file = logToFile;
["log", "info", "warn", "error", "debug"].forEach((level) => {
  (logger as any)[level] = (...args: any[]) => writeLog(level, ...args);
});

logger.setMode = ({ file, console }: Partial<LoggerConfig>) => {
  if (typeof file === "boolean") config.file = file;
  if (typeof console === "boolean") config.console = console;
};

logger.reset = () => {
  Object.assign(config, DEFAULT_CONFIG);
};

export const { log, info, warn, error, debug, file } = logger;
export default logger;
