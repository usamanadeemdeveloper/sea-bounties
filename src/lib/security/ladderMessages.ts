export type LadderAction = 'none' | 'warn' | 'final_warn' | 'ban';

export interface LadderOutcome {
  action: LadderAction;
  level: number;
  retrySeconds: number | null;
  needsReview: boolean;
}

export function formatDuration(seconds: number): string {
  if (seconds < 90) return 'a minute';
  const minutes = Math.round(seconds / 60);
  if (minutes < 90) return `${minutes} minutes`;
  const hours = Math.round(seconds / 3600);
  if (hours < 36) return `${hours} hour${hours === 1 ? '' : 's'}`;
  const days = Math.round(seconds / 86400);
  return `${days} day${days === 1 ? '' : 's'}`;
}

export function blockedMessage(untilMs: number | null): string {
  if (untilMs === null) {
    return 'This connection has been blocked. If you think this is a mistake, please contact us on WhatsApp.';
  }
  const seconds = Math.max(60, Math.ceil((untilMs - Date.now()) / 1000));
  return `Your connection is temporarily blocked for about ${formatDuration(seconds)} due to unusual activity. If this is a mistake, please contact us on WhatsApp.`;
}

/** Friendly, non-technical text for each ladder step. `null` means no notice is needed. */
export function describeLadderOutcome(outcome: LadderOutcome | null): string | null {
  if (!outcome) return null;

  switch (outcome.action) {
    case 'warn':
      return 'You are going a little fast. Please slow down and try again in a moment.';
    case 'final_warn':
      return 'Final warning: more unusual activity from your connection will lead to a temporary block.';
    case 'ban':
      return outcome.retrySeconds
        ? `Your connection is temporarily blocked for ${formatDuration(outcome.retrySeconds)} due to unusual activity. If this is a mistake, please contact us on WhatsApp.`
        : blockedMessage(null);
    default:
      return null;
  }
}
