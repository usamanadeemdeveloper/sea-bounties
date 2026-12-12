export interface CustomerPreferencesView {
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
}