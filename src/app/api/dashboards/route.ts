import { NextRequest, NextResponse } from "next/server";
import { CsvParseError, parseCsv } from "@/lib/parse-csv";
import { inferSchema } from "@/lib/infer-schema";
import { getStore } from "@/lib/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BYTES = 5 * 1024 * 1024; // 5MB

export async function POST(req: NextRequest) {
  const ctype = req.headers.get("content-type") ?? "";
  try {
    let csvText: string;
    let title: string | null = null;
    if (ctype.includes("multipart/form-data")) {
      const form = await req.formData();
      const file = form.get("file");
      if (!(file instanceof File)) {
        return NextResponse.json(
          { error: "Missing 'file' field." },
          { status: 400 },
        );
      }
      if (file.size === 0) {
        return NextResponse.json({ error: "File is empty." }, { status: 400 });
      }
      if (file.size > MAX_BYTES) {
        return NextResponse.json(
          { error: `File exceeds ${MAX_BYTES} bytes.` },
          { status: 413 },
        );
      }
      csvText = await file.text();
      title = file.name?.replace(/\.csv$/i, "") || null;
    } else if (ctype.includes("text/csv") || ctype.includes("text/plain")) {
      const buf = await req.arrayBuffer();
      if (buf.byteLength === 0) {
        return NextResponse.json({ error: "Body is empty." }, { status: 400 });
      }
      if (buf.byteLength > MAX_BYTES) {
        return NextResponse.json(
          { error: `Body exceeds ${MAX_BYTES} bytes.` },
          { status: 413 },
        );
      }
      csvText = new TextDecoder().decode(buf);
    } else {
      return NextResponse.json(
        { error: "Send multipart/form-data with 'file', or raw text/csv." },
        { status: 415 },
      );
    }

    const { headers, rows } = parseCsv(csvText);
    const columns = inferSchema(headers, rows);
    const dashboard = getStore().create({ title, columns, rows });
    return NextResponse.json(
      { id: dashboard.id, url: `/d/${dashboard.id}` },
      { status: 201 },
    );
  } catch (err) {
    if (err instanceof CsvParseError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    console.error("POST /api/dashboards failed", err);
    return NextResponse.json({ error: "Internal error." }, { status: 500 });
  }
}
