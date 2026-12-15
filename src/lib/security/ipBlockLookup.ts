import { isAllowlistedIp } from './ip';

/**
 * Proxy-safe lookup of currently blocked IPs. Uses plain fetch (no server-only imports) and keeps a
 * short per-instance cache so the proxy does not hit the database on every request.
 */

interface ActiveBlock {
  /** Epoch ms when the block ends, or null for a permanent block. */
  until: number | null;
}

const CACHE_TTL_MS = 15_000;
const BACKOFF_MS = 5_000;
const TRUSTED_WINDOW_MS = 14 * 24 * 60 * 60 * 1000;

let cache: { at: number; blocks: Map<string, ActiveBlock>; trusted: Set<string> } | null = null;
let inflight: Promise<void> | null = null;

async function refreshCache(): Promise<void> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) return;

  const headers: Record<string, string> = { apikey: key };
  if (key.startsWith('eyJ')) headers.Authorization = `Bearer ${key}`;

  try {
    const res = await fetch(
      `${url}/rest/v1/blocked_ips?select=ip_address,expires_at&is_active=eq.true&limit=5000`,
      { headers, cache: 'no-store', signal: AbortSignal.timeout(2500) }
    );
    if (!res.ok) throw new Error(`blocked_ips lookup failed: ${res.status}`);

    const since = new Date(Date.now() - TRUSTED_WINDOW_MS).toISOString();
    const trustedRes = await fetch(
      `${url}/rest/v1/trusted_ips?select=ip_address&last_seen_at=gte.${encodeURIComponent(since)}&limit=500`,
      { headers, cache: 'no-store', signal: AbortSignal.timeout(2500) }
    ).catch(() => null);
    const trusted = new Set<string>();
    if (trustedRes?.ok) {
      for (const row of (await trustedRes.json()) as Array<{ ip_address: string }>) {
        trusted.add(row.ip_address);
      }
    }

    const rows = (await res.json()) as Array<{ ip_address: string; expires_at: string | null }>;
    const blocks = new Map<string, ActiveBlock>();
    for (const row of rows) {
      blocks.set(row.ip_address, {
        until: row.expires_at ? new Date(row.expires_at).getTime() : null,
      });
    }
    cache = { at: Date.now(), blocks, trusted };
  } catch {
    // Fail open, but retry soon. Keep serving the last known list if there is one.
    cache = {
      at: Date.now() - CACHE_TTL_MS + BACKOFF_MS,
      blocks: cache?.blocks ?? new Map(),
      trusted: cache?.trusted ?? new Set(),
    };
  }
}

export async function lookupActiveBlock(ip: string): Promise<ActiveBlock | null> {
  if (!cache || Date.now() - cache.at > CACHE_TTL_MS) {
    inflight ??= refreshCache().finally(() => {
      inflight = null;
    });
    await inflight;
  }

  if (isAllowlistedIp(ip) || cache?.trusted.has(ip)) return null;

  const block = cache?.blocks.get(ip);
  if (!block) return null;
  if (block.until !== null && block.until <= Date.now()) return null;
  return block;
}
