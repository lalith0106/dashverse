import type { ColumnSchema } from "./infer-schema";

export interface ChartHint {
  kind: "timeseries" | "bar" | "none";
  xColumn?: string;
  yColumns: string[];
  reason: string;
}

export interface SeriesRow {
  x: string;
  [series: string]: string | number;
}

const toNumber = (v: string): number => {
  if (v == null) return 0;
  const cleaned = v.replace(/,/g, "").trim();
  if (cleaned === "") return 0;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : 0;
};

export function pickChart(columns: ColumnSchema[]): ChartHint {
  const dateCols = columns.filter((c) => c.type === "date");
  const numberCols = columns.filter((c) => c.type === "number");
  const categoryCols = columns.filter((c) => c.type === "category");

  if (dateCols.length && numberCols.length) {
    return {
      kind: "timeseries",
      xColumn: dateCols[0].name,
      yColumns: numberCols.map((c) => c.name),
      reason: `Time series over ${dateCols[0].name}`,
    };
  }
  if (categoryCols.length && numberCols.length) {
    return {
      kind: "bar",
      xColumn: categoryCols[0].name,
      yColumns: numberCols.map((c) => c.name),
      reason: `Totals by ${categoryCols[0].name}`,
    };
  }
  return {
    kind: "none",
    yColumns: [],
    reason: "No chartable shape found — showing data table only.",
  };
}

export function buildTimeSeries(
  columns: ColumnSchema[],
  rows: string[][],
  xColumn: string,
  yColumns: string[],
): SeriesRow[] {
  const xIdx = columns.findIndex((c) => c.name === xColumn);
  if (xIdx < 0) return [];
  const yIdxs = yColumns.map((y) => ({
    name: y,
    idx: columns.findIndex((c) => c.name === y),
  }));
  return rows
    .map((row) => {
      const out: SeriesRow = { x: row[xIdx] ?? "" };
      for (const { name, idx } of yIdxs) {
        out[name] = idx >= 0 ? toNumber(row[idx] ?? "") : 0;
      }
      return out;
    })
    .filter((r) => r.x !== "")
    .sort((a, b) => String(a.x).localeCompare(String(b.x)));
}

export function buildCategoryAggregate(
  columns: ColumnSchema[],
  rows: string[][],
  xColumn: string,
  yColumns: string[],
): SeriesRow[] {
  const xIdx = columns.findIndex((c) => c.name === xColumn);
  if (xIdx < 0) return [];
  const yIdxs = yColumns.map((y) => ({
    name: y,
    idx: columns.findIndex((c) => c.name === y),
  }));
  const buckets = new Map<string, SeriesRow>();
  for (const row of rows) {
    const key = (row[xIdx] ?? "").trim();
    if (!key) continue;
    let bucket = buckets.get(key);
    if (!bucket) {
      bucket = { x: key };
      for (const { name } of yIdxs) bucket[name] = 0;
      buckets.set(key, bucket);
    }
    for (const { name, idx } of yIdxs) {
      bucket[name] =
        (bucket[name] as number) + (idx >= 0 ? toNumber(row[idx] ?? "") : 0);
    }
  }
  return Array.from(buckets.values()).sort((a, b) => {
    const sumA = yIdxs.reduce((s, { name }) => s + (a[name] as number), 0);
    const sumB = yIdxs.reduce((s, { name }) => s + (b[name] as number), 0);
    return sumB - sumA;
  });
}
