import fs from 'node:fs';
import path from 'node:path';
import Papa from 'papaparse';
import { DatabaseSync } from 'node:sqlite';

const MEDIA_EXTENSIONS = new Set([
  '.png', '.jpg', '.jpeg', '.webp', '.gif', '.svg',
  '.mp4', '.mov', '.webm', '.avi',
]);

const TEXT_EXTENSIONS = new Set(['.md', '.txt']);
const SQLITE_EXTENSIONS = new Set(['.db', '.sqlite', '.sqlite3']);

/**
 * Recursively list all files in a directory. Returns [] if directory does not exist.
 */
export function listFilesRecursive(dirPath) {
  if (!dirPath || !fs.existsSync(dirPath)) return [];
  const results = [];
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      results.push(...listFilesRecursive(fullPath));
    } else if (entry.isFile()) {
      results.push(fullPath);
    }
  }
  return results;
}

/**
 * Parse a CSV file safely using PapaParse.
 * Preserves source file name and 1-based row index on each record.
 */
export function readCsvFile(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8');
  const parsed = Papa.parse(raw, {
    header: true,
    skipEmptyLines: true,
    dynamicTyping: true,
    transformHeader: (h) => h.trim(),
  });

  const fileName = path.basename(filePath);
  const rows = (parsed.data || []).map((row, idx) => ({
    ...row,
    _sourceFile: fileName,
    _sourceRow: idx + 2, // 1-based header + 1-based data row
  }));

  return {
    filePath,
    fileName,
    rows,
    errors: parsed.errors || [],
  };
}

/**
 * Parse a JSON file safely.
 */
export function readJsonFile(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8');
  const data = JSON.parse(raw);
  return {
    filePath,
    fileName: path.basename(filePath),
    data,
  };
}

/**
 * Read all tables from a supplied SQLite database in read-only mode.
 * Never modifies or creates a database.
 */
export function readSqliteDatabase(filePath) {
  const db = new DatabaseSync(filePath, { readOnly: true });
  try {
    const tables = db
      .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'")
      .all()
      .map((t) => t.name);

    const tableData = {};
    for (const table of tables) {
      const safeName = `"${table.replace(/"/g, '""')}"`;
      const rows = db.prepare(`SELECT * FROM ${safeName}`).all();
      tableData[table] = rows.map((row, idx) => ({
        ...row,
        _sourceFile: `${path.basename(filePath)}:${table}`,
        _sourceRow: idx + 1,
      }));
    }
    return {
      filePath,
      fileName: path.basename(filePath),
      tables: tableData,
    };
  } finally {
    db.close();
  }
}

/**
 * Discover and categorize all files in the data directory.
 */
export function discoverDataSources(dataDir) {
  const files = listFilesRecursive(dataDir);
  const sources = {
    csv: [],
    json: [],
    sqlite: [],
    text: [],
    media: [],
  };

  for (const file of files) {
    const ext = path.extname(file).toLowerCase();
    if (ext === '.csv') sources.csv.push(file);
    else if (ext === '.json') sources.json.push(file);
    else if (SQLITE_EXTENSIONS.has(ext)) sources.sqlite.push(file);
    else if (TEXT_EXTENSIONS.has(ext)) sources.text.push(file);
    else if (MEDIA_EXTENSIONS.has(ext)) sources.media.push(file);
  }

  return sources;
}

