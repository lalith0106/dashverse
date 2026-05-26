import { describe, expect, it } from "vitest";
import { inferColumnType, inferSchema } from "./infer-schema";

describe("inferColumnType", () => {
  it("detects dates from ISO format", () => {
    const result = inferColumnType("day", [
      "2026-01-01",
      "2026-01-02",
      "2026-01-03",
    ]);
    expect(result.type).toBe("date");
  });

  it("detects numbers with commas", () => {
    const result = inferColumnType("revenue", ["1,200", "3,400", "5,600"]);
    expect(result.type).toBe("number");
  });

  it("treats low-cardinality text as category", () => {
    const result = inferColumnType("region", [
      "US",
      "EU",
      "US",
      "EU",
      "APAC",
      "US",
    ]);
    expect(result.type).toBe("category");
  });

  it("treats high-cardinality text as text", () => {
    const result = inferColumnType("note", [
      "first launch",
      "second push",
      "third drop",
      "fourth retry",
    ]);
    expect(result.type).toBe("text");
  });

  it("returns text for an entirely empty column", () => {
    const result = inferColumnType("blank", ["", "  ", ""]);
    expect(result.type).toBe("text");
  });
});

describe("inferSchema", () => {
  it("infers a mixed-shape sales CSV", () => {
    const headers = ["day", "region", "revenue", "note"];
    const rows = [
      ["2026-01-01", "US", "1200", "launch monday"],
      ["2026-01-02", "EU", "950", "promo started"],
      ["2026-01-03", "US", "1320", "ad spike noted"],
      ["2026-01-04", "APAC", "780", "weekend dip seen"],
      ["2026-01-05", "EU", "1100", "midweek rebound"],
      ["2026-01-06", "US", "1450", "campaign live"],
    ];
    expect(inferSchema(headers, rows)).toEqual([
      { name: "day", type: "date" },
      { name: "region", type: "category" },
      { name: "revenue", type: "number" },
      { name: "note", type: "text" },
    ]);
  });
});
