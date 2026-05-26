import { describe, expect, it } from "vitest";
import { CsvParseError, parseCsv } from "./parse-csv";

describe("parseCsv", () => {
  it("parses a simple csv with headers", () => {
    const r = parseCsv("day,revenue\n2026-01-01,1200\n2026-01-02,950\n");
    expect(r.headers).toEqual(["day", "revenue"]);
    expect(r.rows).toEqual([
      ["2026-01-01", "1200"],
      ["2026-01-02", "950"],
    ]);
  });

  it("trims header whitespace", () => {
    const r = parseCsv(" a , b \n1,2");
    expect(r.headers).toEqual(["a", "b"]);
    expect(r.rows).toEqual([["1", "2"]]);
  });

  it("rejects empty input", () => {
    expect(() => parseCsv("   \n  \n")).toThrow(CsvParseError);
  });
});
