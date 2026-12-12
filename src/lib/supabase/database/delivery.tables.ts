import type { Translations } from './shared';

export interface DeliveryZonesTable {
    Row: {
        id: string;
        slug: string;
        name: string;
        fee_pkr: number;
        free_above_pkr: number | null;
        estimated_window: string;
        is_active: boolean;
        translations: Translations;
    };
    Insert: {
        id?: string;
        slug: string;
        name: string;
        fee_pkr: number;
        free_above_pkr?: number | null;
        estimated_window: string;
        is_active?: boolean;
        translations?: Translations;
    };
    Update: {
        name?: string;
        fee_pkr?: number;
        free_above_pkr?: number | null;
        estimated_window?: string;
        is_active?: boolean;
        translations?: Translations;
    };
    Relationships: [];
}

export interface DeliverySlotsTable {
    Row: {
        id: string;
        slug: string;
        label: string;
        sort_order: number;
        is_active: boolean;
        translations: Translations;
    };
    Insert: {
        id?: string;
        slug: string;
        label: string;
        sort_order?: number;
        is_active?: boolean;
        translations?: Translations;
    };
    Update: {
        label?: string;
        sort_order?: number;
        is_active?: boolean;
        translations?: Translations;
    };
    Relationships: [];
}