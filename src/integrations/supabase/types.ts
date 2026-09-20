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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      appointments: {
        Row: {
          appointment_date: string
          client_id: string
          created_at: string
          deposit: number
          end_time: string
          id: string
          is_demo: boolean
          notes: string | null
          owner_id: string
          price: number
          remaining: number | null
          service_id: string | null
          start_time: string
          status: Database["public"]["Enums"]["appointment_status"]
          updated_at: string
        }
        Insert: {
          appointment_date: string
          client_id: string
          created_at?: string
          deposit?: number
          end_time: string
          id?: string
          is_demo?: boolean
          notes?: string | null
          owner_id?: string
          price?: number
          remaining?: number | null
          service_id?: string | null
          start_time: string
          status?: Database["public"]["Enums"]["appointment_status"]
          updated_at?: string
        }
        Update: {
          appointment_date?: string
          client_id?: string
          created_at?: string
          deposit?: number
          end_time?: string
          id?: string
          is_demo?: boolean
          notes?: string | null
          owner_id?: string
          price?: number
          remaining?: number | null
          service_id?: string | null
          start_time?: string
          status?: Database["public"]["Enums"]["appointment_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "appointments_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      business_hours: {
        Row: {
          closing_time: string
          day_of_week: number
          id: string
          is_open: boolean
          opening_time: string
          owner_id: string
        }
        Insert: {
          closing_time?: string
          day_of_week: number
          id?: string
          is_open?: boolean
          opening_time?: string
          owner_id?: string
        }
        Update: {
          closing_time?: string
          day_of_week?: number
          id?: string
          is_open?: boolean
          opening_time?: string
          owner_id?: string
        }
        Relationships: []
      }
      clients: {
        Row: {
          created_at: string
          full_name: string
          guest_count: number | null
          id: string
          is_demo: boolean
          notes: string | null
          owner_id: string
          phone: string | null
          photo_url: string | null
          trial_date: string | null
          type: Database["public"]["Enums"]["client_type"]
          updated_at: string
          wedding_date: string | null
          wedding_location: string | null
        }
        Insert: {
          created_at?: string
          full_name: string
          guest_count?: number | null
          id?: string
          is_demo?: boolean
          notes?: string | null
          owner_id?: string
          phone?: string | null
          photo_url?: string | null
          trial_date?: string | null
          type?: Database["public"]["Enums"]["client_type"]
          updated_at?: string
          wedding_date?: string | null
          wedding_location?: string | null
        }
        Update: {
          created_at?: string
          full_name?: string
          guest_count?: number | null
          id?: string
          is_demo?: boolean
          notes?: string | null
          owner_id?: string
          phone?: string | null
          photo_url?: string | null
          trial_date?: string | null
          type?: Database["public"]["Enums"]["client_type"]
          updated_at?: string
          wedding_date?: string | null
          wedding_location?: string | null
        }
        Relationships: []
      }
      inspiration_photos: {
        Row: {
          category: string
          created_at: string
          id: string
          image_url: string
          is_demo: boolean
          owner_id: string
          storage_path: string | null
          title: string | null
        }
        Insert: {
          category?: string
          created_at?: string
          id?: string
          image_url: string
          is_demo?: boolean
          owner_id?: string
          storage_path?: string | null
          title?: string | null
        }
        Update: {
          category?: string
          created_at?: string
          id?: string
          image_url?: string
          is_demo?: boolean
          owner_id?: string
          storage_path?: string | null
          title?: string | null
        }
        Relationships: []
      }
      payments: {
        Row: {
          amount: number
          appointment_id: string | null
          client_id: string | null
          created_at: string
          id: string
          is_demo: boolean
          notes: string | null
          owner_id: string
          payment_date: string
          payment_type: Database["public"]["Enums"]["payment_type"]
        }
        Insert: {
          amount?: number
          appointment_id?: string | null
          client_id?: string | null
          created_at?: string
          id?: string
          is_demo?: boolean
          notes?: string | null
          owner_id?: string
          payment_date?: string
          payment_type?: Database["public"]["Enums"]["payment_type"]
        }
        Update: {
          amount?: number
          appointment_id?: string | null
          client_id?: string | null
          created_at?: string
          id?: string
          is_demo?: boolean
          notes?: string | null
          owner_id?: string
          payment_date?: string
          payment_type?: Database["public"]["Enums"]["payment_type"]
        }
        Relationships: [
          {
            foreignKeyName: "payments_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          email: string | null
          full_name: string | null
          id: string
        }
        Insert: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
        }
        Update: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
        }
        Relationships: []
      }
      salon_settings: {
        Row: {
          address: string | null
          created_at: string
          id: string
          instagram: string | null
          logo_url: string | null
          owner_id: string
          phone: string | null
          reminders_enabled: boolean
          salon_name: string
          updated_at: string
        }
        Insert: {
          address?: string | null
          created_at?: string
          id?: string
          instagram?: string | null
          logo_url?: string | null
          owner_id?: string
          phone?: string | null
          reminders_enabled?: boolean
          salon_name?: string
          updated_at?: string
        }
        Update: {
          address?: string | null
          created_at?: string
          id?: string
          instagram?: string | null
          logo_url?: string | null
          owner_id?: string
          phone?: string | null
          reminders_enabled?: boolean
          salon_name?: string
          updated_at?: string
        }
        Relationships: []
      }
      services: {
        Row: {
          active: boolean
          created_at: string
          duration_minutes: number
          id: string
          is_demo: boolean
          name: string
          owner_id: string
          price: number
          updated_at: string
        }
        Insert: {
          active?: boolean
          created_at?: string
          duration_minutes?: number
          id?: string
          is_demo?: boolean
          name: string
          owner_id?: string
          price?: number
          updated_at?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          duration_minutes?: number
          id?: string
          is_demo?: boolean
          name?: string
          owner_id?: string
          price?: number
          updated_at?: string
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
      appointment_status:
        | "en_attente"
        | "confirme"
        | "en_cours"
        | "termine"
        | "annule"
        | "no_show"
      client_type: "mariee" | "invitee"
      payment_type: "acompte" | "paiement_complet"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      appointment_status: [
        "en_attente",
        "confirme",
        "en_cours",
        "termine",
        "annule",
        "no_show",
      ],
      client_type: ["mariee", "invitee"],
      payment_type: ["acompte", "paiement_complet"],
    },
  },
} as const
