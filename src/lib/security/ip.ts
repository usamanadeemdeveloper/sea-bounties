/** Pure IP helpers shared by the proxy, server actions and API routes (no server-only imports). */

const IPV4 = /^\d{1,3}(?:\.\d{1,3}){3}$/;

function expandIpv6(ip: string): number[] | null {
  const halves = ip.split('::');
  if (halves.length > 2) return null;

  const parse = (part: string | undefined) => (part ? part.split(':') : []);
  const head = parse(halves[0]);
  const tail = halves.length === 2 ? parse(halves[1]) : [];

  let groups: string[];
  if (halves.length === 2) {
    const missing = 8 - head.length - tail.length;
    if (missing < 1) return null;
    groups = [...head, ...Array<string>(missing).fill('0'), ...tail];
  } else {
    groups = head;
  }
  if (groups.length !== 8) return null;

  const numbers = groups.map((group) => (/^[0-9a-f]{1,4}$/.test(group) ? parseInt(group, 16) : NaN));
  return numbers.some((n) => Number.isNaN(n)) ? null : numbers;
}

/**
 * Canonical key for tracking a client. IPv4 stays as-is. IPv6 collapses to its /64 prefix because a
 * single subscriber controls the whole range and could otherwise dodge bans by rotating addresses.
 */
export function normalizeClientIp(raw: string | null | undefined): string {
  let ip = (raw ?? '').trim().toLowerCase();
  if (!ip) return 'unknown-ip';

  ip = ip.replace(/^\[|\]$/g, '').split('%')[0] ?? ip;

  const mapped = ip.match(/^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/);
  if (mapped?.[1]) return mapped[1];
  if (IPV4.test(ip)) return ip;

  if (ip.includes(':')) {
    const groups = expandIpv6(ip);
    if (groups) {
      return `${groups
        .slice(0, 4)
        .map((group) => group.toString(16))
        .join(':')}::/64`;
    }
  }

  return ip.slice(0, 64);
}

export function getClientIpFromHeaders(headers: Pick<Headers, 'get'>): string {
  const forwarded = headers.get('x-forwarded-for')?.split(',')[0] ?? headers.get('x-real-ip');
  return normalizeClientIp(forwarded);
}

export function isTrackableClientIp(ipAddress: string | null | undefined): ipAddress is string {
  const ip = ipAddress?.trim() ?? '';
  return Boolean(ip && ip !== 'local' && ip !== 'unknown-ip');
}

/**
 * Optional static safety net: SECURITY_ALLOWLIST_IPS="1.2.3.4,2001:db8::1" (comma separated).
 * These addresses are never warned or blocked, even before anyone has signed in.
 */
export function isAllowlistedIp(ip: string): boolean {
  const raw = process.env.SECURITY_ALLOWLIST_IPS;
  if (!raw) return false;
  return raw
    .split(',')
    .map((entry) => normalizeClientIp(entry))
    .includes(ip);
}
