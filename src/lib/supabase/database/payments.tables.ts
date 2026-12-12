import type { Translations } from './shared';

export interface PaymentMethodsTable {
    Row: {
        id: string;
        slug: string;
        label: string;
        description: string;
        requires_proof: boolean;
        account_title: string | null;
        account_number: string | null;
        instructions: string | null;
        sort_order: number;
        is_active: boolean;
        translations: Translations;
        created_at: string;
    };
    Insert: {
        id?: string;
        slug: string;
        label: string;
        description?: string;
        requires_proof?: boolean;
        account_title?: string | null;
        account_number?: string | null;
        instructions?: string | null;
        sort_order?: number;
        is_active?: boolean;
        translations?: Translations;
        created_at?: string;
    };
    Update: {
        label?: string;
        description?: string;
        requires_proof?: boolean;
        account_title?: string | null;
        account_number?: string | null;
        instructions?: string | null;
        sort_order?: number;
        is_active?: boolean;
        translations?: Translations;
    };
    Relationships: [];
}