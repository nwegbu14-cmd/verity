'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Code2 } from 'lucide-react';
import type { ExplainabilityItem } from '@/types';

interface ExplainabilityPanelProps {
  extractedSignals: ExplainabilityItem[];
}

const MODIFIER_LABELS: Record<string, string> = {
  hard: 'Hard requirement',
  soft: 'Soft preference',
  absent: 'Not mentioned',
  positive: 'Positive signal',
  none: 'Unclear',
};

const MODIFIER_COLORS: Record<string, string> = {
  hard: 'bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-400',
  soft: 'bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400',
  absent: 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-500',
  positive: 'bg-green-50 text-green-700 dark:bg-green-950/40 dark:text-green-400',
  none: 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-500',
};

const SIGNAL_DOT: Record<string, string> = {
  positive: 'bg-green-500',
  consideration: 'bg-slate-400',
  barrier: 'bg-amber-500',
};

export function ExplainabilityPanel({ extractedSignals }: ExplainabilityPanelProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 dark:border-slate-700/50 dark:bg-slate-900/30 overflow-hidden">
      <button
        onClick={() => setIsOpen((v) => !v)}
        className="w-full flex items-center justify-between px-5 py-4 text-left transition-colors hover:bg-slate-100/60 dark:hover:bg-slate-800/30"
        aria-expanded={isOpen}
      >
        <div className="flex items-center gap-2.5">
          <Code2 className="h-4 w-4 text-slate-400" />
          <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
            Why this assessment was generated
          </span>
        </div>
        <motion.div animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.2 }}>
          <ChevronDown className="h-4 w-4 text-slate-400" />
        </motion.div>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="border-t border-slate-200/80 dark:border-slate-700/50 px-5 py-5">
              <p className="text-xs text-slate-500 dark:text-slate-500 mb-4 leading-relaxed">
                Each item below shows a phrase extracted from the posting, the language
                modifier detected around it, and why it matters for newcomers to Canada.
              </p>

              {extractedSignals.length > 0 ? (
                <div className="space-y-3">
                  {extractedSignals.map((item, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.04 }}
                      className="rounded-lg border border-slate-200/60 bg-white p-3.5 dark:border-slate-700/40 dark:bg-slate-900/40"
                    >
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        {/* Signal type dot */}
                        <span
                          className={`h-2 w-2 rounded-full flex-shrink-0 ${SIGNAL_DOT[item.signalType] ?? 'bg-slate-400'}`}
                        />
                        {/* Matched phrase */}
                        <span className="font-mono text-xs text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
                          {item.matchedPhrase}
                        </span>
                        {/* Modifier badge */}
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${MODIFIER_COLORS[item.modifier] ?? MODIFIER_COLORS.none}`}
                        >
                          {MODIFIER_LABELS[item.modifier] ?? item.modifier}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-500 leading-relaxed">
                        {item.whyItMatters}
                      </p>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400 dark:text-slate-600 italic">
                  No explicit signals were extracted from this posting.
                </p>
              )}

              <p className="mt-4 text-[11px] text-slate-400 dark:text-slate-600 leading-relaxed">
                Signal extraction is based on language pattern analysis and does not
                constitute legal employment advice.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
