export const SECURITY_TABLES = {
  blockedIps: {
    table: 'blocked_ips',
    select: 'ip_address, reason, banned_by, strikes, is_active, banned_at, expires_at, level, permanent_proposed',
    orderBy: 'banned_at',
    limit: 100,
  },
  rateLimits: {
    table: 'checkout_rate_limits',
    select: 'rate_key, ip_address, scope, attempt_count, strike_count, last_blocked_at, updated_at',
    orderBy: 'strike_count',
    secondaryOrderBy: 'updated_at',
    limit: 100,
  },
} as const;
