import path from "path";
import fs from "fs/promises";
import logger from "./logger";
import { context } from "./config";

function toCSV(rows: Record<string, any>[]): string {
  if (!rows.length) return "";

  const rawHeaders = Object.keys(rows[0] ?? {});
  const extraHeaders = Array.from(new Set(rows.flatMap((row) => Object.keys(row)))).filter(
    (h) => !rawHeaders.includes(h),
  );
  const allHeaders = [...rawHeaders, ...extraHeaders];

  const escapeCSV = (value: any): string => {
    if (value == null) return "";
    const str = String(value).trim().replace(/"/g, '""');
    return /[",\n]/.test(str) ? `"${str}"` : str;
  };

  const lines = rows.map((row) => allHeaders.map((h) => escapeCSV(row[h])).join(","));
  return [allHeaders.join(","), ...lines].join("\n") + "\n";
}

async function saveCSV(name: string, rows: Record<string, any>[]): Promise<string> {
  const filePath = resolveFilePath(name);

  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, "\uFEFF" + toCSV(rows), "utf8");

  logger.info(`📄 Saved CSV: ${filePath}`);
  return filePath;
}

async function readCSV(name: string): Promise<Record<string, any>[]> {
  const filePath = resolveFilePath(name);

  try {
    const content = await fs.readFile(filePath, "utf8");
    const lines = content.split(/\r?\n/);
    if (lines.length <= 1) return [];

    const headers = parseCSVLine(lines[0] ?? "");
    return lines.slice(1).map((line) => {
      const values = parseCSVLine(line);
      return headers.reduce<Record<string, any>>((acc, h, i) => {
        acc[h] = values[i] ?? "";
        return acc;
      }, {});
    });
  } catch (err: any) {
    if (err.code === "ENOENT") {
      logger.warn(`⚠️ CSV not found: ${filePath}`);
      return [];
    }
    throw err;
  }
}

function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    const next = line[i + 1];

    if (char === '"' && inQuotes && next === '"') {
      current += '"';
      i++;
    } else if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === "," && !inQuotes) {
      result.push(current);
      current = "";
    } else {
      current += char;
    }
  }

  result.push(current);
  return result;
}

function resolveFilePath(name: string): string {
  const fileName = name.toLowerCase().endsWith(".csv") ? name : `${name}.csv`;
  return path.isAbsolute(fileName) ? path.resolve(fileName) : path.resolve(context.outputDir, fileName);
}

export { toCSV, saveCSV, readCSV };
export default { toCSV, saveCSV, readCSV };
