import { afterEach, describe, expect, it } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DashboardStore } from "./storage";

const tmpDbs: string[] = [];
function tmpDb(): string {
  const p = path.join(
    os.tmpdir(),
    `dashverse-test-${Date.now()}-${Math.random().toString(36).slice(2)}.db`,
  );
  tmpDbs.push(p);
  return p;
}

afterEach(() => {
  for (const p of tmpDbs.splice(0)) {
    for (const suffix of ["", "-wal", "-shm"]) {
      try {
        fs.unlinkSync(p + suffix);
      } catch {
        /* ignore */
      }
    }
  }
});

describe("DashboardStore", () => {
  it("round-trips a dashboard through SQLite", () => {
    const store = new DashboardStore(tmpDb());
    const created = store.create({
      title: "Q1 sales",
      columns: [
        { name: "day", type: "date" },
        { name: "revenue", type: "number" },
      ],
      rows: [
        ["2026-01-01", "1200"],
        ["2026-01-02", "950"],
      ],
    });
    expect(created.id).toMatch(/^[A-Za-z0-9]{10}$/);
    const fetched = store.get(created.id);
    expect(fetched).not.toBeNull();
    expect(fetched!.title).toBe("Q1 sales");
    expect(fetched!.columns).toEqual(created.columns);
    expect(fetched!.rows).toEqual(created.rows);
    store.close();
  });

  it("survives reopening the same file (durability)", () => {
    const dbPath = tmpDb();
    const a = new DashboardStore(dbPath);
    const created = a.create({
      columns: [{ name: "x", type: "text" }],
      rows: [["hello"]],
    });
    a.close();

    const b = new DashboardStore(dbPath);
    const fetched = b.get(created.id);
    expect(fetched).not.toBeNull();
    expect(fetched!.rows).toEqual([["hello"]]);
    b.close();
  });

  it("returns null for unknown id", () => {
    const store = new DashboardStore(tmpDb());
    expect(store.get("nope-nope")).toBeNull();
    store.close();
  });
});
