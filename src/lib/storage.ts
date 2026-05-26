import Database, { type Database as DB } from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { nanoid } from "nanoid";
import type { ColumnSchema } from "./infer-schema";

export interface Dashboard {
  id: string;
  createdAt: number;
  title: string | null;
  columns: ColumnSchema[];
  rows: string[][];
}

export interface CreateDashboardInput {
  title?: string | null;
  columns: ColumnSchema[];
  rows: string[][];
}

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS dashboards (
    id TEXT PRIMARY KEY,
    created_at INTEGER NOT NULL,
    title TEXT,
    columns_json TEXT NOT NULL,
    rows_json TEXT NOT NULL
  );
`;

const NANOID_ALPHABET =
  "23456789abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ";
const SLUG_LEN = 10;
export const newSlug = (): string =>
  nanoid(SLUG_LEN)
    .split("")
    .map((c) => (NANOID_ALPHABET.includes(c) ? c : "x"))
    .join("");

function defaultDbPath(): string {
  const dir = process.env.DASHVERSE_DATA_DIR ?? path.resolve("data");
  fs.mkdirSync(dir, { recursive: true });
  return path.join(dir, "dashverse.db");
}

export class DashboardStore {
  private db: DB;

  constructor(dbPath: string = defaultDbPath()) {
    this.db = new Database(dbPath);
    this.db.pragma("journal_mode = WAL");
    this.db.exec(SCHEMA);
  }

  create(input: CreateDashboardInput): Dashboard {
    const id = newSlug();
    const createdAt = Date.now();
    const title = input.title?.trim() || null;
    this.db
      .prepare(
        `INSERT INTO dashboards (id, created_at, title, columns_json, rows_json)
         VALUES (?, ?, ?, ?, ?)`,
      )
      .run(
        id,
        createdAt,
        title,
        JSON.stringify(input.columns),
        JSON.stringify(input.rows),
      );
    return { id, createdAt, title, columns: input.columns, rows: input.rows };
  }

  get(id: string): Dashboard | null {
    const row = this.db
      .prepare(
        `SELECT id, created_at, title, columns_json, rows_json
         FROM dashboards WHERE id = ?`,
      )
      .get(id) as
      | {
          id: string;
          created_at: number;
          title: string | null;
          columns_json: string;
          rows_json: string;
        }
      | undefined;
    if (!row) return null;
    return {
      id: row.id,
      createdAt: row.created_at,
      title: row.title,
      columns: JSON.parse(row.columns_json) as ColumnSchema[],
      rows: JSON.parse(row.rows_json) as string[][],
    };
  }

  close(): void {
    this.db.close();
  }
}

let _singleton: DashboardStore | null = null;
export function getStore(): DashboardStore {
  if (!_singleton) _singleton = new DashboardStore();
  return _singleton;
}
