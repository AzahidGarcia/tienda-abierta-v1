// ============================================================
// @tienda/shared/database.types — tipos de la base de datos.
//
// Regla que vive aquí: la forma de cada tabla, enum y función RPC tal como
// la definen supabase/migrations/001…008. Las dos apps importan estos
// mismos tipos, así que hay una sola copia que mantener.
//
// Si cambias el esquema, actualiza este archivo o regéneralo con:
//   npx supabase gen types typescript --local > packages/shared/database.types.ts
//
// Si cambias esto, revisa docs/MAPA.md para ver a quién afecta.
// ============================================================

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

// 'simple' = producto normal (migración 006); 'shot' y 'juice' vienen del ejemplo de jugos
type ProductType = 'simple' | 'shot' | 'juice' | 'bundle'
type OrderStatus = 'pending' | 'confirmed' | 'preparing' | 'ready' | 'delivered' | 'cancelled'
type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded'
type PaymentMethod = 'stripe' | 'mercadopago' | 'spei' | 'oxxo' | 'paypal'
type SubscriptionStatus = 'active' | 'paused' | 'cancelled'
type DiscountType = 'percentage' | 'fixed'
type StaffRole = 'admin' | 'staff'
type AdjustmentReason = 'manual' | 'order' | 'return' | 'correction' | 'initial'
// orders.delivery_mode (migración 006). Es TEXT con CHECK, no un enum de Postgres.
type DeliveryMode = 'zonas' | 'recoger' | 'envio'

export type Database = {
  public: {
    Tables: {
      staff_profiles: {
        Row: { id: string; full_name: string; role: StaffRole; is_active: boolean; created_at: string }
        Insert: { id: string; full_name: string; role?: StaffRole; is_active?: boolean; created_at?: string }
        Update: { id?: string; full_name?: string; role?: StaffRole; is_active?: boolean; created_at?: string }
        Relationships: []
      }
      products: {
        Row: {
          id: string
          name: string
          slug: string
          tagline: string | null
          description: string | null
          product_type: ProductType
          objective: string
          accent_hex: string
          icon_name: string | null
          functional_compound: string | null
          functional_amount: string | null
          functional_dose_label: string | null
          ingredients_combo: string | null
          ingredients_list: string[] | null
          nutrition_table: Json | null
          usage_instructions: string | null
          warnings: string[] | null
          net_content: string | null
          badge_no_sugar: boolean
          badge_no_preservatives: boolean
          badge_cold_pressed: boolean
          is_active: boolean
          sort_order: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          slug: string
          tagline?: string | null
          description?: string | null
          product_type?: ProductType
          objective: string
          accent_hex?: string
          icon_name?: string | null
          functional_compound?: string | null
          functional_amount?: string | null
          functional_dose_label?: string | null
          ingredients_combo?: string | null
          ingredients_list?: string[] | null
          nutrition_table?: Json | null
          usage_instructions?: string | null
          warnings?: string[] | null
          net_content?: string | null
          badge_no_sugar?: boolean
          badge_no_preservatives?: boolean
          badge_cold_pressed?: boolean
          is_active?: boolean
          sort_order?: number
          created_at?: string
          updated_at?: string
        }
        Update: Partial<Database['public']['Tables']['products']['Insert']>
        Relationships: []
      }
      product_variants: {
        Row: {
          id: string
          product_id: string
          name: string
          sku: string
          price_cents: number
          compare_at_price_cents: number | null
          net_content: string | null
          is_active: boolean
          sort_order: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          product_id: string
          name: string
          sku: string
          price_cents: number
          compare_at_price_cents?: number | null
          net_content?: string | null
          is_active?: boolean
          sort_order?: number
          created_at?: string
          updated_at?: string
        }
        Update: Partial<Database['public']['Tables']['product_variants']['Insert']>
        Relationships: [
          { foreignKeyName: 'product_variants_product_id_fkey'; columns: ['product_id']; isOneToOne: false; referencedRelation: 'products'; referencedColumns: ['id'] },
        ]
      }
      product_images: {
        Row: {
          id: string
          product_id: string
          variant_id: string | null
          storage_path: string
          alt_text: string | null
          sort_order: number
          is_primary: boolean
          created_at: string
        }
        Insert: {
          id?: string
          product_id: string
          variant_id?: string | null
          storage_path: string
          alt_text?: string | null
          sort_order?: number
          is_primary?: boolean
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['product_images']['Insert']>
        Relationships: [
          { foreignKeyName: 'product_images_product_id_fkey'; columns: ['product_id']; isOneToOne: false; referencedRelation: 'products'; referencedColumns: ['id'] },
          { foreignKeyName: 'product_images_variant_id_fkey'; columns: ['variant_id']; isOneToOne: false; referencedRelation: 'product_variants'; referencedColumns: ['id'] },
        ]
      }
      bundle_items: {
        Row: { id: string; bundle_product_id: string; variant_id: string; quantity: number }
        Insert: { id?: string; bundle_product_id: string; variant_id: string; quantity?: number }
        Update: Partial<Database['public']['Tables']['bundle_items']['Insert']>
        Relationships: [
          { foreignKeyName: 'bundle_items_bundle_product_id_fkey'; columns: ['bundle_product_id']; isOneToOne: false; referencedRelation: 'products'; referencedColumns: ['id'] },
          { foreignKeyName: 'bundle_items_variant_id_fkey'; columns: ['variant_id']; isOneToOne: false; referencedRelation: 'product_variants'; referencedColumns: ['id'] },
        ]
      }
      inventory: {
        Row: {
          id: string
          variant_id: string
          quantity: number
          low_stock_threshold: number
          auto_hide_when_empty: boolean
          updated_at: string
        }
        Insert: {
          id?: string
          variant_id: string
          quantity?: number
          low_stock_threshold?: number
          auto_hide_when_empty?: boolean
          updated_at?: string
        }
        Update: Partial<Database['public']['Tables']['inventory']['Insert']>
        Relationships: [
          { foreignKeyName: 'inventory_variant_id_fkey'; columns: ['variant_id']; isOneToOne: true; referencedRelation: 'product_variants'; referencedColumns: ['id'] },
        ]
      }
      inventory_adjustments: {
        Row: {
          id: string
          variant_id: string
          adjustment: number
          reason: AdjustmentReason
          order_id: string | null
          notes: string | null
          performed_by: string | null
          created_at: string
        }
        Insert: {
          id?: string
          variant_id: string
          adjustment: number
          reason?: AdjustmentReason
          order_id?: string | null
          notes?: string | null
          performed_by?: string | null
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['inventory_adjustments']['Insert']>
        Relationships: [
          { foreignKeyName: 'inventory_adjustments_variant_id_fkey'; columns: ['variant_id']; isOneToOne: false; referencedRelation: 'product_variants'; referencedColumns: ['id'] },
          { foreignKeyName: 'fk_inv_adj_order'; columns: ['order_id']; isOneToOne: false; referencedRelation: 'orders'; referencedColumns: ['id'] },
        ]
      }
      delivery_zones: {
        Row: { id: string; colonia: string; cp: string | null; is_active: boolean; notes: string | null }
        Insert: { id?: string; colonia: string; cp?: string | null; is_active?: boolean; notes?: string | null }
        Update: Partial<Database['public']['Tables']['delivery_zones']['Insert']>
        Relationships: []
      }
      customers: {
        Row: {
          id: string
          full_name: string | null
          phone: string | null
          email: string
          consumption_goal: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          full_name?: string | null
          phone?: string | null
          email: string
          consumption_goal?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: Partial<Database['public']['Tables']['customers']['Insert']>
        Relationships: []
      }
      addresses: {
        Row: {
          id: string
          customer_id: string | null
          guest_session_id: string | null
          full_name: string
          phone: string
          street: string
          exterior_number: string
          interior_number: string | null
          colonia: string
          ciudad: string
          estado: string
          cp: string
          referencias: string | null
          is_default: boolean
          created_at: string
        }
        Insert: {
          id?: string
          customer_id?: string | null
          guest_session_id?: string | null
          full_name: string
          phone: string
          street: string
          exterior_number: string
          interior_number?: string | null
          colonia: string
          ciudad?: string
          estado?: string
          cp: string
          referencias?: string | null
          is_default?: boolean
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['addresses']['Insert']>
        Relationships: [
          { foreignKeyName: 'addresses_customer_id_fkey'; columns: ['customer_id']; isOneToOne: false; referencedRelation: 'customers'; referencedColumns: ['id'] },
        ]
      }
      coupons: {
        Row: {
          id: string
          code: string
          discount_type: DiscountType
          // Porcentaje (10 = 10%) o, si es 'fixed', CENTAVOS (5000 = $50.00)
          discount_value: number
          minimum_order_cents: number | null
          max_uses: number | null
          uses_count: number
          valid_from: string
          valid_until: string | null
          is_active: boolean
          description: string | null
          created_at: string
        }
        Insert: {
          id?: string
          code: string
          discount_type?: DiscountType
          discount_value: number
          minimum_order_cents?: number | null
          max_uses?: number | null
          uses_count?: number
          valid_from?: string
          valid_until?: string | null
          is_active?: boolean
          description?: string | null
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['coupons']['Insert']>
        Relationships: []
      }
      orders: {
        Row: {
          id: string
          order_number: string
          customer_id: string | null
          guest_email: string | null
          guest_name: string | null
          guest_phone: string | null
          address_id: string | null
          status: OrderStatus
          payment_status: PaymentStatus
          payment_method: PaymentMethod | null
          payment_provider_id: string | null
          subtotal_cents: number
          discount_cents: number
          coupon_id: string | null
          total_cents: number
          notes: string | null
          is_subscription_order: boolean
          subscription_id: string | null
          stock_deducted: boolean
          // Migración 006: cómo se entrega y cuánto costó el envío (ya incluido en total_cents)
          delivery_mode: DeliveryMode
          shipping_cents: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          order_number: string
          customer_id?: string | null
          guest_email?: string | null
          guest_name?: string | null
          guest_phone?: string | null
          address_id?: string | null
          status?: OrderStatus
          payment_status?: PaymentStatus
          payment_method?: PaymentMethod | null
          payment_provider_id?: string | null
          subtotal_cents: number
          discount_cents?: number
          coupon_id?: string | null
          total_cents: number
          notes?: string | null
          is_subscription_order?: boolean
          subscription_id?: string | null
          stock_deducted?: boolean
          delivery_mode?: DeliveryMode
          shipping_cents?: number
          created_at?: string
          updated_at?: string
        }
        Update: Partial<Database['public']['Tables']['orders']['Insert']>
        Relationships: [
          { foreignKeyName: 'orders_customer_id_fkey'; columns: ['customer_id']; isOneToOne: false; referencedRelation: 'customers'; referencedColumns: ['id'] },
          { foreignKeyName: 'orders_address_id_fkey'; columns: ['address_id']; isOneToOne: false; referencedRelation: 'addresses'; referencedColumns: ['id'] },
          { foreignKeyName: 'orders_coupon_id_fkey'; columns: ['coupon_id']; isOneToOne: false; referencedRelation: 'coupons'; referencedColumns: ['id'] },
          { foreignKeyName: 'fk_order_subscription'; columns: ['subscription_id']; isOneToOne: false; referencedRelation: 'subscriptions'; referencedColumns: ['id'] },
        ]
      }
      order_items: {
        Row: {
          id: string
          order_id: string
          variant_id: string
          quantity: number
          unit_price_cents: number
          total_price_cents: number
          product_snapshot: Json
        }
        Insert: {
          id?: string
          order_id: string
          variant_id: string
          quantity: number
          unit_price_cents: number
          total_price_cents: number
          product_snapshot?: Json
        }
        Update: Partial<Database['public']['Tables']['order_items']['Insert']>
        Relationships: [
          { foreignKeyName: 'order_items_order_id_fkey'; columns: ['order_id']; isOneToOne: false; referencedRelation: 'orders'; referencedColumns: ['id'] },
          { foreignKeyName: 'order_items_variant_id_fkey'; columns: ['variant_id']; isOneToOne: false; referencedRelation: 'product_variants'; referencedColumns: ['id'] },
        ]
      }
      subscriptions: {
        Row: {
          id: string
          customer_id: string
          status: SubscriptionStatus
          discount_percentage: number
          frequency_days: number
          next_billing_date: string | null
          payment_method: PaymentMethod | null
          payment_provider_subscription_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          customer_id: string
          status?: SubscriptionStatus
          discount_percentage?: number
          frequency_days?: number
          next_billing_date?: string | null
          payment_method?: PaymentMethod | null
          payment_provider_subscription_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: Partial<Database['public']['Tables']['subscriptions']['Insert']>
        Relationships: [
          { foreignKeyName: 'subscriptions_customer_id_fkey'; columns: ['customer_id']; isOneToOne: false; referencedRelation: 'customers'; referencedColumns: ['id'] },
        ]
      }
      subscription_items: {
        Row: { id: string; subscription_id: string; variant_id: string; quantity: number }
        Insert: { id?: string; subscription_id: string; variant_id: string; quantity?: number }
        Update: Partial<Database['public']['Tables']['subscription_items']['Insert']>
        Relationships: [
          { foreignKeyName: 'subscription_items_subscription_id_fkey'; columns: ['subscription_id']; isOneToOne: false; referencedRelation: 'subscriptions'; referencedColumns: ['id'] },
          { foreignKeyName: 'subscription_items_variant_id_fkey'; columns: ['variant_id']; isOneToOne: false; referencedRelation: 'product_variants'; referencedColumns: ['id'] },
        ]
      }
      cms_content: {
        Row: {
          id: string
          key: string
          title: string | null
          body: string | null
          image_path: string | null
          metadata: Json | null
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          id?: string
          key: string
          title?: string | null
          body?: string | null
          image_path?: string | null
          metadata?: Json | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: Partial<Database['public']['Tables']['cms_content']['Insert']>
        Relationships: []
      }
      reviews: {
        Row: {
          id: string
          product_id: string
          customer_id: string | null
          author_name: string
          rating: number
          body: string | null
          is_published: boolean
          created_at: string
        }
        Insert: {
          id?: string
          product_id: string
          customer_id?: string | null
          author_name: string
          rating: number
          body?: string | null
          is_published?: boolean
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['reviews']['Insert']>
        Relationships: [
          { foreignKeyName: 'reviews_product_id_fkey'; columns: ['product_id']; isOneToOne: false; referencedRelation: 'products'; referencedColumns: ['id'] },
          { foreignKeyName: 'reviews_customer_id_fkey'; columns: ['customer_id']; isOneToOne: false; referencedRelation: 'customers'; referencedColumns: ['id'] },
        ]
      }
      notification_log: {
        Row: { id: string; type: string; channel: string; payload: Json | null; status: string; created_at: string }
        Insert: { id?: string; type: string; channel: string; payload?: Json | null; status?: string; created_at?: string }
        Update: Partial<Database['public']['Tables']['notification_log']['Insert']>
        Relationships: []
      }
      app_config: {
        Row: { key: string; value: Json; label: string | null; updated_at: string }
        Insert: { key: string; value: Json; label?: string | null; updated_at?: string }
        Update: Partial<Database['public']['Tables']['app_config']['Insert']>
        Relationships: []
      }
      // Idioma elegido por cada persona con sesión (migración 008).
      // idioma es TEXT con CHECK: los códigos de IDIOMAS en idiomas.ts.
      idioma_usuario: {
        Row: { user_id: string; idioma: string; updated_at: string }
        Insert: { user_id: string; idioma: string; updated_at?: string }
        Update: Partial<Database['public']['Tables']['idioma_usuario']['Insert']>
        Relationships: []
      }
    }
    Views: { [_ in never]: never }
    Functions: {
      is_staff: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      generate_order_number: { Args: Record<PropertyKey, never>; Returns: string }
      increment_coupon_uses: { Args: { p_coupon_id: string }; Returns: boolean }
      cancel_my_order: { Args: { p_order_id: string }; Returns: boolean }
      // Migración 004: el "comando" único para cambiar el estado de un pedido
      cambiar_estado_pedido: { Args: { p_order_id: string; p_nuevo: string }; Returns: OrderStatus }
      transicion_pedido_permitida: { Args: { p_de: OrderStatus; p_a: OrderStatus }; Returns: boolean }
    }
    Enums: {
      product_type_enum: ProductType
      order_status_enum: OrderStatus
      payment_status_enum: PaymentStatus
      payment_method_enum: PaymentMethod
      subscription_status_enum: SubscriptionStatus
      discount_type_enum: DiscountType
      staff_role_enum: StaffRole
      adjustment_reason_enum: AdjustmentReason
    }
    CompositeTypes: { [_ in never]: never }
  }
}

// Atajos útiles
export type Tables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row']
export type Enums<T extends keyof Database['public']['Enums']> = Database['public']['Enums'][T]
