export const CATALOG_TABLES = {
  batches: {
    table: 'daily_batches',
    orderBy: 'catch_date',
    publicLimit: 24,
    adminLimit: 50,
    liveStockLimit: 50,
  },
  categories: {
    table: 'categories',
    select: 'id, slug, name, description, sort_order, is_active, translations',
    orderBy: 'sort_order',
    publicLimit: 30,
    adminLimit: 50,
  },
  species: {
    table: 'species',
    select:
      'id, slug, name, local_name, category, category_id, origin_waters, description, taste_profile, image_url, is_featured, translations, categories:category_id (slug, name), species_cuts (cut_option_id)',
    orderBy: 'name',
    adminLimit: 100,
  },
  speciesCuts: {
    table: 'species_cuts',
  },
  cutOptions: {
    table: 'cut_options',
    select: 'id, slug, label, description, fee_per_kg_pkr, sort_order, translations',
    orderBy: 'sort_order',
    adminLimit: 20,
  },
  deliveryZones: {
    table: 'delivery_zones',
    publicSelect: 'id, slug, name, fee_pkr, free_above_pkr, estimated_window, translations',
    adminSelect:
      'id, slug, name, fee_pkr, free_above_pkr, estimated_window, is_active, translations',
    orderBy: 'fee_pkr',
    publicLimit: 20,
    adminLimit: 30,
  },
  deliverySlots: {
    table: 'delivery_slots',
    publicSelect: 'id, slug, label, sort_order, translations',
    adminSelect: 'id, slug, label, sort_order, is_active, translations',
    orderBy: 'sort_order',
    publicLimit: 20,
    adminLimit: 30,
  },
  paymentMethods: {
    table: 'payment_methods',
    publicSelect:
      'id, slug, label, description, requires_proof, account_title, account_number, instructions, sort_order, translations',
    adminSelect:
      'id, slug, label, description, requires_proof, account_title, account_number, instructions, sort_order, is_active, translations',
    orderBy: 'sort_order',
    publicLimit: 20,
    adminLimit: 30,
  },
  storeSettings: {
    table: 'store_settings',
    select: 'hero_badge_text, harbor_notice, is_store_open',
    stockSelect: 'is_store_open',
    defaultId: 'default',
  },
} as const;
