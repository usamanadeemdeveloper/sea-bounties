export const ORDER_TABLES = {
  orders: {
    table: 'orders',
    orderBy: 'created_at',
    recentLimit: 50,
    userOrdersLimit: 30,
    customerDefaultsSelect: 'customer_name, customer_phone, delivery_zone_id, delivery_address',
    paymentProofSelect: 'id, order_code, user_id, total_pkr, payment_method, payment_status, status',
    statusSelect: 'status, order_code',
    userIdSelect: 'user_id',
  },
  orderItems: {
    table: 'order_items',
    restockSelect: 'batch_id, weight_grams',
  },
  dailyBatches: {
    table: 'daily_batches',
    remainingSelect: 'remaining_grams',
  },
  rpc: {
    createOrderAtomic: 'create_order_atomic',
    updateOrderStatusAtomic: 'update_order_status_atomic',
  },
} as const;
