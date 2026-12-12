import type { Translations } from './shared';

export interface CategoriesTable {
    Row: {
        id: string;
        slug: string;
        name: string;
        description: string;
        sort_order: number;
        is_active: boolean;
        translations: Translations;
        created_at: string;
    };
    Insert: {
        id?: string;
        slug: string;
        name: string;
        description?: string;
        sort_order?: number;
        is_active?: boolean;
        translations?: Translations;
        created_at?: string;
    };
    Update: {
        slug?: string;
        name?: string;
        description?: string;
        sort_order?: number;
        is_active?: boolean;
        translations?: Translations;
    };
    Relationships: [];
}

export interface SpeciesTable {
    Row: {
        id: string;
        slug: string;
        name: string;
        local_name: string;
        category: string;
        category_id: string | null;
        origin_waters: string;
        description: string;
        taste_profile: string;
        image_url: string;
        is_featured: boolean;
        translations: Translations;
        created_at: string;
    };
    Insert: {
        id?: string;
        slug: string;
        name: string;
        local_name: string;
        category: string;
        category_id?: string | null;
        origin_waters?: string;
        description: string;
        taste_profile: string;
        image_url: string;
        is_featured?: boolean;
        translations?: Translations;
        created_at?: string;
    };
    Update: {
        slug?: string;
        name?: string;
        local_name?: string;
        category?: string;
        category_id?: string | null;
        origin_waters?: string;
        description?: string;
        taste_profile?: string;
        image_url?: string;
        is_featured?: boolean;
        translations?: Translations;
    };
    Relationships: [];
}

export interface CutOptionsTable {
    Row: {
        id: string;
        slug: string;
        label: string;
        description: string;
        fee_per_kg_pkr: number;
        sort_order: number;
        translations: Translations;
    };
    Insert: {
        id?: string;
        slug: string;
        label: string;
        description: string;
        fee_per_kg_pkr?: number;
        sort_order?: number;
        translations?: Translations;
    };
    Update: {
        slug?: string;
        label?: string;
        description?: string;
        fee_per_kg_pkr?: number;
        sort_order?: number;
        translations?: Translations;
    };
    Relationships: [];
}

export interface SpeciesCutsTable {
    Row: { species_id: string; cut_option_id: string };
    Insert: { species_id: string; cut_option_id: string };
    Update: { species_id?: string; cut_option_id?: string };
    Relationships: [];
}

export interface DailyBatchesTable {
    Row: {
        id: string;
        species_id: string;
        catch_date: string;
        harbor_source: string;
        boat_name: string | null;
        price_per_kg_pkr: number;
        total_grams: number;
        remaining_grams: number;
        min_order_grams: number;
        is_active: boolean;
        created_at: string;
    };
    Insert: {
        id?: string;
        species_id: string;
        catch_date?: string;
        harbor_source?: string;
        boat_name?: string | null;
        price_per_kg_pkr: number;
        total_grams: number;
        remaining_grams: number;
        min_order_grams?: number;
        is_active?: boolean;
        created_at?: string;
    };
    Update: {
        price_per_kg_pkr?: number;
        remaining_grams?: number;
        is_active?: boolean;
    };
    Relationships: [];
}