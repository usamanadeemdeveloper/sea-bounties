export interface Database {
  public: {
    Tables: {
      categories: {
        Row: {
          id: string;
          slug: string;
          name: string;
          description: string;
          sort_order: number;
          is_active: boolean;
          translations: Record<string, Record<string, string>>;
          created_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          name: string;
          description?: string;
          sort_order?: number;
          is_active?: boolean;
          translations?: Record<string, Record<string, string>>;
          created_at?: string;
        };
        Update: {
          slug?: string;
          name?: string;
          description?: string;
          sort_order?: number;
          is_active?: boolean;
          translations?: Record<string, Record<string, string>>;
        };
        Relationships: [];
      };
      species: {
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
          translations: Record<string, Record<string, string>>;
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
          translations?: Record<string, Record<string, string>>;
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
          translations?: Record<string, Record<string, string>>;
        };
        Relationships: [];
      };
      cut_options: {
        Row: {
          id: string;
          slug: string;
          label: string;
          description: string;
          fee_per_kg_pkr: number;
          sort_order: number;
          translations: Record<string, Record<string, string>>;
        };
        Insert: {
          id?: string;
          slug: string;
          label: string;
          description: string;
          fee_per_kg_pkr?: number;
          sort_order?: number;
          translations?: Record<string, Record<string, string>>;
        };
        Update: {
          slug?: string;
          label?: string;
          description?: string;
          fee_per_kg_pkr?: number;
          sort_order?: number;
          translations?: Record<string, Record<string, string>>;
        };
        Relationships: [];
      };
      species_cuts: {
        Row: {
          species_id: string;
          cut_option_id: string;
        };
        Insert: {
          species_id: string;
          cut_option_id: string;
        };
        Update: {
          species_id?: string;
          cut_option_id?: string;
        };
        Relationships: [];
      };
      daily_batches: {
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
      };
      delivery_zones: {
        Row: {
          id: string;
          slug: string;
          name: string;
          fee_pkr: number;
          free_above_pkr: number | null;
          estimated_window: string;
          is_active: boolean;
          translations: Record<string, Record<string, string>>;
        };
        Insert: {
          id?: string;
          slug: string;
          name: string;
          fee_pkr: number;
          free_above_pkr?: number | null;
          estimated_window: string;
          is_active?: boolean;
          translations?: Record<string, Record<string, string>>;
        };
        Update: {
          name?: string;
          fee_pkr?: number;
          free_above_pkr?: number | null;
          estimated_window?: string;
          is_active?: boolean;
          translations?: Record<string, Record<string, string>>;
        };
        Relationships: [];
      };
      delivery_slots: {
        Row: {
          id: string;
          slug: string;
          label: string;
          sort_order: number;
          is_active: boolean;
          translations: Record<string, Record<string, string>>;
        };
        Insert: {
          id?: string;
          slug: string;
          label: string;
          sort_order?: number;
          is_active?: boolean;
          translations?: Record<string, Record<string, string>>;
        };
        Update: {
          label?: string;
          sort_order?: number;
          is_active?: boolean;
          translations?: Record<string, Record<string, string>>;
        };
        Relationships: [];
      };
      store_settings: {
        Row: {
          id: string;
          hero_badge_text: string;
          harbor_notice: string | null;
          is_store_open: boolean;
          updated_at: string;
        };
        Insert: {
          id?: string;
          hero_badge_text: string;
          harbor_notice?: string | null;
          is_store_open?: boolean;
          updated_at?: string;
        };
        Update: {
          hero_badge_text?: string;
          harbor_notice?: string | null;
          is_store_open?: boolean;
          updated_at?: string;
        };
        Relationships: [];
      };
      payment_methods: {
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
          translations: Record<string, Record<string, string>>;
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
          translations?: Record<string, Record<string, string>>;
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
          translations?: Record<string, Record<string, string>>;
        };
        Relationships: [];
      };
      orders: {
        Row: {
          id: string;
          order_code: string;
          idempotency_key: string;
          customer_name: string;
          customer_phone: string;
          delivery_zone_id: string;
          delivery_address: string;
          delivery_slot: string;
          payment_method: string;
          payment_status: 'unpaid' | 'proof_submitted' | 'ai_verified' | 'needs_review' | 'paid';
          payment_proof_url: string | null;
          payment_ai_note: string | null;
          notes: string | null;
          subtotal_pkr: number;
          delivery_fee_pkr: number;
          total_pkr: number;
          status:
            | 'pending'
            | 'confirmed'
            | 'cleaning'
            | 'out_for_delivery'
            | 'delivered'
            | 'cancelled';
          created_at: string;
        };
        Insert: Record<string, never>;
        Update: {
          payment_status?: 'unpaid' | 'proof_submitted' | 'ai_verified' | 'needs_review' | 'paid';
          payment_proof_url?: string | null;
          payment_ai_note?: string | null;
          status?:
            | 'pending'
            | 'confirmed'
            | 'cleaning'
            | 'out_for_delivery'
            | 'delivered'
            | 'cancelled';
        };
        Relationships: [];
      };
      order_items: {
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
      };
      push_subscriptions: {
        Row: {
          id: string;
          endpoint: string;
          p256dh: string;
          auth: string;
          customer_phone: string | null;
          favorite_species_ids: string[];
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          endpoint: string;
          p256dh: string;
          auth: string;
          customer_phone?: string | null;
          favorite_species_ids?: string[];
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          customer_phone?: string | null;
          favorite_species_ids?: string[];
          is_active?: boolean;
          updated_at?: string;
        };
        Relationships: [];
      };
      notification_logs: {
        Row: {
          id: string;
          subscription_id: string;
          batch_id: string | null;
          alert_type: 'low_stock' | 'morning_catch';
          sent_at: string;
        };
        Insert: {
          id?: string;
          subscription_id: string;
          batch_id?: string | null;
          alert_type: 'low_stock' | 'morning_catch';
          sent_at?: string;
        };
        Update: Record<string, never>;
        Relationships: [];
      };
    };
    Views: {
      customer_preferences_view: {
        Row: {
          customer_phone: string;
          customer_name: string | null;
          order_count: number;
          last_ordered_at: string;
          top_species_id: string | null;
          top_species_name: string | null;
          usual_cut_label: string | null;
        };
        Relationships: [];
      };
    };
    Functions: {
      check_checkout_rate_limit: {
        Args: {
          p_rate_key: string;
          p_max_attempts?: number;
          p_window_seconds?: number;
        };
        Returns: boolean;
      };
      create_order_atomic: {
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
      };
    };
  };
}
