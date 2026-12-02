export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      finished_products: {
        Row: {
          brand: string | null
          category: string | null
          created_at: string | null
          duration_days: number | null
          finished_at: string | null
          id: string
          image_url: string | null
          name: string
          rating: number | null
          review: string | null
          started_at: string | null
          user_id: string
          would_rebuy: boolean | null
        }
        Insert: {
          brand?: string | null
          category?: string | null
          created_at?: string | null
          duration_days?: number | null
          finished_at?: string | null
          id?: string
          image_url?: string | null
          name: string
          rating?: number | null
          review?: string | null
          started_at?: string | null
          user_id?: string
          would_rebuy?: boolean | null
        }
        Update: {
          brand?: string | null
          category?: string | null
          created_at?: string | null
          duration_days?: number | null
          finished_at?: string | null
          id?: string
          image_url?: string | null
          name?: string
          rating?: number | null
          review?: string | null
          started_at?: string | null
          user_id?: string
          would_rebuy?: boolean | null
        }
        Relationships: []
      }
      notification_preferences: {
        Row: {
          expiry_reminders: boolean
          morning_time: string
          night_time: string
          routine_reminders: boolean
          streak_reminders: boolean
          timezone: string
          updated_at: string
          user_id: string
        }
        Insert: {
          expiry_reminders?: boolean
          morning_time?: string
          night_time?: string
          routine_reminders?: boolean
          streak_reminders?: boolean
          timezone?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          expiry_reminders?: boolean
          morning_time?: string
          night_time?: string
          routine_reminders?: boolean
          streak_reminders?: boolean
          timezone?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          created_at: string | null
          id: string
          message: string
          read: boolean | null
          title: string
          type: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          message: string
          read?: boolean | null
          title: string
          type?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          message?: string
          read?: boolean | null
          title?: string
          type?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      procedures: {
        Row: {
          created_at: string
          date: string | null
          id: string
          name: string
          next_session: string | null
          notes: string | null
          price: number | null
          professional: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          date?: string | null
          id?: string
          name: string
          next_session?: string | null
          notes?: string | null
          price?: number | null
          professional?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          date?: string | null
          id?: string
          name?: string
          next_session?: string | null
          notes?: string | null
          price?: number | null
          professional?: string | null
          user_id?: string
        }
        Relationships: []
      }
      product_catalog: {
        Row: {
          barcode: string
          brand: string | null
          category: string | null
          created_at: string
          created_by: string | null
          image_url: string | null
          name: string
          source: string
        }
        Insert: {
          barcode: string
          brand?: string | null
          category?: string | null
          created_at?: string
          created_by?: string | null
          image_url?: string | null
          name: string
          source: string
        }
        Update: {
          barcode?: string
          brand?: string | null
          category?: string | null
          created_at?: string
          created_by?: string | null
          image_url?: string | null
          name?: string
          source?: string
        }
        Relationships: []
      }
      products: {
        Row: {
          barcode: string | null
          brand: string
          category: string
          created_at: string | null
          expiry_date: string | null
          id: string
          image_url: string
          is_favorite: boolean
          name: string
          opened_at: string | null
          paused_at: string | null
          price: number | null
          quantity: number
          review: string | null
          status: string
          usage_frequency: string | null
          user_id: string
        }
        Insert: {
          barcode?: string | null
          brand?: string
          category?: string
          created_at?: string | null
          expiry_date?: string | null
          id?: string
          image_url?: string
          is_favorite?: boolean
          name: string
          opened_at?: string | null
          paused_at?: string | null
          price?: number | null
          quantity?: number
          review?: string | null
          status?: string
          usage_frequency?: string | null
          user_id: string
        }
        Update: {
          barcode?: string | null
          brand?: string
          category?: string
          created_at?: string | null
          expiry_date?: string | null
          id?: string
          image_url?: string
          is_favorite?: boolean
          name?: string
          opened_at?: string | null
          paused_at?: string | null
          price?: number | null
          quantity?: number
          review?: string | null
          status?: string
          usage_frequency?: string | null
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          birth_date: Date | string | null
          concerns: string[] | null
          created_at: string | null
          full_name: string | null
          goal: string | null
          id: string
          onboarding_completed: boolean | null
          skin_type: string[] | null
        }
        Insert: {
          avatar_url?: string | null
          birth_date?: string | null
          concerns?: string[] | null
          created_at?: string | null
          full_name?: string | null
          goal?: string | null
          id: string
          onboarding_completed?: boolean | null
          skin_type?: string[] | null
        }
        Update: {
          avatar_url?: string | null
          birth_date?: string | null
          concerns?: string[] | null
          created_at?: string | null
          full_name?: string | null
          goal?: string | null
          id?: string
          onboarding_completed?: boolean | null
          skin_type?: string[] | null
        }
        Relationships: []
      }
      push_notification_log: {
        Row: {
          id: string
          kind: string
          ref_key: string
          sent_at: string
          user_id: string
        }
        Insert: {
          id?: string
          kind: string
          ref_key: string
          sent_at?: string
          user_id: string
        }
        Update: {
          id?: string
          kind?: string
          ref_key?: string
          sent_at?: string
          user_id?: string
        }
        Relationships: []
      }
      push_subscriptions: {
        Row: {
          auth: string
          created_at: string
          endpoint: string
          id: string
          p256dh: string
          user_agent: string | null
          user_id: string
        }
        Insert: {
          auth: string
          created_at?: string
          endpoint: string
          id?: string
          p256dh: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          auth?: string
          created_at?: string
          endpoint?: string
          id?: string
          p256dh?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      skin_moods: {
        Row: {
          created_at: string | null
          id: string
          mood_date: string
          moods: string[] | null
          notes: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          mood_date?: string
          moods?: string[] | null
          notes?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          mood_date?: string
          moods?: string[] | null
          notes?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      user_routines: {
        Row: {
          created_at: string
          id: string
          period: string
          products: Json | null
          notes: string | null
          routine_date: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          period: string
          products?: Json | null
          notes?: string | null
          routine_date?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          period?: string
          products?: Json | null
          notes?: string | null
          routine_date?: string | null
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
