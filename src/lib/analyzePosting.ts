import type {
  AnalysisResult,
  VerificationSignal,
  AssessmentLevel,
  SignalGroup,
  ExplainabilityItem,
  ModifierType,
  SignalStatus,
} from '@/types';

// ── Language modifier constants ──────────────────────────────────────────────

const HARD_MODIFIERS = [
  'required',
  ' must ',
  'mandatory',
  'will not be considered',
  ' only.',
  ' only,',
  'legally required',
  'need to have',
  'no exceptions',
  'citizens only',
  'pr only',
];

const SOFT_MODIFIERS = [
  'preferred',
  'nice to have',
  'an asset',
  'considered an asset',
  'a bonus',
  'a plus',
  'ideally',
  'familiarity',
  'exposure to',
  'considered a plus',
  'is a plus',
  'beneficial',
  'is desirable',
  'advantageous',
  'would be great',
];

// ── Core helpers ──────────────────────────────────────────────────────────────

/** Extract the full line containing the character at `index`. */
function getLine(text: string, index: number): string {
  const start = text.lastIndexOf('\n', index) + 1;
  const end = text.indexOf('\n', index);
  return text.slice(start, end === -1 ? text.length : end).trim();
}

/** Detect whether a line's language is hard, soft, or ambiguous. */
function detectModifier(line: string): 'hard' | 'soft' | 'none' {
  const l = line.toLowerCase();
  if (HARD_MODIFIERS.some((m) => l.includes(m))) return 'hard';
  if (SOFT_MODIFIERS.some((m) => l.includes(m))) return 'soft';
  return 'none';
}

interface MatchResult {
  phrase: string;
  line: string;
  modifier: 'hard' | 'soft' | 'none';
}

/** Find the first match across a set of patterns and return phrase + line context. */
function findFirst(text: string, patterns: RegExp[]): MatchResult | null {
  for (const p of patterns) {
    const clone = new RegExp(p.source, p.flags.replace('g', ''));
    const m = clone.exec(text);
    if (m) {
      const line = getLine(text, m.index);
      return { phrase: m[0], line, modifier: detectModifier(line) };
    }
  }
  return null;
}

/** Count how many keywords from a list appear in text (case-insensitive). */
function countKeywords(text: string, keywords: string[]): number {
  const lower = text.toLowerCase();
  return keywords.filter((k) => lower.includes(k.toLowerCase())).length;
}

/** Return all keywords from the list that appear in text. */
function matchKeywords(text: string, keywords: string[]): string[] {
  const lower = text.toLowerCase();
  return keywords.filter((k) => lower.includes(k.toLowerCase()));
}

/** Build a VerificationSignal object. */
function sig(
  id: string,
  category: string,
  title: string,
  status: SignalStatus,
  explanation: string,
  contextNote: string,
  weight: number,
  matchedPhrase?: string,
  modifier?: ModifierType,
  whyItMatters?: string,
): VerificationSignal {
  return {
    id,
    category,
    title,
    status,
    explanation,
    contextNote,
    weight,
    matchedPhrase,
    modifier,
    whyItMatters,
  };
}

// ── Main analysis function ────────────────────────────────────────────────────

export function analyzePosting(text: string): AnalysisResult {
  const lower = text.toLowerCase();
  const signals: VerificationSignal[] = [];
  const explainability: ExplainabilityItem[] = [];
  let score = 0;

  const addExplain = (
    phrase: string,
    signalType: SignalStatus,
    modifier: ModifierType,
    whyItMatters: string,
  ) => explainability.push({ matchedPhrase: phrase, signalType, modifier, whyItMatters });

  // ── Metadata extraction ─────────────────────────────────────────────────────
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  const jobTitle = lines[0] || 'Remote Position';
  const company = (lines[1] || '').split(/[—\-|]/)[0].trim() || 'Company';
  const locMatch = text.match(/Remote\s*\(([^)]+)\)/i);
  const hybridLocMatch = text.match(/Hybrid\s*\(([^)]+)\)/i);
  const location = locMatch
    ? `Remote (${locMatch[1]})`
    : hybridLocMatch
    ? hybridLocMatch[1]
    : 'Not specified';

  // ── Remote / location flags ─────────────────────────────────────────────────
  const isFullyRemote = /fully remote|100%\s*remote|remote.first|remote first/i.test(text);
  const isRemoteCanada =
    /remote (across|throughout|within|in) canada|anywhere in canada/i.test(text);
  const isHybrid = /\bhybrid\b/i.test(text);
  const isInPerson =
    /work location.{0,15}in.?person/i.test(text) ||
    /\b(fully |completely |100%\s*)?in.?person (position|role|work|only|required)\b/i.test(text) ||
    /\bon.?site (only|required|role|position|work)\b/i.test(text) ||
    /not (a |an )?(remote|work.from.home) (position|role)/i.test(text);
  const isProvinceLimited =
    /must (be (located|based|living)|live|reside) in (ontario|bc|alberta|quebec|british columbia|nova scotia|manitoba|saskatchewan)/i.test(text) ||
    /open to remote (work |candidates )?from (one of )?the (provinces|states) (that we are |we are )?(established|registered|incorporated)/i.test(text) ||
    /this position may only be performed in the following (provinces|territories)/i.test(text) ||
    /can only (hire|support|employ) (candidates|employees|workers) (from|in|within) (the following )?(provinces|territories)/i.test(text);

  // Remote-first / fully remote culture (computed early so it can override the remoteStatus badge)
  const remoteCultureMatch = findFirst(text, [
    /remote.first (team|company|culture|organization|environment)/i,
    /distributed.first/i,
    /built\s+for\s+remote/i,
    /remote (by design|by default|native)/i,
    /work\s+from\s+anywhere/i,
    /work\s+anywhere\s+(company|culture|team|environment)/i,
    /remote\s+work\s+environment/i,
    /we (support|offer|provide) (a |full )?remote\s+work/i,
    /work\s+from\s+wherever\s+(you are|they are|you.re located)/i,
    /can make the time difference work/i,
    /location.agnostic/i,
    /fully remote (team|company)/i,
    /worldwide\s*\(?remote\)?/i,
    /location.{0,10}worldwide/i,
  ]);

  let remoteStatus = 'Remote';
  if (remoteCultureMatch || (isFullyRemote && !isHybrid)) remoteStatus = 'Fully Remote';
  else if (isRemoteCanada) remoteStatus = 'Remote (Canada)';
  else if (isHybrid) remoteStatus = 'Hybrid';
  else if (isInPerson) remoteStatus = 'In Person';

  // ── Explicit no-sponsorship statements (checked before positive sponsorship) ──
  const noSponsorshipMatch = findFirst(text, [
    /do not (currently )?offer (work permit|visa) sponsorship/i,
    /not able to (support|offer|sponsor|provide) (work permit|visa|immigration)/i,
    /unable to (support|offer|sponsor|provide) (work permit|visa|immigration)/i,
    /cannot (support|offer|provide) (work permit|visa) sponsorship/i,
    /no (work permit|visa) sponsorship/i,
    /this role cannot support (work permit|visa|immigration)/i,
    /sponsorship (is )?not (available|offered|provided)/i,
    /not (currently |)sponsor(ing)? (work permits?|visas?|immigration)/i,
  ]);

  // ── Positive sponsorship signals (only checked if no explicit denial found) ─
  const sponsorMatch = noSponsorshipMatch
    ? null
    : findFirst(text, [
        /visa sponsorship (available|provided|supported|offered)/i,
        /work permit sponsorship (available|provided|supported|offered)/i,
        /immigration (support|assistance|sponsorship) (available|provided|offered)/i,
        /relocation (support|assistance|package)/i,
        /open to (international|global|overseas) (applicants|candidates)/i,
        /welcome applications from (international|immigrants|newcomers)/i,
        /newcomers (welcome|encouraged|invited)/i,
        /we (support|sponsor) (work permits?|visas?|immigration)/i,
        /we (will |do )?(support|sponsor) your (work permit|visa|immigration)/i,
      ]);

  // ── 1. Positive accessibility signals ──────────────────────────────────────

  // Remote-first / fully remote culture
  if (remoteCultureMatch || (isFullyRemote && !isHybrid)) {
    const phrase = remoteCultureMatch?.phrase ?? 'Fully remote role';
    const s = sig(
      'remote-accessibility',
      'Remote Accessibility',
      'Remote-First or Fully Remote',
      'positive',
      `Detected: "${phrase}"`,
      'The posting clearly supports remote work without an office requirement, which improves geographic accessibility for newcomers wherever they are located in Canada.',
      -0.5,
      phrase,
      'positive',
      'Remote-first or fully remote roles eliminate one of the most common structural barriers: geographic proximity to the employer.',
    );
    signals.push(s);
    score -= 0.5;
    addExplain(phrase, 'positive', 'positive', s.contextNote);
  } else if (isInPerson && !isHybrid) {
    const inPersonMatch = findFirst(text, [
      /work location.{0,15}in.?person/i,
      /(fully |completely |100%\s*)?in.?person (position|role|work|only|required)/i,
      /on.?site (only|required|role|position|work)/i,
    ]);
    const s = sig(
      'remote-accessibility',
      'Remote Accessibility',
      'In-Person Role — Not Remote',
      'barrier',
      inPersonMatch ? `The posting states: "${inPersonMatch.phrase}"` : 'This role requires in-person attendance.',
      'This role requires physical presence at the employer\'s location. It is not a remote position, which may create geographic and logistical barriers for newcomers not already settled near the workplace.',
      3.0,
      inPersonMatch?.phrase,
      'hard',
      'In-person roles require commuting to a fixed location. For newcomers exploring remote work as a pathway into the Canadian market, this is a fundamental access constraint.',
    );
    signals.push(s);
    score += 3.0;
    const inPersonPhrase = inPersonMatch?.phrase ?? 'Work Location: In person';
    addExplain(inPersonPhrase, 'barrier', 'hard', s.contextNote);
  } else if (isHybrid) {
    const m = findFirst(text, [/hybrid/i]);
    const s = sig(
      'remote-accessibility',
      'Remote Accessibility',
      'Hybrid Model Detected',
      'consideration',
      m ? `The posting describes a hybrid arrangement: "${m.line}"` : 'Hybrid work model detected.',
      'Hybrid roles require periodic in-office presence. This may add geographic or logistical friction for newcomers who are not yet settled near the employer\'s office city.',
      1.5,
      m?.phrase,
      'soft',
      'Hybrid requirements can limit accessibility for newcomers not already located near the employer\'s office, even if the role is otherwise described as flexible.',
    );
    signals.push(s);
    score += 1.5;
    if (m) addExplain(m.phrase, 'consideration', 'soft', s.contextNote);
  } else if (isProvinceLimited) {
    const m = findFirst(text, [
      /must (be (located|based|living)|live|reside) in (ontario|bc|alberta|quebec|british columbia)/i,
      /open to remote (work |candidates )?from (one of )?the (provinces|states) (that we are |we are )?(established|registered|incorporated)/i,
      /this position may only be performed in the following (provinces|territories)/i,
    ]);
    const s = sig(
      'remote-accessibility',
      'Remote Accessibility',
      'Province-Specific Location Requirement',
      'consideration',
      m ? `The posting requires a specific province of residence: "${m.phrase}"` : 'Province-restricted remote role detected.',
      'While the role appears remote, candidates may need to be resident in a specific Canadian province. This limits accessibility for newcomers settling elsewhere in Canada.',
      1.0,
      m?.phrase,
      'hard',
      'Province-specific requirements confine the opportunity to newcomers already located or planning to settle in that region.',
    );
    signals.push(s);
    score += 1.0;
    if (m) addExplain(m.phrase, 'consideration', 'hard', s.contextNote);
  } else if (!isFullyRemote && !isRemoteCanada) {
    const s = sig(
      'remote-accessibility',
      'Remote Accessibility',
      'Remote Arrangement Not Clearly Stated',
      'consideration',
      'The posting does not clearly confirm whether the role is fully remote, hybrid, or location-dependent.',
      'Ambiguous remote policies can lead to unexpected friction. Clarifying this with the recruiter before investing significant time in an application is worth doing.',
      0.5,
      undefined,
      'absent',
      'When remote policy is unstated, newcomers may not learn about a location constraint until late in the hiring process.',
    );
    signals.push(s);
    score += 0.5;
    addExplain('Remote policy not specified', 'consideration', 'absent', s.contextNote);
  }

  // Async / flexible schedule
  const asyncMatch = findFirst(text, [
    /async.first/i,
    /asynchronous.first/i,
    /async (work|culture|team)/i,
    /flexible (schedule|working hours|hours)/i,
    /flexible work environment/i,
    /no core hours/i,
    /own your (schedule|time)/i,
    /work when (you|it) works/i,
  ]);
  if (asyncMatch) {
    const s = sig(
      'async-culture',
      'Work Culture',
      'Async or Flexible Schedule',
      'positive',
      `Detected: "${asyncMatch.phrase}"`,
      'Async-friendly or flexible scheduling reduces timezone-based friction and can benefit newcomers managing caregiving, irregular schedules, or settling-in obligations.',
      -0.5,
      asyncMatch.phrase,
      'positive',
      'Async-first cultures reduce one of the most common daily friction points for internationally-based newcomers.',
    );
    signals.push(s);
    score -= 0.5;
    addExplain(asyncMatch.phrase, 'positive', 'positive', s.contextNote);
  }

  // Globally distributed / international team
  const globalMatch = findFirst(text, [
    /globally distributed/i,
    /international team/i,
    /team across \d+ countries/i,
    /team spans (multiple|several|many) (countries|time zones|timezones)/i,
    /multicultural team/i,
    /team of \d+ (across|in) \d+ countries/i,
    /team from \d+\+? countries/i,
    /employees? (in|across) \d+\+? countries/i,
    /people from \d+\+? countries/i,
    /offices? in \d+\+? countries/i,
    /presence in \d+\+? countries/i,
  ]);
  if (globalMatch) {
    const s = sig(
      'global-team',
      'Team Environment',
      'Globally Distributed Team',
      'positive',
      `Detected: "${globalMatch.phrase}"`,
      'Globally distributed teams are typically more practiced at remote collaboration across time zones and cultural contexts, which tends to benefit newcomers.',
      -0.4,
      globalMatch.phrase,
      'positive',
      'International or distributed teams often have more inclusive onboarding practices and less reliance on implicit in-person cultural norms.',
    );
    signals.push(s);
    score -= 0.4;
    addExplain(globalMatch.phrase, 'positive', 'positive', s.contextNote);
  }

  // Portfolio / skills-based hiring
  const portfolioMatch = findFirst(text, [
    /portfolio.first/i,
    /portfolio (accepted|required|based|over degree)/i,
    /skills? over degree/i,
    /equivalent experience (accepted|welcomed|also considered)/i,
    /degree not required/i,
    /no (formal |university )?degree required/i,
    /we value (skills|experience) over (credentials|formal|degree)/i,
    /experience (over|instead of) (formal )?education/i,
    /show (us|your) (work|portfolio|what you.ve built)/i,
    /we care more about what you.ve built/i,
    /github (profile|portfolio)/i,
    /we care (about|more about) (your )?(work|portfolio|skills) (than|over|not)/i,
  ]);
  if (portfolioMatch) {
    const s = sig(
      'portfolio-first',
      'Hiring Approach',
      'Portfolio or Skills-Based Hiring',
      'positive',
      `Detected: "${portfolioMatch.phrase}"`,
      'This role appears open to demonstrating ability through work samples rather than credential gatekeeping — a meaningful signal for internationally trained candidates whose formal credentials may not map directly to Canadian equivalents.',
      -0.5,
      portfolioMatch.phrase,
      'positive',
      'Portfolio or skills-first hiring reduces the weight placed on formal credentials, which benefits newcomers whose qualifications may not yet be formally recognized in Canada.',
    );
    signals.push(s);
    score -= 0.5;
    addExplain(portfolioMatch.phrase, 'positive', 'positive', s.contextNote);
  }

  // No-leetcode / fair technical interview process
  const noLeetcodeMatch = findFirst(text, [
    /no\s+leetcode/i,
    /there are no (leetcode|whiteboard|whiteboarding)/i,
    /no (whiteboard(ing)?|take.?home) (interview|exercise|test|challenge)/i,
    /without.{0,20}leetcode/i,
    /we don.t do (leetcode|whiteboard)/i,
  ]);
  if (noLeetcodeMatch) {
    const s = sig(
      'interview-process',
      'Hiring Approach',
      'No Leetcode-Style Interviews',
      'positive',
      `Detected: "${noLeetcodeMatch.phrase}"`,
      'The employer explicitly avoids competitive-programming-style technical screens. This reduces one known barrier for candidates who have not specifically prepared for such formats.',
      -0.2,
      noLeetcodeMatch.phrase,
      'positive',
      'Leetcode-style interviews can disadvantage internationally trained professionals who may not have recent competitive-programming practice, despite strong practical skills.',
    );
    signals.push(s);
    score -= 0.2;
    addExplain(noLeetcodeMatch.phrase, 'positive', 'positive', s.contextNote);
  }

  // Visa / immigration support
  if (sponsorMatch) {
    const s = sig(
      'visa-support',
      'Work Authorization',
      'Immigration or Work Permit Support',
      'positive',
      `Detected: "${sponsorMatch.phrase}"`,
      'This organization appears to actively support applicants who may need immigration or work permit assistance. This is one of the strongest newcomer-accessibility signals a posting can contain.',
      -2.0,
      sponsorMatch.phrase,
      'positive',
      'Explicit work permit sponsorship or newcomer-welcome language is among the strongest accessibility indicators in a job posting.',
    );
    signals.push(s);
    score -= 2.0;
    addExplain(sponsorMatch.phrase, 'positive', 'positive', s.contextNote);
  }

  // AI-native / modern workflow
  const aiMatch = findFirst(text, [
    /ai.native/i,
    /ai.assisted (workflow|development|tools)/i,
    /prompt engineering/i,
    /design.to.code/i,
    /\bcursor\b/i,
    /\bv0\b/i,
    /ai tools (expected|encouraged|used|welcome)/i,
    /ship with ai/i,
    /llm.{0,20}workflow/i,
  ]);
  if (aiMatch) {
    const s = sig(
      'ai-native',
      'Work Environment',
      'AI-Assisted Workflow',
      'positive',
      `Detected: "${aiMatch.phrase}"`,
      'This role values AI-assisted workflows, which can benefit applicants who demonstrate modern practical building habits — often an area where internationally trained candidates can differentiate.',
      -0.3,
      aiMatch.phrase,
      'positive',
      'AI-native environments often value demonstrated tool fluency over formal credentials, reducing some traditional barriers.',
    );
    signals.push(s);
    score -= 0.3;
    addExplain(aiMatch.phrase, 'positive', 'positive', s.contextNote);
  }

  // Mentorship / structured growth
  const mentorMatch = findFirst(text, [
    /mentorship (program|provided|available|offered)/i,
    /training (provided|included|offered|program)/i,
    /we (invest in|support) your (growth|development|learning)/i,
    /onboarding (program|buddy|support)/i,
    /learning budget/i,
    /professional development (budget|support|allowance)/i,
  ]);
  if (mentorMatch) {
    const s = sig(
      'growth-support',
      'Career Support',
      'Learning & Development Support',
      'positive',
      `Detected: "${mentorMatch.phrase}"`,
      'Organizations that invest in structured onboarding, mentorship, or learning budgets tend to be more accessible to candidates who need time to ramp up in a new professional or cultural environment.',
      -0.2,
      mentorMatch.phrase,
      'positive',
      'Strong onboarding and mentorship programs reduce the informal cultural knowledge gaps that newcomers often face when joining a new Canadian workplace.',
    );
    signals.push(s);
    score -= 0.2;
    addExplain(mentorMatch.phrase, 'positive', 'positive', s.contextNote);
  }

  // Inclusive employer language
  const inclusiveMatch = findFirst(text, [
    /we (are )?an (equal opportunity|inclusive) employer/i,
    /we encourage applications from (all|diverse|underrepresented)/i,
    /commitment to (diversity|inclusion|belonging|equity)/i,
    /\bbipoc\b/i,
    /underrepresented (groups|communities|backgrounds)/i,
    /immigrant.founded/i,
    /diverse (team|backgrounds|perspectives) (are )?welcome/i,
  ]);
  if (inclusiveMatch) {
    const s = sig(
      'inclusive-employer',
      'Employer Culture',
      'Inclusive Employer Signal',
      'positive',
      `Detected: "${inclusiveMatch.phrase}"`,
      'The posting includes explicit equity or inclusion language. While language alone is not a guarantee of practice, it can indicate broader openness to diverse candidate backgrounds.',
      -0.3,
      inclusiveMatch.phrase,
      'positive',
      'Inclusive employer language signals broader openness to non-traditional career paths and backgrounds, which is relevant for internationally trained newcomers.',
    );
    signals.push(s);
    score -= 0.3;
    addExplain(inclusiveMatch.phrase, 'positive', 'positive', s.contextNote);
  }

  // Quarterly meetups — gentle note only (not a barrier)
  const meetupMatch = findFirst(text, [
    /quarterly (meetup|offsite|all.hands|retreat|gathering)/i,
    /annual (offsite|retreat|company.wide)/i,
    /team (meetup|gathering|offsite) (once|twice|a few times)/i,
  ]);
  if (meetupMatch && !isHybrid) {
    const s = sig(
      'quarterly-meetups',
      'In-Person Expectations',
      'Occasional In-Person Gatherings',
      'consideration',
      `The posting mentions: "${meetupMatch.phrase}"`,
      'Periodic team gatherings can require travel and planning. For newcomers still getting settled, this is a minor logistical consideration rather than a meaningful barrier.',
      0.25,
      meetupMatch.phrase,
      'soft',
      'Occasional travel requirements are typically manageable but worth factoring into planning, particularly for newcomers managing settlement obligations.',
    );
    signals.push(s);
    score += 0.25;
    addExplain(meetupMatch.phrase, 'consideration', 'soft', s.contextNote);
  }

  // ── 2. Work Authorization ───────────────────────────────────────────────────

  // Hard restriction: citizenship / PR only
  const hardAuthMatch = findFirst(text, [
    /canadian citizen(s)? (or (permanent resident|pr) )?only/i,
    /canadian citizen(s)? or permanent resident(s)? (required|only|must)/i,
    /must be (a )?canadian citizen/i,
    /permanent resident(s)? only/i,
    /citizenship required/i,
    /security clearance.{0,40}citizen/i,
  ]);

  // Standard Canadian boilerplate (typically covers open work permits)
  const standardAuthMatch = !hardAuthMatch
    ? findFirst(text, [
        /eligible to work in canada/i,
        /legally authorized to work in canada/i,
        /must be authorized to work/i,
        /right to work in canada/i,
        /authorized to work (in canada|without sponsorship)/i,
      ])
    : null;

  if (hardAuthMatch) {
    const s = sig(
      'work-authorization',
      'Work Authorization',
      'Citizenship or PR Restriction',
      'barrier',
      `The posting contains restrictive language: "${hardAuthMatch.phrase}"`,
      'This appears to be a hard restriction rather than standard boilerplate. Newcomers on temporary work permits (including PGWPs) may not qualify without explicit confirmation from the employer.',
      3.0,
      hardAuthMatch.phrase,
      'hard',
      'Citizenship-only or PR-only requirements create legal barriers for newcomers on temporary permits. This is one of the clearest hard barriers in a job posting.',
    );
    signals.push(s);
    score += 3.0;
    addExplain(hardAuthMatch.phrase, 'barrier', 'hard', s.contextNote);
  } else if (standardAuthMatch) {
    const s = sig(
      'work-authorization',
      'Work Authorization',
      'Standard Work Authorization Language',
      'consideration',
      `The posting says: "${standardAuthMatch.phrase}"`,
      'This is standard Canadian hiring language that typically covers open work permit holders including PGWP, spousal open permit, and IEC participants. It is not the same as a citizenship or PR-only requirement, but confirming your specific permit type with the employer before applying is advisable.',
      1.5,
      standardAuthMatch.phrase,
      'soft',
      '"Eligible to work in Canada" is common boilerplate present in the majority of Canadian job postings. It should not be read as a citizenship-only restriction — most open work permit holders qualify.',
    );
    signals.push(s);
    score += 1.5;
    addExplain(standardAuthMatch.phrase, 'consideration', 'soft', s.contextNote);
  } else if (!sponsorMatch) {
    // No auth language AND no sponsorship — soft absence signal
    const s = sig(
      'work-authorization',
      'Work Authorization',
      'Work Authorization Expectations Unstated',
      'consideration',
      'No work authorization or sponsorship language was found in this posting.',
      'This does not indicate a restriction, but it also means expectations are not stated upfront. Confirming work authorization requirements with the recruiter before investing significant time is recommended.',
      1.0,
      undefined,
      'absent',
      'The absence of explicit sponsorship or authorization language is common and does not signal a restriction — but it means you may need to ask directly.',
    );
    signals.push(s);
    score += 1.0;
    addExplain('No authorization language found', 'consideration', 'absent', s.contextNote);
  }

  // Explicit no-sponsorship statement — separate from work-auth block
  if (noSponsorshipMatch && !hardAuthMatch) {
    const s = sig(
      'no-sponsorship',
      'Work Authorization',
      'Sponsorship Not Available',
      'consideration',
      `The posting states: "${noSponsorshipMatch.phrase}"`,
      'This employer has explicitly stated they do not offer work permit or visa sponsorship. If you are on a work permit that does not require employer sponsorship (such as a PGWP or spousal open permit), this does not affect your eligibility — but it is worth confirming with the recruiter.',
      1.0,
      noSponsorshipMatch.phrase,
      'hard',
      'Explicit statements against sponsorship only affect candidates who require an employer-supported work permit. Open permit holders are generally unaffected.',
    );
    signals.push(s);
    score += 1.0;
    addExplain(noSponsorshipMatch.phrase, 'consideration', 'hard', s.contextNote);
  }

  // ── 3. Canadian Experience ──────────────────────────────────────────────────

  const canExpPatterns = [
    /canadian (market|experience|workplace|industry|client|consumer|audience) (experience|knowledge|background|dynamics|familiarity)/i,
    /canadian (market|experience|client|consumer) (required|mandatory|must|preferred|an asset)/i,
    /canadian (regulatory|legal|financial|healthcare|medical|insurance|government|accounting|tax|banking) experience/i,
    /experience (in|with) (the )?canadian (market|industry|sector|workplace|regulatory|legal|financial)/i,
    /familiarity with (the )?canadian (market|enterprise|industry|business|software|regulatory|legal) (market|environment|landscape|framework|system)/i,
    /canadian (market|industry|landscape|regulatory|legal) (familiarity|knowledge|understanding|experience)/i,
    /local (market|industry) (knowledge|experience|background|familiarity)/i,
  ];

  const canExpMatch = findFirst(text, canExpPatterns);
  if (canExpMatch) {
    const mod = canExpMatch.modifier;
    if (mod === 'hard') {
      const s = sig(
        'canadian-experience',
        'Canadian Experience',
        'Canadian Experience — Hard Requirement',
        'barrier',
        `The posting requires: "${canExpMatch.phrase}"`,
        'Canadian-specific experience is listed as a requirement. This is one of the most common structural barriers for newcomers, particularly those who have not yet worked within the Canadian market context.',
        2.0,
        canExpMatch.phrase,
        'hard',
        '"Canadian experience" as a hard requirement creates a compounding barrier — you need local experience to get the role, but the role is how you build that experience.',
      );
      signals.push(s);
      score += 2.0;
      addExplain(canExpMatch.phrase, 'barrier', 'hard', s.contextNote);
    } else {
      const isSoft = mod === 'soft';
      const s = sig(
        'canadian-experience',
        'Canadian Experience',
        isSoft ? 'Canadian Context Familiarity — Preferred' : 'Canadian Context Familiarity — Unclear Strength',
        'consideration',
        `The posting mentions: "${canExpMatch.phrase}" — ${isSoft ? 'this appears to be a preference rather than a requirement' : 'the requirement level is ambiguous'}.`,
        isSoft
          ? 'Local market familiarity appears to be listed as a preference rather than a gate. Demonstrating awareness of the Canadian market through research and tailored examples in your application may offset this preference effectively.'
          : 'The posting references Canadian market or client context. The strength of this requirement is not entirely clear from the language used. It may be worth asking the recruiter directly.',
        isSoft ? 0.75 : 1.0,
        canExpMatch.phrase,
        isSoft ? 'soft' : 'none',
        'The same "Canadian experience" phrase can range from a hard gate to a gentle preference depending on the surrounding language — "preferred" and "required" carry very different implications.',
      );
      signals.push(s);
      score += isSoft ? 0.75 : 1.0;
      addExplain(canExpMatch.phrase, 'consideration', isSoft ? 'soft' : 'none', s.contextNote);
    }
  }

  // ── 4. Timezone / Scheduling ────────────────────────────────────────────────

  const tzMatch = findFirst(text, [
    /\bEST\b/,
    /\bPST\b/,
    /\bMST\b/,
    /\bCST\b/,
    /eastern (time|standard time|business hours)/i,
    /pacific (time|standard time|business hours)/i,
    /ontario business hours/i,
    /core (hours|working hours|team hours).{0,60}(eastern|pacific|est|pst|mst)/i,
    /\d+\s*(am|pm).{0,15}(to|–|-)\s*\d+\s*(am|pm).{0,20}(eastern|pacific|mountain|central)/i,
    /availability.{0,30}(EST|PST|eastern|pacific)/i,
  ]);

  const hasCoreHours = !tzMatch && /core (hours|working hours|overlap hours)/i.test(text);

  if (tzMatch) {
    const isEastern = /EST|eastern/i.test(tzMatch.phrase);
    const tzLabel = isEastern ? 'EST' : /PST|pacific/i.test(tzMatch.phrase) ? 'PST' : 'specific timezone';
    const s = sig(
      'timezone',
      'Scheduling Expectations',
      'Timezone or Hours Overlap',
      'consideration',
      `The posting specifies: "${tzMatch.phrase}"`,
      `This role expects availability during ${tzLabel} hours. For newcomers already settled in Canada, this is typically manageable. For those with caregiving responsibilities or irregular schedules, it is worth factoring in.`,
      0.5,
      tzMatch.phrase,
      'soft',
      'Timezone requirements are a practical consideration for scheduling, but rarely a hard blocker for newcomers who are already resident in Canada.',
    );
    signals.push(s);
    score += 0.5;
    addExplain(tzMatch.phrase, 'consideration', 'soft', s.contextNote);
  } else if (hasCoreHours) {
    const chMatch = findFirst(text, [/core (hours|working hours|overlap hours)/i]);
    const s = sig(
      'timezone',
      'Scheduling Expectations',
      'Core Hours Overlap Expected',
      'consideration',
      chMatch ? `The posting references: "${chMatch.phrase}"` : 'Core hours overlap is expected.',
      'Some scheduling alignment with the team is expected, though specific hours are not stated. The practical impact will depend on your timezone and personal schedule.',
      0.4,
      chMatch?.phrase,
      'soft',
      'Core hours requirements can create friction for newcomers managing caregiving or operating in significantly different time zones.',
    );
    signals.push(s);
    score += 0.4;
    if (chMatch) addExplain(chMatch.phrase, 'consideration', 'soft', s.contextNote);
  }

  // ── 5. Credential Recognition ───────────────────────────────────────────────

  const credMatch = findFirst(text, [
    /\b(P\.?Eng|PMP|CPA|CFA|MBA|JD|MD|CHRP|RN|RPh|RAC)\b/,
    /licensed (professional|engineer|accountant|nurse|pharmacist)/i,
    /professional (certification|designation|license).{0,30}(required|mandatory|must)/i,
    /designation (required|mandatory|needed)/i,
    /accredited by/i,
    /credential (evaluation|assessment) (required|needed|expected)/i,
    /regulated (profession|designation)/i,
  ]);

  if (credMatch) {
    const mod = credMatch.modifier;
    const isHardCred =
      mod === 'hard' ||
      /\b(P\.?Eng|CPA|CFA|JD|MD|RN|RPh|RAC)\b/.test(credMatch.phrase);
    const s = sig(
      'credentials',
      'Credential Recognition',
      isHardCred ? 'Regulated Professional Credential Required' : 'Professional Designation Mentioned',
      isHardCred ? 'barrier' : 'consideration',
      `The posting references: "${credMatch.phrase}"`,
      isHardCred
        ? 'This role requires a regulated professional designation. If your credential was earned outside Canada, a formal equivalency assessment will likely be required before this role is accessible.'
        : 'A professional designation is mentioned. If this is a preference rather than a legal requirement, equivalent international experience may be applicable — but verify directly with the employer.',
      isHardCred ? 2.0 : 0.75,
      credMatch.phrase,
      isHardCred ? 'hard' : 'soft',
      'Regulated credentials (P.Eng, CPA, MD, etc.) require formal Canadian equivalency assessment through provincial bodies or WES. This process can take months and may affect practical accessibility.',
    );
    signals.push(s);
    score += isHardCred ? 2.0 : 0.75;
    addExplain(credMatch.phrase, isHardCred ? 'barrier' : 'consideration', isHardCred ? 'hard' : 'soft', s.contextNote);
  }

  // Degree requirements
  const degreeHardMatch = findFirst(text, [
    /bachelor'?s? degree.{0,20}(required|mandatory|must)/i,
    /\b(bachelor|university) degree required\b/i,
    /4.year (degree|university).{0,20}(required|mandatory)/i,
    /degree.{0,40}(required|mandatory)/i,
  ]);
  const degreeSoftMatch =
    !degreeHardMatch &&
    findFirst(text, [
      /bachelor'?s? degree (preferred|considered an asset|or equivalent)/i,
      /bachelor'?s? degree.{1,80}or equivalent/i,
      /degree preferred/i,
      /equivalent experience (accepted|welcomed|also considered)/i,
      /or equivalent (experience|work experience)/i,
      /or equivalent.{0,40}(field|qualifications?|background|training)/i,
    ]);

  if (degreeHardMatch) {
    const s = sig(
      'degree',
      'Education Requirements',
      'University Degree Required',
      'consideration',
      `The posting states: "${degreeHardMatch.phrase}"`,
      'A formal degree is listed as a requirement. For newcomers whose credentials were earned internationally, a Canadian equivalency evaluation (e.g., via WES) may be needed to demonstrate equivalency.',
      1.0,
      degreeHardMatch.phrase,
      'hard',
      'International degrees are recognized in Canada, but some employers require formal equivalency evaluation. This is generally achievable but takes time.',
    );
    signals.push(s);
    score += 1.0;
    addExplain(degreeHardMatch.phrase, 'consideration', 'hard', s.contextNote);
  } else if (degreeSoftMatch) {
    const s = sig(
      'degree',
      'Education Requirements',
      'Equivalent Experience Accepted',
      'positive',
      `The posting says: "${degreeSoftMatch.phrase}"`,
      'The employer appears open to equivalent experience in lieu of a formal degree — an accessibility-positive signal for candidates with strong practical backgrounds.',
      -0.3,
      degreeSoftMatch.phrase,
      'positive',
      'Accepting equivalent experience signals openness to non-traditional educational paths, benefiting many internationally trained candidates.',
    );
    signals.push(s);
    score -= 0.3;
    addExplain(degreeSoftMatch.phrase, 'positive', 'positive', s.contextNote);
  }

  // ── 6. Compensation Transparency ────────────────────────────────────────────

  const salaryPatterns = [
    // Decimal-cents dollar amounts (e.g. $50,000.00-$60,000.00 per year)
    /\$[\d,]+\.\d{1,2}\s*(?:[-–]\s*\$[\d,]+\.\d{1,2})?\s*(?:per|\/)?\s*(?:year|yr|annum|hour|hr)/i,
    // Pay label (e.g. Pay: $50,000.00)
    /\bpay.{0,20}\$[\d,]+/i,
    // CA$ prefix (e.g. CA$163,900 - CA$245,900)
    /CA\$[\d,.]+(?:\.\d+)?(?:\s*[-–]\s*CA\$[\d,.]+(?:\.\d+)?)?/i,
    // K notation with CAD suffix (e.g. 173K CAD/yr, 50K CAD/yr)
    /[\d.]+[Kk]\s*CAD(?:\/yr|\/year)?(?:\s*[-–]\s*[\d.]+[Kk]\s*CAD)?/i,
    // Range with CAD suffix (e.g. $55,000 – $80,000 CAD)
    /\$[\d,]+\s*[-–]\s*[\d,]+\s*CAD/i,
    // Plain number range with "to" separator and CAD/USD unit (e.g. 110000 to 135000 CAD / yr)
    /\d{5,}(?:,\d{3})*\s+to\s+\d{5,}(?:,\d{3})*\s*(?:CAD|USD)?\s*(?:\/\s*(?:yr|year|annum|hour|hr))?/i,
    // K-notation with $ (e.g. $172K/yr - $440K/yr, $50K-$80K)
    /\$[\d.]+[Kk]\s*(?:\/yr|\/year|\/annum)?(?:\s*[-–]\s*\$[\d.]+[Kk])?/,
    // Hourly with decimal (e.g. $19.50/hr)
    /\$[\d]+\.[\d]+\s*(?:\/\s*(?:hr|hour)|per hour)/i,
    // Standard with unit
    /\$[\d,]+\s*(?:[-–]\s*\$[\d,]+)?\s*(?:per|\/)\s*(?:year|yr|annum|hour|hr)/i,
    // Standard range (e.g. $45,000 - $54,000)
    /\$[\d,]+\s*[-–]\s*\$[\d,]+/,
    // Base pay / starting salary labels
    /base pay.{0,20}\$[\d,]+/i,
    /starting salary.{0,30}[\d][\d\s,.]+\$/i,
    // Generic salary/compensation keywords
    /salary.{0,20}\$[\d,]+/i,
    /compensation.{0,20}\$[\d,]+/i,
  ];
  let salaryText: string | null = null;
  for (const p of salaryPatterns) {
    const m = p.exec(text);
    if (m) { salaryText = m[0]; break; }
  }

  if (salaryText) {
    const stdNums = salaryText.match(/[\d,]+/g)?.map((n) => parseInt(n.replace(/,/g, ''), 10)) ?? [];
    const kNums = salaryText.match(/[\d.]+[Kk]/g)?.map((n) => Math.round(parseFloat(n) * 1000)) ?? [];
    const nums = [...stdNums, ...kNums];
    const hasFairSalary = nums.length > 0 && Math.max(...nums) >= 45000;
    const s = sig(
      'compensation',
      'Compensation',
      hasFairSalary ? 'Salary Disclosed and Competitive' : 'Salary Disclosed — Worth Benchmarking',
      hasFairSalary ? 'positive' : 'consideration',
      `Disclosed compensation: ${salaryText}`,
      hasFairSalary
        ? 'The posting discloses a salary range, which helps candidates make informed decisions without negotiating from an uninformed position. Salary transparency is generally a positive employer signal.'
        : `The disclosed range (${salaryText}) may be below Canadian market average for this type of role. Researching comparable positions before applying is recommended.`,
      hasFairSalary ? -0.3 : 0.5,
      salaryText,
      hasFairSalary ? 'positive' : 'soft',
      'Salary transparency is one of the most concrete indicators of employer equity and benefits all candidates — particularly newcomers who may be less familiar with Canadian market rates.',
    );
    signals.push(s);
    score += hasFairSalary ? -0.3 : 0.5;
    addExplain(salaryText, hasFairSalary ? 'positive' : 'consideration', hasFairSalary ? 'positive' : 'soft', s.contextNote);
  } else {
    const s = sig(
      'compensation',
      'Compensation',
      'No Salary Range Disclosed',
      'consideration',
      'No compensation range was found in this posting.',
      'Lack of salary transparency can disadvantage candidates unfamiliar with Canadian market rates — particularly newcomers assessing whether an opportunity is financially viable before applying.',
      0.5,
      undefined,
      'absent',
      'Without a salary range, newcomers may accept offers below market rate. Transparent compensation is a proxy for equitable employer practices.',
    );
    signals.push(s);
    score += 0.5;
    addExplain('No salary range found', 'consideration', 'absent', s.contextNote);
  }

  // ── 7. Bilingual Requirements ────────────────────────────────────────────────

  const bilingualHardMatch = findFirst(text, [
    /french (required|mandatory|must|only)/i,
    /bilingual (required|mandatory|must have)/i,
    /fluent in (french and english|both french and english)/i,
    /bilingual in english and french/i,
  ]);
  const bilingualSoftMatch =
    !bilingualHardMatch &&
    findFirst(text, [
      /bilingual (preferred|an asset|nice to have|a plus)/i,
      /french (preferred|an asset|nice to have|a plus|considered)/i,
      /knowledge of french (is )?preferred/i,
    ]);

  if (bilingualHardMatch) {
    const s = sig(
      'language',
      'Language Requirements',
      'Bilingual Proficiency Required',
      'barrier',
      `The posting requires: "${bilingualHardMatch.phrase}"`,
      'French-English bilingualism is listed as a requirement. For newcomers without French fluency, this is a meaningful barrier unless your professional background includes strong French-language experience.',
      2.0,
      bilingualHardMatch.phrase,
      'hard',
      'Required bilingualism effectively excludes candidates without French proficiency from roles that may otherwise be well-matched to internationally trained workers.',
    );
    signals.push(s);
    score += 2.0;
    addExplain(bilingualHardMatch.phrase, 'barrier', 'hard', s.contextNote);
  } else if (bilingualSoftMatch) {
    const s = sig(
      'language',
      'Language Requirements',
      'French Proficiency Preferred',
      'consideration',
      `The posting mentions: "${bilingualSoftMatch.phrase}"`,
      'French proficiency is listed as a preference rather than a requirement. Non-Francophone newcomers may still be competitive depending on the role\'s actual day-to-day language demands.',
      0.5,
      bilingualSoftMatch.phrase,
      'soft',
      'Preferred French proficiency is common in Canadian postings but is rarely a strict gate unless the role involves direct francophone client contact.',
    );
    signals.push(s);
    score += 0.5;
    addExplain(bilingualSoftMatch.phrase, 'consideration', 'soft', s.contextNote);
  }

  // ── 8. Contextual Combination Signals ───────────────────────────────────────

  // Communication-intensive detection
  const commKeywords = [
    'stakeholder management',
    'client-facing',
    'workshops',
    'presentations',
    'executive communication',
    'cross-functional leadership',
    'stakeholder',
    'c-suite',
    'board level',
    'executive stakeholder',
    'customer workshops',
  ];
  const foundComm = matchKeywords(text, commKeywords);
  if (foundComm.length >= 2) {
    const s = sig(
      'communication-intensive',
      'Role Environment',
      'Communication-Intensive Environment',
      'consideration',
      `This role appears communication-intensive, referencing: ${foundComm.slice(0, 3).map((k) => `"${k}"`).join(', ')}`,
      'Roles requiring frequent stakeholder management, presentations, or executive communication may have implicit expectations around North American professional communication norms. This is a soft environmental signal — not a hard barrier — but it is worth reflecting on in your application.',
      0.75,
      foundComm[0],
      'soft',
      'Communication-intensive roles can involve implicit expectations around meeting culture, presentation styles, and stakeholder dynamics that vary across professional contexts.',
    );
    signals.push(s);
    score += 0.75;
    addExplain(foundComm.slice(0, 2).join(', '), 'consideration', 'soft', s.contextNote);
  }

  // Enterprise / mature product environment
  const enterpriseKeywords = [
    'enterprise saas',
    'enterprise software',
    'governance',
    'design system',
    'product strategy',
    'product ownership',
    'product roadmap',
    'scalable systems',
    'strategic planning',
    'okrs',
    'north star metric',
    'product-led',
  ];
  const foundEnt = matchKeywords(text, enterpriseKeywords);
  if (foundEnt.length >= 2) {
    const s = sig(
      'enterprise-environment',
      'Role Environment',
      'Structured Enterprise or Product Environment',
      'consideration',
      `This role involves mature product or enterprise workflows, referencing: ${foundEnt.slice(0, 3).map((k) => `"${k}"`).join(', ')}`,
      'Enterprise roles often involve cross-functional collaboration, documentation standards, and governance workflows. Applicants with equivalent experience in international enterprise environments should be well-positioned — the key is demonstrating structured examples.',
      0.5,
      foundEnt[0],
      'soft',
      'Enterprise environments require structured collaboration and governance. Showcasing concrete examples of product ownership and structured systems thinking is especially important.',
    );
    signals.push(s);
    score += 0.5;
    addExplain(foundEnt.slice(0, 2).join(', '), 'consideration', 'soft', s.contextNote);
  }

  // ── 9. Assessment Level ────────────────────────────────────────────────────

  const clampedScore = Math.max(0, score);

  let assessmentLevel: AssessmentLevel;
  let overallAssessment: string;

  if (clampedScore < 1.5) {
    assessmentLevel = 'strong_fit';
    overallAssessment = 'Strong accessibility signals';
  } else if (clampedScore < 4.0) {
    assessmentLevel = 'review';
    overallAssessment = 'Worth reviewing before applying';
  } else {
    assessmentLevel = 'limited';
    overallAssessment = 'Several accessibility considerations';
  }

  // ── 10. Dynamic Recommendation ─────────────────────────────────────────────

  const barriers = signals.filter((s) => s.status === 'barrier');
  const considerations = signals.filter((s) => s.status === 'consideration');
  const positives = signals.filter((s) => s.status === 'positive');

  let recommendation: string;
  let recommendationDetail: string;

  if (assessmentLevel === 'strong_fit') {
    const highlights = positives
      .slice(0, 2)
      .map((s) => s.title.toLowerCase())
      .join(' and ');
    recommendation = highlights
      ? `This opportunity appears well-suited for newcomers, with genuine accessibility strengths including ${highlights}.`
      : 'This opportunity appears to be genuinely accessible for newcomers and internationally trained candidates.';
    recommendationDetail =
      'Verity did not identify significant accessibility barriers in this posting. We recommend tailoring your application to highlight your international experience and demonstrating specific, measurable outcomes from previous roles.';
  } else if (assessmentLevel === 'review') {
    const considerTopics = considerations
      .slice(0, 2)
      .map((s) => s.title.toLowerCase())
      .join(' and ');
    const positiveHighlights = positives.length > 0
      ? ` The posting does show positive signals around ${positives.slice(0, 2).map((s) => s.title.toLowerCase()).join(' and ')}.`
      : '';
    recommendation = `This opportunity has some friction points worth understanding — particularly around ${considerTopics} — before investing significant time in an application.${positiveHighlights}`;
    recommendationDetail =
      'The signals Verity detected suggest this is a realistic opportunity for many newcomers, but with some areas worth understanding or clarifying. Consider addressing the key considerations in your cover letter, or asking the recruiter directly to confirm expectations before applying.';
  } else {
    const barrierTopics = barriers.map((s) => s.title.toLowerCase()).join(' and ');
    const positiveNote = positives.length > 0
      ? ` There are also genuinely positive signals around ${positives.slice(0, 2).map((s) => s.title.toLowerCase()).join(' and ')}.`
      : '';
    recommendation = barriers.length > 0
      ? `Verity identified meaningful barriers around ${barrierTopics} that warrant careful review before applying.${positiveNote}`
      : `This opportunity has several considerations that collectively warrant careful review before investing in a full application.${positiveNote}`;
    recommendationDetail =
      'Verity identified conditions in this posting that may create meaningful friction for some newcomers. Individual circumstances vary — what is a barrier for one person may be manageable for another. Clarifying specific requirements with the employer before completing a full application is advisable.';
  }

  // ── 11. Group signals & build output ──────────────────────────────────────

  const signalGroups: SignalGroup = {
    positives: signals.filter((s) => s.status === 'positive'),
    considerations: signals.filter((s) => s.status === 'consideration'),
    barriers: signals.filter((s) => s.status === 'barrier'),
  };

  return {
    jobTitle,
    company,
    location,
    remoteStatus,
    overallAssessment,
    assessmentLevel,
    signals,
    signalGroups,
    recommendation,
    recommendationDetail,
    extractedSignals: explainability,
    weightedScore: clampedScore,
  };
}
