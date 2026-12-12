export interface CheckCheckoutRateLimitFn {
    Args: {
        p_rate_key: string;
        p_max_attempts?: number;
        p_window_seconds?: number;
    };
    Returns: boolean;
}

export interface CreateOrderAtomicFn {
    Args: {
        p_idempotency_key: string;
        p_customer_name: string;
        p_customer_phone: string;
        p_delivery_zone_id: string;
        p_delivery_address: string;
        p_delivery_slot: string;
        p_payment_method: string;
        p_notes: string | null;
        p_items: unknown;
    };
    Returns: {
        order_id: string;
        order_code: string;
        subtotal_pkr: number;
        delivery_fee_pkr: number;
        total_pkr: number;
    }[];
}