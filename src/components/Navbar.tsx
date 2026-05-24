'use client';

import { ShieldCheck } from 'lucide-react';

interface NavbarProps {
  onReset?: () => void;
}

export function Navbar({ onReset }: NavbarProps) {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200/70 bg-[var(--background)]/90 backdrop-blur-md dark:border-slate-800/70">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
        {/* Logo */}
        <button
          onClick={onReset}
          className="flex items-center gap-2 group"
          aria-label="Return to home"
        >
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-slate-900 dark:bg-slate-100">
            <ShieldCheck className="h-4 w-4 text-white dark:text-slate-900" strokeWidth={2.5} />
          </div>
          <span className="text-sm font-semibold tracking-widest text-slate-900 dark:text-slate-100 uppercase">
            Verity
          </span>
        </button>

        {/* Tagline — hidden on small screens */}
        <p className="hidden text-xs text-slate-400 dark:text-slate-500 sm:block">
          Remote job accessibility for newcomers to Canada
        </p>
      </div>
    </header>
  );
}
