/** Three-tier signal system: positive = accessibility strength, consideration = soft friction, barrier = hard restriction */
export type SignalStatus = 'positive' | 'consideration' | 'barrier';

/** Language modifier detected around the matched phrase */
export type ModifierType = 'hard' | 'soft' | 'absent' | 'positive' | 'none';

/** Assessment levels — deliberately non-alarmist language */
export type AssessmentLevel = 'strong_fit' | 'review' | 'limited';

export type AppState = 'idle' | 'loading' | 'results';

export interface VerificationSignal {
  id: string;
  category: string;
  title: string;
  status: SignalStatus;
  /** Short summary referencing the actual matched phrase */
  explanation: string;
  /** Contextual interpretation for a newcomer audience */
  contextNote: string;
  /** The exact phrase extracted from the posting, if any */
  matchedPhrase?: string;
  /** Language strength of the requirement */
  modifier?: ModifierType;
  /** One-sentence explanation for the explainability panel */
  whyItMatters?: string;
  /** Severity weight used in the weighted score calculation */
  weight: number;
}

export interface SignalGroup {
  positives: VerificationSignal[];
  considerations: VerificationSignal[];
  barriers: VerificationSignal[];
}

export interface ExplainabilityItem {
  matchedPhrase: string;
  signalType: SignalStatus;
  modifier: ModifierType;
  whyItMatters: string;
}

export interface AnalysisResult {
  jobTitle: string;
  company: string;
  location: string;
  remoteStatus: string;
  overallAssessment: string;
  assessmentLevel: AssessmentLevel;
  /** All signals flat — use signalGroups for grouped rendering */
  signals: VerificationSignal[];
  /** Signals grouped by status for the report UI */
  signalGroups: SignalGroup;
  recommendation: string;
  recommendationDetail: string;
  /** Rich explainability items for the panel */
  extractedSignals: ExplainabilityItem[];
  /** Weighted accessibility score — lower is more accessible */
  weightedScore: number;
}
