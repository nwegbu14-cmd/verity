'use client';

import { motion } from 'framer-motion';
import { ArrowDown } from 'lucide-react';

// Subtle blurred-text background phrases
const bgPhrases = [
  'Eligible to work in Canada',
  'EST business hours required',
  'Canadian market experience preferred',
  'Fully remote across Canada',
  'Must be legally authorized to work',
  'Client-facing communication skills',
  '$52,000 – $68,000 per year',
  'Ontario business hours',
  '2–4 years of experience',
  'Remote (Canada)',
  'Work authorization required',
  'Permanent resident or citizen',
  'English proficiency required',
  'Hybrid — Toronto office',
  'Competitive compensation',
  'Canadian consumer behaviour',
  'Professional designation required',
  'Must be located in Canada',
  'HubSpot, Google Analytics',
  'EST — 9 AM to 5 PM Eastern',
  'P.Eng required',
  'Credential evaluation may be required',
];

interface HeroProps {
  onAnalyze: () => void;
}

export function Hero({ onAnalyze }: HeroProps) {
  return (
    <section className="relative overflow-hidden">
      {/* Dot-grid texture */}
      <div className="hero-texture absolute inset-0 pointer-events-none" aria-hidden="true" />

      {/* Blurred job-posting text background */}
      <div
        className="absolute inset-0 overflow-hidden pointer-events-none select-none"
        aria-hidden="true"
      >
        <div className="flex flex-wrap gap-x-10 gap-y-5 p-12 opacity-[0.07] dark:opacity-[0.06] blur-[1.5px] text-slate-700 dark:text-slate-300 text-xs leading-relaxed">
          {bgPhrases.concat(bgPhrases).map((phrase, i) => (
            <span key={i}>{phrase}</span>
          ))}
        </div>
      </div>

      {/* Gradient fade at bottom of hero */}
      <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-[var(--background)] to-transparent pointer-events-none" aria-hidden="true" />

      {/* Content */}
      <div className="relative mx-auto max-w-3xl px-4 py-28 sm:px-6 sm:py-36 text-center">
        {/* Pill badge */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.05 }}
        >
          <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700 dark:border-blue-800 dark:bg-blue-950/40 dark:text-blue-400 mb-6">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-500 animate-pulse" />
            Built for newcomers to Canada
          </span>
        </motion.div>

        {/* Headline */}
        <motion.h1
          className="text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50 sm:text-5xl md:text-6xl leading-[1.1]"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.1 }}
        >
          Remote does not always
          <br className="hidden sm:block" />
          {' '}mean{' '}
          <span className="relative">
            <span className="relative z-10 text-slate-900 dark:text-slate-50">accessible.</span>
            <span
              className="absolute bottom-1 left-0 right-0 h-3 bg-blue-100/80 dark:bg-blue-900/40 rounded-sm -z-0"
              aria-hidden="true"
            />
          </span>
        </motion.h1>

        {/* Subheadline */}
        <motion.p
          className="mt-6 text-lg text-slate-600 dark:text-slate-400 max-w-xl mx-auto leading-relaxed"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.2 }}
        >
          Verity helps newcomers identify remote jobs that are actually
          realistic for them — before they spend time applying.
        </motion.p>

        {/* CTA */}
        <motion.div
          className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <button
            onClick={onAnalyze}
            className="group inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-medium text-white shadow-sm transition-all hover:bg-slate-700 hover:shadow-md active:scale-[0.98] dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
          >
            Analyze a Job Posting
            <ArrowDown className="h-3.5 w-3.5 transition-transform group-hover:translate-y-0.5" />
          </button>

          <span className="text-xs text-slate-400 dark:text-slate-500">
            Free · No account required
          </span>
        </motion.div>

        {/* Trust signal strip */}
        <motion.div
          className="mt-14 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-400 dark:text-slate-600"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.45 }}
        >
          {[
            'Work authorization analysis',
            'Timezone accessibility',
            'Credential barrier detection',
            'Compensation transparency',
          ].map((item) => (
            <span key={item} className="flex items-center gap-1.5">
              <span className="h-1 w-1 rounded-full bg-slate-300 dark:bg-slate-700" />
              {item}
            </span>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
