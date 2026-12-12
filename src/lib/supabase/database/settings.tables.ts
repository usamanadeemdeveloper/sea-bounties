export interface StoreSettingsTable {
    Row: {
        id: string;
        hero_badge_text: string;
        harbor_notice: string | null;
        is_store_open: boolean;
        updated_at: string;
    };
    Insert: {
        id?: string;
        hero_badge_text: string;
        harbor_notice?: string | null;
        is_store_open?: boolean;
        updated_at?: string;
    };
    Update: {
        hero_badge_text?: string;
        harbor_notice?: string | null;
        is_store_open?: boolean;
        updated_at?: string;
    };
    Relationships: [];
}