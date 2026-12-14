import type { AlertType } from './shared';

export interface PushSubscriptionsTable {
    Row: {
        id: string;
        user_id: string | null;
        endpoint: string;
        p256dh: string;
        auth: string;
        customer_phone: string | null;
        favorite_species_ids: string[];
        is_active: boolean;
        created_at: string;
        updated_at: string;
    };
    Insert: {
        id?: string;
        user_id?: string | null;
        endpoint: string;
        p256dh: string;
        auth: string;
        customer_phone?: string | null;
        favorite_species_ids?: string[];
        is_active?: boolean;
        created_at?: string;
        updated_at?: string;
    };
    Update: {
        user_id?: string | null;
        customer_phone?: string | null;
        favorite_species_ids?: string[];
        is_active?: boolean;
        updated_at?: string;
    };
    Relationships: [];
}

export interface NotificationLogsTable {
    Row: {
        id: string;
        subscription_id: string;
        batch_id: string | null;
        alert_type: AlertType;
        sent_at: string;
    };
    Insert: {
        id?: string;
        subscription_id: string;
        batch_id?: string | null;
        alert_type: AlertType;
        sent_at?: string;
    };
    Update: Record<string, never>;
    Relationships: [];
}
