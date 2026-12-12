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
  };
  Update: {
    reason?: string;
    banned_by?: IpBanActor;
    strikes?: number;
    is_active?: boolean;
    banned_at?: string;
    expires_at?: string | null;
    updated_at?: string;
  };
  Relationships: [];
}
