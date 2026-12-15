import type {
  CategoriesTable,
  CutOptionsTable,
  DailyBatchesTable,
  SpeciesCutsTable,
  SpeciesTable,
} from './database/catalog.tables';
import type { DeliverySlotsTable, DeliveryZonesTable } from './database/delivery.tables';
import type {
  CheckCheckoutRateLimitFn,
  CheckRateLimitV2Fn,
  CreateOrderAtomicFn,
  RecordIpOffenseFn,
  UpdateOrderStatusAtomicFn,
} from './database/functions';
import type {
  NotificationLogsTable,
  PushSubscriptionsTable,
} from './database/notifications.tables';
import type { OrderItemsTable, OrdersTable } from './database/orders.tables';
import type { PaymentMethodsTable } from './database/payments.tables';
import type {
  BlockedIpsTable,
  CheckoutRateLimitsTable,
  IpOffensesTable,
  TrustedIpsTable,
} from './database/security.tables';
import type { StoreSettingsTable } from './database/settings.tables';
import type { CustomerPreferencesView } from './database/views';

export { ORDER_STATUSES, PAYMENT_STATUSES } from './database/shared';
export type { AlertType, OrderStatus, PaymentStatus, Translations } from './database/shared';
export type { IpBanActor } from './database/security.tables';

type PublicSchema = Database['public'];
export type Tables<T extends keyof PublicSchema['Tables']> = PublicSchema['Tables'][T]['Row'];
export type TablesInsert<T extends keyof PublicSchema['Tables']> = PublicSchema['Tables'][T]['Insert'];
export type TablesUpdate<T extends keyof PublicSchema['Tables']> = PublicSchema['Tables'][T]['Update'];

export interface Database {
  public: {
    Tables: {
      categories: CategoriesTable;
      species: SpeciesTable;
      cut_options: CutOptionsTable;
      species_cuts: SpeciesCutsTable;
      daily_batches: DailyBatchesTable;
      delivery_zones: DeliveryZonesTable;
      delivery_slots: DeliverySlotsTable;
      store_settings: StoreSettingsTable;
      payment_methods: PaymentMethodsTable;
      orders: OrdersTable;
      order_items: OrderItemsTable;
      push_subscriptions: PushSubscriptionsTable;
      notification_logs: NotificationLogsTable;
      checkout_rate_limits: CheckoutRateLimitsTable;
      blocked_ips: BlockedIpsTable;
      ip_offenses: IpOffensesTable;
      trusted_ips: TrustedIpsTable;
    };
    Views: {
      customer_preferences_view: CustomerPreferencesView;
    };
    Functions: {
      check_checkout_rate_limit: CheckCheckoutRateLimitFn;
      check_rate_limit_v2: CheckRateLimitV2Fn;
      record_ip_offense: RecordIpOffenseFn;
      create_order_atomic: CreateOrderAtomicFn;
      update_order_status_atomic: UpdateOrderStatusAtomicFn;
    };
  };
}
