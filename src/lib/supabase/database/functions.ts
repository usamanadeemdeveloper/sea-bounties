import type { OrderStatus, PaymentStatus } from './shared';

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
        p_user_id?: string | null;
    };
    Returns: {
        order_id: string;
        order_code: string;
        subtotal_pkr: number;
        delivery_fee_pkr: number;
        total_pkr: number;
    }[];
}

export interface UpdateOrderStatusAtomicFn {
    Args: {
        p_order_id: string;
        p_status: OrderStatus;
        p_payment_status?: PaymentStatus | null;
    };
    Returns: {
        order_code: string;
        restocked: boolean;
    }[];
}

export interface RecordIpOffenseFn {
    Args: {
        p_ip: string;
        p_scope: string;
        p_signal: string;
    };
    Returns: {
        action: 'none' | 'warn' | 'final_warn' | 'ban';
        level: number;
        retry_seconds: number | null;
        needs_review: boolean;
    };
}

export interface CheckRateLimitV2Fn {
    Args: {
        p_rate_key: string;
        p_max_attempts: number;
        p_window_seconds: number;
        p_ip?: string | null;
        p_scope?: string | null;
    };
    Returns: boolean;
}
