export const PUSH_TABLES = {
  subscriptions: {
    table: 'push_subscriptions',
    findSelect: 'user_id, customer_phone, favorite_species_ids',
    activeSelect: 'id, endpoint, p256dh, auth',
    proactiveSelect: 'id, endpoint, p256dh, auth, customer_phone, favorite_species_ids',
    activeLimit: 10,
    proactiveLimit: 100,
  },
  notificationLogs: {
    table: 'notification_logs',
    cooldownSelect: 'subscription_id',
  },
  customerPreferencesView: {
    table: 'customer_preferences_view',
    select: 'customer_phone, customer_name, top_species_id, top_species_name, usual_cut_label',
    limit: 200,
  },
} as const;
