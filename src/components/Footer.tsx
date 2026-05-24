'use client';

export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200/70 bg-[var(--background)] dark:border-slate-800/50">
      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
        <div className="flex flex-col items-center gap-2 sm:flex-row sm:justify-between">
          <p className="text-xs text-slate-400 dark:text-slate-600 text-center sm:text-left">
            Built for newcomers to Canada, immigrants, and women in tech.
          </p>
          <p className="text-xs text-slate-300 dark:text-slate-700">
            Verity is not affiliated with any employer or government body.
          </p>
        </div>
      </div>
    </footer>
  );
}
