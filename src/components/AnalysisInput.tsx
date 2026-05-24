'use client';

import { forwardRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, FileText, X } from 'lucide-react';
import { samplePostings } from '@/lib/samplePosting';

interface AnalysisInputProps {
  onAnalyze: (text: string) => void;
  isLoading?: boolean;
}

export const AnalysisInput = forwardRef<HTMLTextAreaElement, AnalysisInputProps>(
  function AnalysisInput({ onAnalyze, isLoading = false }, ref) {
    const [value, setValue] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = () => {
      const trimmed = value.trim();
      if (trimmed.length < 50) {
        setError('Please paste a more complete job description (at least 50 characters).');
        return;
      }
      setError('');
      onAnalyze(trimmed);
    };

    const handleLoadSample = (id: string) => {
      const posting = samplePostings.find((s) => s.id === id);
      if (posting) {
        setValue(posting.text);
        setError('');
      }
    };

    const handleClear = () => {
      setValue('');
      setError('');
    };

    const charCount = value.length;
    const isOverLimit = charCount > 20000;

    return (
      <section id="analysis-input" className="mx-auto max-w-2xl px-4 py-12 sm:px-6 sm:py-16">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700/60 dark:bg-slate-900/60 overflow-hidden"
        >
          {/* Card header */}
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 px-5 py-4">
            <div className="flex items-center gap-2.5">
              <FileText className="h-4 w-4 text-slate-400" />
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Job posting
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400 dark:text-slate-600 hidden sm:block">
                Try sample:
              </span>
              {samplePostings.map((sample) => (
                <button
                  key={sample.id}
                  onClick={() => handleLoadSample(sample.id)}
                  disabled={isLoading}
                  title={sample.description}
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-50 hover:text-slate-700 transition-colors dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Sparkles className="h-3 w-3 flex-shrink-0" />
                  {sample.label}
                </button>
              ))}
              {value.length > 0 && (
                <button
                  onClick={handleClear}
                  disabled={isLoading}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-50 hover:text-slate-600 transition-colors dark:hover:bg-slate-800 dark:hover:text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed"
                  aria-label="Clear input"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Textarea */}
          <div className="relative">
            <textarea
              ref={ref}
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                if (error) setError('');
              }}
              disabled={isLoading}
              placeholder="Paste a remote job description here…"
              rows={10}
              maxLength={20001}
              className="w-full resize-none px-5 py-4 text-sm text-slate-700 dark:text-slate-300 bg-transparent placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed leading-relaxed"
              aria-label="Job posting text"
            />
          </div>

          {/* Card footer */}
          <div className="border-t border-slate-100 dark:border-slate-800 px-5 py-4">
            {error && (
              <p className="mb-3 text-xs text-red-500 dark:text-red-400">{error}</p>
            )}

            <div className="flex items-center justify-between gap-3">
              <span
                className={`text-xs ${
                  isOverLimit
                    ? 'text-red-500'
                    : 'text-slate-400 dark:text-slate-600'
                }`}
              >
                {charCount.toLocaleString()} / 20,000
              </span>

              <button
                onClick={handleSubmit}
                disabled={isLoading || isOverLimit || charCount === 0}
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-all hover:bg-slate-700 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
              >
                {isLoading ? (
                  <>
                    <span className="h-3.5 w-3.5 rounded-full border-2 border-white/30 border-t-white animate-spin dark:border-slate-900/30 dark:border-t-slate-900" />
                    Analyzing…
                  </>
                ) : (
                  'Analyze Opportunity'
                )}
              </button>
            </div>
          </div>
        </motion.div>
      </section>
    );
  },
);
