import { describe, expect, it } from "vitest";
import {
  buildCategoryAggregate,
  buildTimeSeries,
  pickChart,
} from "./aggregate";
import type { ColumnSchema } from "./infer-schema";

const COLS: ColumnSchema[] = [
  { name: "day", type: "date" },
  { name: "region", type: "category" },
  { name: "revenue", type: "number" },
  { name: "note", type: "text" },
];

const ROWS = [
  ["2026-01-02", "US", "1200", "launch"],
  ["2026-01-01", "EU", "950", "promo"],
  ["2026-01-03", "US", "1320", "ad spike"],
  ["2026-01-04", "APAC", "780", "dip"],
];

describe("pickChart", () => {
  it("prefers time series when a date column exists", () => {
    const hint = pickChart(COLS);
    expect(hint.kind).toBe("timeseries");
    expect(hint.xColumn).toBe("day");
    expect(hint.yColumns).toEqual(["revenue"]);
  });

  it("falls back to bar by category when no date column", () => {
    const hint = pickChart([
      { name: "region", type: "category" },
      { name: "revenue", type: "number" },
    ]);
    expect(hint.kind).toBe("bar");
    expect(hint.xColumn).toBe("region");
  });

  it("reports none when no chartable shape", () => {
    const hint = pickChart([
      { name: "note", type: "text" },
      { name: "id", type: "text" },
    ]);
    expect(hint.kind).toBe("none");
  });
});

describe("buildTimeSeries", () => {
  it("sorts by x and projects number columns", () => {
    const series = buildTimeSeries(COLS, ROWS, "day", ["revenue"]);
    expect(series.map((r) => r.x)).toEqual([
      "2026-01-01",
      "2026-01-02",
      "2026-01-03",
      "2026-01-04",
    ]);
    expect(series[0].revenue).toBe(950);
    expect(series[2].revenue).toBe(1320);
  });
});

describe("buildCategoryAggregate", () => {
  it("sums number columns per category, sorted by total desc", () => {
    const agg = buildCategoryAggregate(COLS, ROWS, "region", ["revenue"]);
    expect(agg).toEqual([
      { x: "US", revenue: 2520 },
      { x: "EU", revenue: 950 },
      { x: "APAC", revenue: 780 },
    ]);
  });
});
