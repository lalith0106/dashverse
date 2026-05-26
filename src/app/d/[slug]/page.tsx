import { notFound } from "next/navigation";
import Link from "next/link";
import { getStore } from "@/lib/storage";
import {
  buildCategoryAggregate,
  buildTimeSeries,
  pickChart,
} from "@/lib/aggregate";
import { DashboardChart } from "@/components/DashboardChart";

export const dynamic = "force-dynamic";

export default function DashboardPage({
  params,
}: {
  params: { slug: string };
}) {
  const dashboard = getStore().get(params.slug);
  if (!dashboard) notFound();

  const hint = pickChart(dashboard.columns);
  const chartData =
    hint.kind === "timeseries" && hint.xColumn
      ? buildTimeSeries(
          dashboard.columns,
          dashboard.rows,
          hint.xColumn,
          hint.yColumns,
        )
      : hint.kind === "bar" && hint.xColumn
        ? buildCategoryAggregate(
            dashboard.columns,
            dashboard.rows,
            hint.xColumn,
            hint.yColumns,
          )
        : [];

  const previewRows = dashboard.rows.slice(0, 25);
  const created = new Date(dashboard.createdAt)
    .toISOString()
    .slice(0, 16)
    .replace("T", " ");

  return (
    <main className="min-h-screen bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100">
      <div className="max-w-5xl mx-auto p-6 sm:p-10 space-y-6">
        <div className="flex items-baseline justify-between flex-wrap gap-2">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-neutral-500">
              Dashverse · dashboard
            </p>
            <h1 className="text-3xl font-semibold tracking-tight">
              {dashboard.title || "Untitled dashboard"}
            </h1>
            <p className="text-sm text-neutral-500 mt-1">
              {dashboard.rows.length} rows · {dashboard.columns.length} columns
              · created {created} UTC
            </p>
          </div>
          <Link
            href="/"
            className="text-sm underline text-neutral-600 hover:text-neutral-900 dark:text-neutral-300"
          >
            Upload another
          </Link>
        </div>

        <DashboardChart hint={hint} data={chartData} />

        <section className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 overflow-hidden">
          <div className="px-4 py-3 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
            <h2 className="text-sm font-medium">Data preview</h2>
            <span className="text-xs text-neutral-500">
              first {previewRows.length} of {dashboard.rows.length}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-neutral-50 dark:bg-neutral-900">
                <tr>
                  {dashboard.columns.map((col) => (
                    <th
                      key={col.name}
                      className="text-left px-3 py-2 font-medium text-neutral-700 dark:text-neutral-200"
                    >
                      <div>{col.name}</div>
                      <div className="text-[10px] uppercase tracking-wider text-neutral-400">
                        {col.type}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {previewRows.map((row, ri) => (
                  <tr
                    key={ri}
                    className="border-t border-neutral-100 dark:border-neutral-800"
                  >
                    {dashboard.columns.map((col, ci) => (
                      <td
                        key={col.name}
                        className="px-3 py-2 text-neutral-800 dark:text-neutral-200"
                      >
                        {row[ci] ?? ""}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
