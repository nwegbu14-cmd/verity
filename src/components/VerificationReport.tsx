'use client';

import { motion } from 'framer-motion';
import {
  MapPin,
  Building2,
  Wifi,
  CheckCircle2,
  AlertTriangle,
  Info,
  RotateCcw,
} from 'lucide-react';
import type { AnalysisResult } from '@/types';
import { SignalCard } from './SignalCard';
import { RecommendationCard } from './RecommendationCard';
import { ExplainabilityPanel } from './ExplainabilityPanel';

interface VerificationReportProps {
  result: AnalysisResult;
  onReset: () => void;
}

const assessmentConfig = {
  strong_fit: {
    icon: CheckCircle2,
    banner: 'bg-green-50 border-green-100 dark:bg-green-950/20 dark:border-green-900/40',
    iconColor: 'text-green-600 dark:text-green-500',
    text: 'text-green-800 dark:text-green-300',
    label: 'Strong accessibility signals',
  },
  review: {
    icon: Info,
    banner: 'bg-slate-50 border-slate-200 dark:bg-slate-800/40 dark:border-slate-700/60',
    iconColor: 'text-slate-500 dark:text-slate-400',
    text: 'text-slate-700 dark:text-slate-300',
    label: 'Worth reviewing before applying',
  },
  limited: {
    icon: AlertTriangle,
    banner: 'bg-amber-50/70 border-amber-100 dark:bg-amber-950/20 dark:border-amber-900/40',
    iconColor: 'text-amber-600 dark:text-amber-500',
    text: 'text-amber-800 dark:text-amber-300',
    label: 'Several accessibility considerations',
  },
};

export function VerificationReport({ result, onReset }: VerificationReportProps) {
  const config = assessmentConfig[result.assessmentLevel];
  const AssessmentIcon = config.icon;
  const { positives, considerations, barriers } = result.signalGroups;

  return (
    <section className="mx-auto max-w-2xl px-4 pb-16 sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="space-y-4"
      >
        {/* ── Report header ─────────────────────────────────────────── */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 dark:border-slate-700/50 dark:bg-slate-900/60">
          <button
            onClick={onReset}
            className="mb-5 inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-600 dark:text-slate-600 dark:hover:text-slate-400 transition-colors"
          >
            <RotateCcw className="h-3 w-3" />
            Analyze another posting
          </button>

          <div className="space-y-1 mb-5">
            <h1 className="text-xl font-bold text-slate-900 dark:text-slate-50 leading-tight">
              {result.jobTitle}
            </h1>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1">
                <Building2 className="h-3.5 w-3.5" />
                {result.company}
              </span>
              <span className="text-slate-300 dark:text-slate-700">·</span>
              <span className="flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" />
                {result.location}
              </span>
              <span className="text-slate-300 dark:text-slate-700">·</span>
              <span className="flex items-center gap-1">
                <Wifi className="h-3.5 w-3.5" />
                {result.remoteStatus}
              </span>
            </div>
          </div>

          {/* Assessment banner */}
          <div
            className={`flex items-center gap-3 rounded-xl border px-4 py-3.5 ${config.banner}`}
          >
            <AssessmentIcon
              className={`h-5 w-5 flex-shrink-0 ${config.iconColor}`}
              strokeWidth={2}
            />
            <div className="flex flex-1 items-center justify-between flex-wrap gap-y-1 gap-x-3">
              <span className={`text-sm font-semibold ${config.text}`}>
                {result.overallAssessment}
              </span>
              <div className="flex items-center gap-3 text-xs text-slate-400 dark:text-slate-600">
                {positives.length > 0 && (
                  <span className="flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
                    {positives.length} positive
                  </span>
                )}
                {considerations.length > 0 && (
                  <span className="flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                    {considerations.length} consider
                  </span>
                )}
                {barriers.length > 0 && (
                  <span className="flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                    {barriers.length} review
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ── Positives ───────────────────────────────────────────────── */}
        {positives.length > 0 && (
          <div className="space-y-2.5">
            <h2 className="px-1 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-600">
              Accessibility Strengths
            </h2>
            {positives.map((signal, index) => (
              <SignalCard key={signal.id} signal={signal} index={index} />
            ))}
          </div>
        )}

        {/* ── Considerations ──────────────────────────────────────────── */}
        {considerations.length > 0 && (
          <div className="space-y-2.5">
            <h2 className="px-1 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-600">
              Worth Considering
            </h2>
            {considerations.map((signal, index) => (
              <SignalCard key={signal.id} signal={signal} index={index} />
            ))}
          </div>
        )}

        {/* ── Barriers ────────────────────────────────────────────────── */}
        {barriers.length > 0 && (
          <div className="space-y-2.5">
            <h2 className="px-1 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-600">
              Potential Barriers
            </h2>
            {barriers.map((signal, index) => (
              <SignalCard key={signal.id} signal={signal} index={index} />
            ))}
          </div>
        )}

        {/* ── Recommendation ──────────────────────────────────────────── */}
        <div>
          <h2 className="mb-2.5 px-1 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-600">
            Recommendation
          </h2>
          <RecommendationCard
            recommendation={result.recommendation}
            recommendationDetail={result.recommendationDetail}
            assessmentLevel={result.assessmentLevel}
          />
        </div>

        {/* ── Explainability ──────────────────────────────────────────── */}
        <ExplainabilityPanel extractedSignals={result.extractedSignals} />
      </motion.div>
    </section>
  );
}
