import type { OrderStatus, PaymentStatus } from './shared';

export interface OrdersTable {
    Row: {
        id: string;
        order_code: string;
        idempotency_key: string;
        user_id: string | null;
        customer_name: string;
        customer_phone: string;
        delivery_zone_id: string;
        delivery_address: string;
        delivery_slot: string;
        payment_method: string;
        payment_status: PaymentStatus;
        payment_proof_url: string | null;
        payment_ai_note: string | null;
        notes: string | null;
        subtotal_pkr: number;
        delivery_fee_pkr: number;
        total_pkr: number;
        status: OrderStatus;
        created_at: string;
    };
    Insert: Record<string, never>; // created only via create_order_atomic RPC
    Update: {
        payment_status?: PaymentStatus;
        payment_proof_url?: string | null;
        payment_ai_note?: string | null;
        status?: OrderStatus;
    };
    Relationships: [];
}

export interface OrderItemsTable {
    Row: {
        id: string;
        order_id: string;
        batch_id: string;
        species_name: string;
        cut_option_id: string;
        cut_label: string;
        weight_grams: number;
        unit_price_per_kg_pkr: number;
        cut_fee_per_kg_pkr: number;
        line_total_pkr: number;
    };
    Insert: Record<string, never>;
    Update: Record<string, never>;
    Relationships: [];
}