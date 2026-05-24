'use client';

import { motion } from 'framer-motion';
import type { AssessmentLevel } from '@/types';

interface RecommendationCardProps {
  recommendation: string;
  recommendationDetail: string;
  assessmentLevel: AssessmentLevel;
}

const levelConfig = {
  strong_fit: {
    bg: 'bg-green-50 dark:bg-green-950/20',
    border: 'border-green-100 dark:border-green-900/40',
    heading: 'text-green-800 dark:text-green-300',
    detail: 'text-green-700/80 dark:text-green-400/80',
    indicator: 'bg-green-500',
    label: 'Strong accessibility signals',
  },
  review: {
    bg: 'bg-slate-50 dark:bg-slate-800/20',
    border: 'border-slate-200 dark:border-slate-700/50',
    heading: 'text-slate-800 dark:text-slate-200',
    detail: 'text-slate-600 dark:text-slate-400',
    indicator: 'bg-slate-400',
    label: 'Worth reviewing',
  },
  limited: {
    bg: 'bg-amber-50/50 dark:bg-amber-950/10',
    border: 'border-amber-100 dark:border-amber-900/30',
    heading: 'text-amber-900 dark:text-amber-200',
    detail: 'text-amber-800/80 dark:text-amber-300/70',
    indicator: 'bg-amber-500',
    label: 'Several accessibility considerations',
  },
};

export function RecommendationCard({
  recommendation,
  recommendationDetail,
  assessmentLevel,
}: RecommendationCardProps) {
  const config = levelConfig[assessmentLevel];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.2 }}
      className={`rounded-xl border p-6 ${config.bg} ${config.border}`}
    >
      <div className="flex items-center gap-2 mb-3">
        <span className={`h-2 w-2 rounded-full ${config.indicator}`} />
        <span className="text-xs font-semibold tracking-wide uppercase text-slate-500 dark:text-slate-500">
          Verity Recommendation
        </span>
      </div>

      <p className={`text-base font-semibold leading-snug mb-3 ${config.heading}`}>
        {recommendation}
      </p>

      <p className={`text-sm leading-relaxed ${config.detail}`}>
        {recommendationDetail}
      </p>

      <p className="mt-4 text-[11px] text-slate-400 dark:text-slate-600 leading-relaxed border-t border-slate-200/50 dark:border-slate-700/30 pt-4">
        Verity does not make hiring decisions and is not affiliated with any
        employer. This system helps users identify potential friction points and understand
        job accessibility more clearly before applying. Always verify requirements
        directly with the hiring organization.
      </p>
    </motion.div>
  );
}
