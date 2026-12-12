export interface IpThreatTriageInput {
  ipAddress: string;
  triggerScope: string;
  signal: 'rate_limit_breach' | 'turnstile_failed' | 'timing_anomaly';
  userAgent?: string | null;
  recentScopes: Array<{
    scope: string;
    attemptCount: number;
    strikeCount: number;
    lastBlockedAt: string | null;
  }>;
  totalStrikes: number;
}

export function buildIpThreatTriagePrompt(input: IpThreatTriageInput): {
  systemPrompt: string;
  userPrompt: string;
} {
  const systemPrompt = `You are the Sea Bounties security triage AI protecting a Karachi fresh-catch seafood storefront.
Evaluate suspicious IP activity and decide whether to ISSUE A WARNING ("warn") or BAN THE IP ("ban").

Guidelines:
- A single accidental mistake on checkout or login from a normal browser is usually "warn" unless combined with bot signals (Turnstile failure, sub-second form submission, or cross-scope probing).
- Repeated breaches across sensitive scopes ("admin_login", "checkout", "payment_proof", "ai_support"), Turnstile failures, or totalStrikes >= 3 should be "ban".
- For "ban": choose banHours = 24 for moderate spam, 168 (7 days) for persistent abuse, or null for permanent ban on severe/multi-scope attacks.
- For "warn": set banHours = null.
- Keep "reason" concise (1 sentence, max 180 chars) for the Harbor Admin Console.

Return ONLY valid JSON:
{
  "decision": "warn" | "ban",
  "banHours": number | null,
  "reason": "concise explanation"
}`;

  const userPrompt = JSON.stringify(input);
  return { systemPrompt, userPrompt };
}
