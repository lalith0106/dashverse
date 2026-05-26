export type InferredType = "date" | "number" | "category" | "text";

export interface ColumnSchema {
  name: string;
  type: InferredType;
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}(?:[T ]\d{2}:\d{2}(?::\d{2})?)?/;

function looksLikeDate(value: string): boolean {
  if (ISO_DATE.test(value)) return true;
  const ts = Date.parse(value);
  return !Number.isNaN(ts) && /[/\-]/.test(value);
}

function looksLikeNumber(value: string): boolean {
  if (value.trim() === "") return false;
  return !Number.isNaN(Number(value.replace(/,/g, "")));
}

function classifyValue(value: string): InferredType | null {
  const v = value?.trim();
  if (!v) return null;
  if (looksLikeDate(v)) return "date";
  if (looksLikeNumber(v)) return "number";
  return "text";
}

/**
 * Infer one column's type from its raw string samples.
 * Rule: if a column is mostly numeric or mostly dates, it gets that type.
 * Otherwise: low cardinality → "category", high cardinality → "text".
 */
export function inferColumnType(name: string, samples: string[]): ColumnSchema {
  const nonEmpty = samples.filter((s) => s != null && s.trim() !== "");
  if (nonEmpty.length === 0) return { name, type: "text" };

  let dateCount = 0;
  let numberCount = 0;
  for (const s of nonEmpty) {
    const k = classifyValue(s);
    if (k === "date") dateCount++;
    else if (k === "number") numberCount++;
  }

  const threshold = Math.ceil(nonEmpty.length * 0.8);
  if (dateCount >= threshold) return { name, type: "date" };
  if (numberCount >= threshold) return { name, type: "number" };

  const uniqueRatio = new Set(nonEmpty).size / nonEmpty.length;
  if (uniqueRatio <= 0.5) return { name, type: "category" };
  return { name, type: "text" };
}

export function inferSchema(
  headers: string[],
  rows: string[][],
): ColumnSchema[] {
  return headers.map((header, colIndex) => {
    const samples = rows.map((row) => row[colIndex] ?? "");
    return inferColumnType(header, samples);
  });
}
