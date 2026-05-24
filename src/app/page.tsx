'use client';

import { useState, useRef, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Hero } from '@/components/Hero';
import { AnalysisInput } from '@/components/AnalysisInput';
import { LoadingState } from '@/components/LoadingState';
import { VerificationReport } from '@/components/VerificationReport';
import { Footer } from '@/components/Footer';
import type { AnalysisResult, AppState } from '@/types';

const fadeVariants = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4 } },
  exit: { opacity: 0, y: -6, transition: { duration: 0.25 } },
};

export default function HomePage() {
  const [appState, setAppState] = useState<AppState>('idle');
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);

  const inputRef = useRef<HTMLTextAreaElement>(null);
  const reportRef = useRef<HTMLDivElement>(null);

  const scrollToInput = useCallback(() => {
    requestAnimationFrame(() => {
      const el = document.getElementById('analysis-input');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      setTimeout(() => inputRef.current?.focus(), 300);
    });
  }, []);

  const handleAnalyze = useCallback(async (text: string) => {
    setAppState('loading');
    setAnalysisResult(null);
    setAnalyzeError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });

      if (!response.ok) {
        const errorData = (await response.json()) as { error?: string };
        throw new Error(errorData.error ?? 'Analysis failed. Please try again.');
      }

      const result = (await response.json()) as AnalysisResult;
      setAnalysisResult(result);
      setAppState('results');
      requestAnimationFrame(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Something went wrong. Please try again.';
      setAnalyzeError(message);
      setAppState('idle');
      setTimeout(scrollToInput, 100);
    }
  }, [scrollToInput]);

  const handleReset = useCallback(() => {
    setAppState('idle');
    setAnalysisResult(null);
    setAnalyzeError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-[var(--background)]">
      <Navbar onReset={appState !== 'idle' ? handleReset : undefined} />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          {appState === 'idle' && (
            <motion.div
              key="idle"
              variants={fadeVariants}
              initial="initial"
              animate="animate"
              exit="exit"
            >
              <Hero onAnalyze={scrollToInput} />

              <div className="mx-auto max-w-2xl px-4 sm:px-6">
                <div className="border-t border-slate-200/60 dark:border-slate-800/60" />
              </div>

              {analyzeError && (
                <div className="mx-auto max-w-2xl px-4 pt-4 sm:px-6">
                  <div className="rounded-lg bg-red-50 border border-red-100 px-4 py-3 text-xs text-red-600 dark:bg-red-950/20 dark:border-red-900/30 dark:text-red-400">
                    {analyzeError}
                  </div>
                </div>
              )}

              <AnalysisInput ref={inputRef} onAnalyze={handleAnalyze} />
            </motion.div>
          )}

          {appState === 'loading' && (
            <motion.div
              key="loading"
              variants={fadeVariants}
              initial="initial"
              animate="animate"
              exit="exit"
            >
              <LoadingState />
            </motion.div>
          )}

          {appState === 'results' && analysisResult && (
            <motion.div
              key="results"
              variants={fadeVariants}
              initial="initial"
              animate="animate"
              exit="exit"
            >
              <div className="mx-auto max-w-2xl px-4 pt-8 pb-4 sm:px-6">
                <p className="text-xs text-slate-400 dark:text-slate-600">
                  Verification complete ·{' '}
                  <span className="text-slate-500 dark:text-slate-500">
                    {new Date().toLocaleDateString('en-CA', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </span>
                </p>
              </div>

              <div ref={reportRef}>
                <VerificationReport result={analysisResult} onReset={handleReset} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <Footer />
    </div>
  );
}

