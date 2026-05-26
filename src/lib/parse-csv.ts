import Papa from "papaparse";

export interface ParsedCsv {
  headers: string[];
  rows: string[][];
}

export class CsvParseError extends Error {}

export function parseCsv(text: string): ParsedCsv {
  if (!text.trim()) {
    throw new CsvParseError("CSV is empty.");
  }
  const result = Papa.parse<string[]>(text, {
    skipEmptyLines: "greedy",
  });
  const data = result.data;
  if (!data.length) {
    throw new CsvParseError("CSV has no rows.");
  }
  const headers = (data[0] ?? []).map((h) => String(h).trim());
  if (!headers.length || headers.every((h) => h === "")) {
    throw new CsvParseError("CSV header row is empty.");
  }
  const rows = data.slice(1).map((row) =>
    headers.map((_, i) => {
      const cell = row[i];
      return cell == null ? "" : String(cell);
    }),
  );
  return { headers, rows };
}
