export type IpBanActor = 'ai' | 'admin' | 'system';

export interface CheckoutRateLimitsTable {
  Row: {
    rate_key: string;
    ip_address: string | null;
    scope: string | null;
    attempt_count: number;
    strike_count: number;
    window_started_at: string;
    last_blocked_at: string | null;
    updated_at: string;
  };
  Insert: {
    rate_key: string;
    ip_address?: string | null;
    scope?: string | null;
    attempt_count?: number;
    strike_count?: number;
    window_started_at?: string;
    last_blocked_at?: string | null;
    updated_at?: string;
  };
  Update: {
    ip_address?: string | null;
    scope?: string | null;
    attempt_count?: number;
    strike_count?: number;
    window_started_at?: string;
    last_blocked_at?: string | null;
    updated_at?: string;
  };
  Relationships: [];
}

export interface BlockedIpsTable {
  Row: {
    ip_address: string;
    reason: string;
    banned_by: IpBanActor;
    strikes: number;
    is_active: boolean;
    banned_at: string;
    expires_at: string | null;
    updated_at: string;
    level: number;
    permanent_proposed: boolean;
    evidence: Record<string, unknown> | null;
  };
  Insert: {
    ip_address: string;
    reason: string;
    banned_by: IpBanActor;
    strikes?: number;
    is_active?: boolean;
    banned_at?: string;
    expires_at?: string | null;
    updated_at?: string;
    level?: number;
    permanent_proposed?: boolean;
    evidence?: Record<string, unknown> | null;
  };
  Update: {
    reason?: string;
    banned_by?: IpBanActor;
    strikes?: number;
    is_active?: boolean;
    banned_at?: string;
    expires_at?: string | null;
    updated_at?: string;
    level?: number;
    permanent_proposed?: boolean;
    evidence?: Record<string, unknown> | null;
  };
  Relationships: [];
}

export interface IpOffensesTable {
  Row: {
    ip_address: string;
    offense_count: number;
    ban_count: number;
    last_offense_at: string | null;
    last_action: string | null;
    scopes: Record<string, number>;
    signals: Record<string, number>;
    first_seen_at: string;
    updated_at: string;
  };
  Insert: {
    ip_address: string;
    offense_count?: number;
    ban_count?: number;
    last_offense_at?: string | null;
    last_action?: string | null;
    scopes?: Record<string, number>;
    signals?: Record<string, number>;
    first_seen_at?: string;
    updated_at?: string;
  };
  Update: {
    offense_count?: number;
    ban_count?: number;
    last_offense_at?: string | null;
    last_action?: string | null;
    scopes?: Record<string, number>;
    signals?: Record<string, number>;
    updated_at?: string;
  };
  Relationships: [];
}

export interface TrustedIpsTable {
  Row: {
    ip_address: string;
    label: string | null;
    last_seen_at: string;
  };
  Insert: {
    ip_address: string;
    label?: string | null;
    last_seen_at?: string;
  };
  Update: {
    label?: string | null;
    last_seen_at?: string;
  };
  Relationships: [];
}
