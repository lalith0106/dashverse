import { UploadCard } from "@/components/UploadCard";

export default function Home() {
  return (
    <main className="min-h-screen flex items-center justify-center p-8 bg-white dark:bg-neutral-950">
      <div className="max-w-xl w-full text-center space-y-6">
        <p className="text-xs uppercase tracking-[0.2em] text-neutral-500 dark:text-neutral-400">
          Dashverse · v0
        </p>
        <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-50">
          CSV in. Shareable dashboard out.
        </h1>
        <p className="text-base text-neutral-600 dark:text-neutral-300">
          Drop a spreadsheet, get a clean public URL you can paste in Slack. No
          accounts, no SQL, no chart config.
        </p>
        <UploadCard />
      </div>
    </main>
  );
}
