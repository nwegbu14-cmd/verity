'use client';

import { motion } from 'framer-motion';
import { CheckCircle2, AlertTriangle, Info } from 'lucide-react';
import type { VerificationSignal } from '@/types';

interface SignalCardProps {
  signal: VerificationSignal;
  index: number;
}

const STATUS_CONFIG = {
  positive: {
    card: 'border-slate-200/80 bg-white dark:border-slate-700/50 dark:bg-slate-900/50',
    icon: 'bg-green-50 dark:bg-green-950/40',
    badge: 'bg-green-50 text-green-700 dark:bg-green-950/60 dark:text-green-400',
    badgeLabel: 'Accessible',
    Icon: CheckCircle2,
    iconColor: 'text-green-600 dark:text-green-500',
  },
  consideration: {
    card: 'border-slate-200/60 bg-slate-50/60 dark:border-slate-700/40 dark:bg-slate-900/40',
    icon: 'bg-slate-100 dark:bg-slate-800/60',
    badge: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400',
    badgeLabel: 'Consider',
    Icon: Info,
    iconColor: 'text-slate-500 dark:text-slate-400',
  },
  barrier: {
    card: 'border-amber-100/80 bg-amber-50/40 dark:border-amber-900/30 dark:bg-amber-950/10',
    icon: 'bg-amber-50 dark:bg-amber-950/30',
    badge: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400',
    badgeLabel: 'Review',
    Icon: AlertTriangle,
    iconColor: 'text-amber-600 dark:text-amber-500',
  },
} as const;

export function SignalCard({ signal, index }: SignalCardProps) {
  const cfg = STATUS_CONFIG[signal.status];
  const { Icon } = cfg;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.07 }}
      className={`group rounded-xl border p-5 transition-shadow hover:shadow-sm ${cfg.card}`}
    >
      <div className="flex items-start gap-4">
        <div
          className={`flex-shrink-0 mt-0.5 h-8 w-8 rounded-lg flex items-center justify-center ${cfg.icon}`}
        >
          <Icon
            className={cfg.iconColor}
            style={{ height: '1.05rem', width: '1.05rem' }}
            strokeWidth={2}
          />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-1.5">
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200 leading-snug">
              {signal.title}
            </h3>
            <span
              className={`flex-shrink-0 text-[10px] font-semibold tracking-wide uppercase px-2 py-0.5 rounded-full ${cfg.badge}`}
            >
              {cfg.badgeLabel}
            </span>
          </div>

          <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 leading-snug">
            {signal.explanation}
          </p>

          <p className="text-xs text-slate-500 dark:text-slate-500 leading-relaxed">
            {signal.contextNote}
          </p>
        </div>
      </div>
    </motion.div>
  );
}
