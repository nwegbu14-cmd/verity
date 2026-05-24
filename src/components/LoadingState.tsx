'use client';

import { motion } from 'framer-motion';

export function LoadingState() {
  return (
    <section className="flex flex-col items-center justify-center min-h-[60vh] px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col items-center gap-8 max-w-sm text-center"
      >
        {/* Animated dots */}
        <div className="flex items-center gap-2" role="status" aria-label="Analyzing">
          <span className="h-2.5 w-2.5 rounded-full bg-slate-400 dark:bg-slate-500 dot-pulse" />
          <span className="h-2.5 w-2.5 rounded-full bg-slate-500 dark:bg-slate-400 dot-pulse-2" />
          <span className="h-2.5 w-2.5 rounded-full bg-slate-400 dark:bg-slate-500 dot-pulse-3" />
        </div>

        {/* Status text */}
        <div className="space-y-2">
          <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-200">
            Analyzing newcomer accessibility…
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-500 leading-relaxed">
            Checking work authorization signals, timezone barriers, credential
            requirements, and compensation transparency.
          </p>
        </div>

        {/* Progress bar */}
        <div className="w-full max-w-xs rounded-full bg-slate-100 dark:bg-slate-800 h-1 overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-slate-400 dark:bg-slate-500"
            initial={{ width: '0%' }}
            animate={{ width: '85%' }}
            transition={{ duration: 2, ease: 'easeInOut' }}
          />
        </div>

        {/* Checklist */}
        <div className="w-full space-y-2.5">
          {[
            { label: 'Scanning work authorization requirements', delay: 0.2 },
            { label: 'Evaluating remote accessibility signals', delay: 0.6 },
            { label: 'Identifying potential experience barriers', delay: 1.0 },
            { label: 'Reviewing compensation transparency', delay: 1.4 },
          ].map(({ label, delay }) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay }}
              className="flex items-center gap-3 text-left"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.3, delay: delay + 0.15 }}
                className="flex-shrink-0 h-4 w-4 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-slate-400 dark:bg-slate-500" />
              </motion.div>
              <span className="text-xs text-slate-500 dark:text-slate-500">{label}</span>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
