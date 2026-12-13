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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      alert_settings: {
        Row: {
          alert_email: string | null
          alert_on_intakes: boolean
          alert_on_reports: boolean
          alerts_enabled: boolean
          id: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          alert_email?: string | null
          alert_on_intakes?: boolean
          alert_on_reports?: boolean
          alerts_enabled?: boolean
          id?: number
          updated_at?: string
        }
        Update: {
          alert_email?: string | null
          alert_on_intakes?: boolean
          alert_on_reports?: boolean
          alerts_enabled?: boolean
          id?: number
          updated_at?: string
        }
        Relationships: []
      }
      announcements: {
        Row: {
          body: string | null
          created_at: string
          created_by: string | null
          file_type: string | null
          file_url: string | null
          id: string
          title: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          created_at?: string
          created_by?: string | null
          file_type?: string | null
          file_url?: string | null
          id?: string
          title: string
        }
        Update: {
          body?: string | null
          created_at?: string
          created_by?: string | null
          file_type?: string | null
          file_url?: string | null
          id?: string
          title?: string
        }
        Relationships: []
      }
      intake_submissions: {
        Row: {
          address: string | null
          admin_notes: string | null
          appointment_at: string | null
          consent: boolean
          contact_method: string | null
          created_at: string
          date_of_birth: string | null
          diagnosis: string | null
          email: string | null
          emergency_name: string | null
          emergency_phone: string | null
          emergency_relationship: string | null
          full_name: string
          gender: string | null
          guardian_email: string | null
          guardian_name: string | null
          guardian_phone: string | null
          guardian_relationship: string | null
          id: string
          location_format: string | null
          main_reason: string
          phone: string
          preferred_name: string | null
          preferred_times: string | null
          referral_source: string | null
          school_workplace: string | null
          signature_name: string | null
          status: string
          support_areas: string[]
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          admin_notes?: string | null
          appointment_at?: string | null
          consent?: boolean
          contact_method?: string | null
          created_at?: string
          date_of_birth?: string | null
          diagnosis?: string | null
          email?: string | null
          emergency_name?: string | null
          emergency_phone?: string | null
          emergency_relationship?: string | null
          full_name: string
          gender?: string | null
          guardian_email?: string | null
          guardian_name?: string | null
          guardian_phone?: string | null
          guardian_relationship?: string | null
          id?: string
          location_format?: string | null
          main_reason: string
          phone: string
          preferred_name?: string | null
          preferred_times?: string | null
          referral_source?: string | null
          school_workplace?: string | null
          signature_name?: string | null
          status?: string
          support_areas?: string[]
        }
        Update: {
          address?: string | null
          admin_notes?: string | null
          appointment_at?: string | null
          consent?: boolean
          contact_method?: string | null
          created_at?: string
          date_of_birth?: string | null
          diagnosis?: string | null
          email?: string | null
          emergency_name?: string | null
          emergency_phone?: string | null
          emergency_relationship?: string | null
          full_name?: string
          gender?: string | null
          guardian_email?: string | null
          guardian_name?: string | null
          guardian_phone?: string | null
          guardian_relationship?: string | null
          id?: string
          location_format?: string | null
          main_reason?: string
          phone?: string
          preferred_name?: string | null
          preferred_times?: string | null
          referral_source?: string | null
          school_workplace?: string | null
          signature_name?: string | null
          status?: string
          support_areas?: string[]
        }
        Relationships: []
      }
      patients: {
        Row: {
          address: string | null
          allergies: string | null
          assessment: string | null
          created_at: string
          created_by: string
          date_of_birth: string | null
          diagnosis: string | null
          emergency_contact: string | null
          follow_up_date: string | null
          full_name: string
          gender: string | null
          guardian_name: string | null
          guardian_phone: string | null
          id: string
          medical_history: string | null
          medications: string | null
          notes: string | null
          phone: string | null
          services: string[]
          status: string
          symptoms: string | null
          treatment_goals: string | null
          treatment_plan: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          allergies?: string | null
          assessment?: string | null
          created_at?: string
          created_by?: string
          date_of_birth?: string | null
          diagnosis?: string | null
          emergency_contact?: string | null
          follow_up_date?: string | null
          full_name: string
          gender?: string | null
          guardian_name?: string | null
          guardian_phone?: string | null
          id?: string
          medical_history?: string | null
          medications?: string | null
          notes?: string | null
          phone?: string | null
          services?: string[]
          status?: string
          symptoms?: string | null
          treatment_goals?: string | null
          treatment_plan?: string | null
        }
        Update: {
          address?: string | null
          allergies?: string | null
          assessment?: string | null
          created_at?: string
          created_by?: string
          date_of_birth?: string | null
          diagnosis?: string | null
          emergency_contact?: string | null
          follow_up_date?: string | null
          full_name?: string
          gender?: string | null
          guardian_name?: string | null
          guardian_phone?: string | null
          id?: string
          medical_history?: string | null
          medications?: string | null
          notes?: string | null
          phone?: string | null
          services?: string[]
          status?: string
          symptoms?: string | null
          treatment_goals?: string | null
          treatment_plan?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          job_title: string | null
          license_number: string | null
          phone: string | null
          photo_url: string | null
          qualifications: string | null
          specialty: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
          job_title?: string | null
          license_number?: string | null
          phone?: string | null
          photo_url?: string | null
          qualifications?: string | null
          specialty?: string | null
        }
        Update: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          job_title?: string | null
          license_number?: string | null
          phone?: string | null
          photo_url?: string | null
          qualifications?: string | null
          specialty?: string | null
        }
        Relationships: []
      }
      reports: {
        Row: {
          admin_feedback: string | null
          author_id: string
          content: string
          created_at: string
          id: string
          patient_id: string | null
          priority: string
          report_type: string
          reviewed_at: string | null
          status: string
          title: string
        }
        ComputedFields: never
        Insert: {
          admin_feedback?: string | null
          author_id?: string
          content: string
          created_at?: string
          id?: string
          patient_id?: string | null
          priority?: string
          report_type: string
          reviewed_at?: string | null
          status?: string
          title: string
        }
        Update: {
          admin_feedback?: string | null
          author_id?: string
          content?: string
          created_at?: string
          id?: string
          patient_id?: string | null
          priority?: string
          report_type?: string
          reviewed_at?: string | null
          status?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "reports_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
        ]
      }
      staff_codes: {
        Row: {
          attempts: number
          code_hash: string
          created_at: string
          created_by: string
          email: string
          expires_at: string
          id: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          code_hash: string
          created_at?: string
          created_by?: string
          email: string
          expires_at: string
          id?: string
          used_at?: string | null
        }
        Update: {
          attempts?: number
          code_hash?: string
          created_at?: string
          created_by?: string
          email?: string
          expires_at?: string
          id?: string
          used_at?: string | null
        }
        Relationships: []
      }
      staff_messages: {
        Row: {
          body: string
          created_at: string
          id: string
          recipient_id: string | null
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          recipient_id?: string | null
          sender_id?: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          recipient_id?: string | null
          sender_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_team: { Args: { _user_id: string }; Returns: boolean }
    }
    Enums: {
      app_role: "admin" | "staff"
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
      app_role: ["admin", "staff"],
    },
  },
} as const
