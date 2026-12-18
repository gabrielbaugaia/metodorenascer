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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      account_deletion_requests: {
        Row: {
          completed_at: string | null
          email: string | null
          full_name: string | null
          had_active_plan: boolean
          id: string
          note: string | null
          requested_at: string
          source: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          email?: string | null
          full_name?: string | null
          had_active_plan?: boolean
          id?: string
          note?: string | null
          requested_at?: string
          source?: string
          status?: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          email?: string | null
          full_name?: string | null
          had_active_plan?: boolean
          id?: string
          note?: string | null
          requested_at?: string
          source?: string
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      achievement_types: {
        Row: {
          category: string
          created_at: string | null
          description: string
          icon: string
          id: string
          name: string
          points: number
          requirement_value: number
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string | null
          description: string
          icon: string
          id: string
          name: string
          points?: number
          requirement_value?: number
        }
        Update: {
          category?: string
          created_at?: string | null
          description?: string
          icon?: string
          id?: string
          name?: string
          points?: number
          requirement_value?: number
        }
        Relationships: []
      }
      active_workout_sessions: {
        Row: {
          created_at: string
          ended_at: string | null
          feedback: Json | null
          id: string
          last_seen_at: string | null
          started_at: string
          status: string
          total_duration_seconds: number | null
          user_id: string
          workout_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          ended_at?: string | null
          feedback?: Json | null
          id?: string
          last_seen_at?: string | null
          started_at?: string
          status?: string
          total_duration_seconds?: number | null
          user_id: string
          workout_name: string
        }
        Update: {
          created_at?: string
          ended_at?: string | null
          feedback?: Json | null
          id?: string
          last_seen_at?: string | null
          started_at?: string
          status?: string
          total_duration_seconds?: number | null
          user_id?: string
          workout_name?: string
        }
        Relationships: []
      }
      adaptive_challenges: {
        Row: {
          challenge_type: string
          completed_at: string | null
          id: string
          status: string
          unlocked_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          challenge_type: string
          completed_at?: string | null
          id?: string
          status?: string
          unlocked_at?: string
          user_id: string
        }
        Update: {
          challenge_type?: string
          completed_at?: string | null
          id?: string
          status?: string
          unlocked_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "adaptive_challenges_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      admin_support_alerts: {
        Row: {
          alert_type: string
          conversa_id: string | null
          created_at: string
          id: string
          is_read: boolean
          keywords_detected: string[] | null
          message_preview: string | null
          read_at: string | null
          urgency_level: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          alert_type?: string
          conversa_id?: string | null
          created_at?: string
          id?: string
          is_read?: boolean
          keywords_detected?: string[] | null
          message_preview?: string | null
          read_at?: string | null
          urgency_level?: string
          user_id: string
        }
        Update: {
          alert_type?: string
          conversa_id?: string | null
          created_at?: string
          id?: string
          is_read?: boolean
          keywords_detected?: string[] | null
          message_preview?: string | null
          read_at?: string | null
          urgency_level?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "admin_support_alerts_conversa_id_fkey"
            columns: ["conversa_id"]
            isOneToOne: false
            referencedRelation: "conversas"
            referencedColumns: ["id"]
          },
        ]
      }
      anamnese_tokens: {
        Row: {
          created_at: string | null
          created_by: string
          expires_at: string
          id: string
          token: string
          used_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          created_by: string
          expires_at: string
          id?: string
          token: string
          used_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          created_by?: string
          expires_at?: string
          id?: string
          token?: string
          used_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      asaas_customers: {
        Row: {
          asaas_customer_id: string
          created_at: string
          email: string
          environment: string
          id: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          asaas_customer_id: string
          created_at?: string
          email: string
          environment?: string
          id?: string
          user_id?: string | null
        }
        Update: {
          asaas_customer_id?: string
          created_at?: string
          email?: string
          environment?: string
          id?: string
          user_id?: string | null
        }
        Relationships: []
      }
      asaas_payment_events: {
        Row: {
          asaas_payment_id: string | null
          asaas_subscription_id: string | null
          error: string | null
          event_id: string
          event_type: string
          id: string
          payload: NonNullable<Json>
          processed: boolean
          received_at: string
        }
        ComputedFields: never
        Insert: {
          asaas_payment_id?: string | null
          asaas_subscription_id?: string | null
          error?: string | null
          event_id: string
          event_type: string
          id?: string
          payload: NonNullable<Json>
          processed?: boolean
          received_at?: string
        }
        Update: {
          asaas_payment_id?: string | null
          asaas_subscription_id?: string | null
          error?: string | null
          event_id?: string
          event_type?: string
          id?: string
          payload?: NonNullable<Json>
          processed?: boolean
          received_at?: string
        }
        Relationships: []
      }
      asaas_payment_orders: {
        Row: {
          asaas_payment_id: string | null
          asaas_subscription_id: string | null
          billing_type: string
          created_at: string
          due_date: string | null
          email: string
          environment: string
          id: string
          idempotency_key: string
          invoice_url: string | null
          paid_at: string | null
          plan_slug: string
          status: string
          updated_at: string
          user_id: string | null
          value_cents: number
        }
        ComputedFields: never
        Insert: {
          asaas_payment_id?: string | null
          asaas_subscription_id?: string | null
          billing_type: string
          created_at?: string
          due_date?: string | null
          email: string
          environment?: string
          id?: string
          idempotency_key: string
          invoice_url?: string | null
          paid_at?: string | null
          plan_slug: string
          status?: string
          updated_at?: string
          user_id?: string | null
          value_cents: number
        }
        Update: {
          asaas_payment_id?: string | null
          asaas_subscription_id?: string | null
          billing_type?: string
          created_at?: string
          due_date?: string | null
          email?: string
          environment?: string
          id?: string
          idempotency_key?: string
          invoice_url?: string | null
          paid_at?: string | null
          plan_slug?: string
          status?: string
          updated_at?: string
          user_id?: string | null
          value_cents?: number
        }
        Relationships: []
      }
      asaas_subscriptions: {
        Row: {
          asaas_customer_id: string
          asaas_subscription_id: string | null
          canceled_at: string | null
          created_at: string
          cycle: string
          email: string
          environment: string
          id: string
          next_due_date: string | null
          paid_until: string | null
          plan_name: string
          plan_slug: string
          status: string
          updated_at: string
          user_id: string | null
          value_cents: number
        }
        ComputedFields: never
        Insert: {
          asaas_customer_id: string
          asaas_subscription_id?: string | null
          canceled_at?: string | null
          created_at?: string
          cycle?: string
          email: string
          environment?: string
          id?: string
          next_due_date?: string | null
          paid_until?: string | null
          plan_name: string
          plan_slug: string
          status?: string
          updated_at?: string
          user_id?: string | null
          value_cents: number
        }
        Update: {
          asaas_customer_id?: string
          asaas_subscription_id?: string | null
          canceled_at?: string | null
          created_at?: string
          cycle?: string
          email?: string
          environment?: string
          id?: string
          next_due_date?: string | null
          paid_until?: string | null
          plan_name?: string
          plan_slug?: string
          status?: string
          updated_at?: string
          user_id?: string | null
          value_cents?: number
        }
        Relationships: []
      }
      automated_messages: {
        Row: {
          cooldown_days: number | null
          created_at: string
          id: string
          is_active: boolean | null
          is_custom: boolean | null
          message_content: string
          message_title: string
          min_days_since_signup: number | null
          schedule_recurring: string | null
          schedule_type: string | null
          scheduled_at: string | null
          target_audience: Json | null
          trigger_type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cooldown_days?: number | null
          created_at?: string
          id?: string
          is_active?: boolean | null
          is_custom?: boolean | null
          message_content: string
          message_title: string
          min_days_since_signup?: number | null
          schedule_recurring?: string | null
          schedule_type?: string | null
          scheduled_at?: string | null
          target_audience?: Json | null
          trigger_type: string
          updated_at?: string
        }
        Update: {
          cooldown_days?: number | null
          created_at?: string
          id?: string
          is_active?: boolean | null
          is_custom?: boolean | null
          message_content?: string
          message_title?: string
          min_days_since_signup?: number | null
          schedule_recurring?: string | null
          schedule_type?: string | null
          scheduled_at?: string | null
          target_audience?: Json | null
          trigger_type?: string
          updated_at?: string
        }
        Relationships: []
      }
      badges: {
        Row: {
          badge_name: string
          badge_type: string
          earned_at: string | null
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          badge_name: string
          badge_type: string
          earned_at?: string | null
          id?: string
          user_id: string
        }
        Update: {
          badge_name?: string
          badge_type?: string
          earned_at?: string | null
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      behavior_profiles: {
        Row: {
          computed_at: string
          confidence_score: number
          id: string
          metrics_snapshot: NonNullable<Json>
          profile_type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          computed_at?: string
          confidence_score?: number
          id?: string
          metrics_snapshot?: NonNullable<Json>
          profile_type?: string
          user_id: string
        }
        Update: {
          computed_at?: string
          confidence_score?: number
          id?: string
          metrics_snapshot?: NonNullable<Json>
          profile_type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "behavior_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      blog_leads: {
        Row: {
          city: string | null
          created_at: string
          document_downloaded: string | null
          email: string
          id: string
          name: string
          phone: string | null
          post_id: string | null
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          created_at?: string
          document_downloaded?: string | null
          email: string
          id?: string
          name: string
          phone?: string | null
          post_id?: string | null
        }
        Update: {
          city?: string | null
          created_at?: string
          document_downloaded?: string | null
          email?: string
          id?: string
          name?: string
          phone?: string | null
          post_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "blog_leads_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "blog_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      blog_posts: {
        Row: {
          author_id: string | null
          category: string | null
          content: NonNullable<Json>
          cover_image_url: string | null
          created_at: string
          enable_lead_capture: boolean | null
          excerpt: string | null
          id: string
          lead_capture_description: string | null
          lead_capture_title: string | null
          lead_cta_text: string | null
          lead_document_url: string | null
          meta_description: string | null
          meta_title: string | null
          published_at: string | null
          slug: string
          status: string
          title: string
          updated_at: string
          views_count: number | null
        }
        ComputedFields: never
        Insert: {
          author_id?: string | null
          category?: string | null
          content?: NonNullable<Json>
          cover_image_url?: string | null
          created_at?: string
          enable_lead_capture?: boolean | null
          excerpt?: string | null
          id?: string
          lead_capture_description?: string | null
          lead_capture_title?: string | null
          lead_cta_text?: string | null
          lead_document_url?: string | null
          meta_description?: string | null
          meta_title?: string | null
          published_at?: string | null
          slug: string
          status?: string
          title: string
          updated_at?: string
          views_count?: number | null
        }
        Update: {
          author_id?: string | null
          category?: string | null
          content?: NonNullable<Json>
          cover_image_url?: string | null
          created_at?: string
          enable_lead_capture?: boolean | null
          excerpt?: string | null
          id?: string
          lead_capture_description?: string | null
          lead_capture_title?: string | null
          lead_cta_text?: string | null
          lead_document_url?: string | null
          meta_description?: string | null
          meta_title?: string | null
          published_at?: string | null
          slug?: string
          status?: string
          title?: string
          updated_at?: string
          views_count?: number | null
        }
        Relationships: []
      }
      body_assessments: {
        Row: {
          arm_circumference_cm: number | null
          assessed_at: string
          bmi: number | null
          bmr_kcal: number | null
          body_age: number | null
          body_fat_pct: number | null
          body_type: string | null
          bone_mass_kg: number | null
          created_at: string
          diet_suggestions: Json | null
          exercise_suggestions: Json | null
          fat_mass_kg: number | null
          height: number | null
          hip_cm: number | null
          hydration_pct: number | null
          id: string
          leg_length_cm: number | null
          muscle_mass_kg: number | null
          muscle_pct: number | null
          postural_analysis: Json | null
          protein_pct: number | null
          raw_data: Json | null
          segment_analysis: Json | null
          shoulder_width_cm: number | null
          source_name: string | null
          source_url: string | null
          subcutaneous_fat_pct: number | null
          thigh_circumference_cm: number | null
          trunk_length_cm: number | null
          updated_at: string
          user_id: string
          visceral_fat: number | null
          waist_cm: number | null
          waist_hip_ratio: number | null
          weight: number | null
          wingspan_cm: number | null
        }
        ComputedFields: never
        Insert: {
          arm_circumference_cm?: number | null
          assessed_at?: string
          bmi?: number | null
          bmr_kcal?: number | null
          body_age?: number | null
          body_fat_pct?: number | null
          body_type?: string | null
          bone_mass_kg?: number | null
          created_at?: string
          diet_suggestions?: Json | null
          exercise_suggestions?: Json | null
          fat_mass_kg?: number | null
          height?: number | null
          hip_cm?: number | null
          hydration_pct?: number | null
          id?: string
          leg_length_cm?: number | null
          muscle_mass_kg?: number | null
          muscle_pct?: number | null
          postural_analysis?: Json | null
          protein_pct?: number | null
          raw_data?: Json | null
          segment_analysis?: Json | null
          shoulder_width_cm?: number | null
          source_name?: string | null
          source_url?: string | null
          subcutaneous_fat_pct?: number | null
          thigh_circumference_cm?: number | null
          trunk_length_cm?: number | null
          updated_at?: string
          user_id: string
          visceral_fat?: number | null
          waist_cm?: number | null
          waist_hip_ratio?: number | null
          weight?: number | null
          wingspan_cm?: number | null
        }
        Update: {
          arm_circumference_cm?: number | null
          assessed_at?: string
          bmi?: number | null
          bmr_kcal?: number | null
          body_age?: number | null
          body_fat_pct?: number | null
          body_type?: string | null
          bone_mass_kg?: number | null
          created_at?: string
          diet_suggestions?: Json | null
          exercise_suggestions?: Json | null
          fat_mass_kg?: number | null
          height?: number | null
          hip_cm?: number | null
          hydration_pct?: number | null
          id?: string
          leg_length_cm?: number | null
          muscle_mass_kg?: number | null
          muscle_pct?: number | null
          postural_analysis?: Json | null
          protein_pct?: number | null
          raw_data?: Json | null
          segment_analysis?: Json | null
          shoulder_width_cm?: number | null
          source_name?: string | null
          source_url?: string | null
          subcutaneous_fat_pct?: number | null
          thigh_circumference_cm?: number | null
          trunk_length_cm?: number | null
          updated_at?: string
          user_id?: string
          visceral_fat?: number | null
          waist_cm?: number | null
          waist_hip_ratio?: number | null
          weight?: number | null
          wingspan_cm?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "body_assessments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      cardio_sessions: {
        Row: {
          avg_hr_bpm: number | null
          calories_burned: number | null
          cardio_type: string
          created_at: string
          distance_km: number | null
          duration_minutes: number | null
          fasting: boolean
          fitness_screenshot_url: string | null
          id: string
          max_hr_bpm: number | null
          notes: string | null
          session_date: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          avg_hr_bpm?: number | null
          calories_burned?: number | null
          cardio_type?: string
          created_at?: string
          distance_km?: number | null
          duration_minutes?: number | null
          fasting?: boolean
          fitness_screenshot_url?: string | null
          id?: string
          max_hr_bpm?: number | null
          notes?: string | null
          session_date?: string
          user_id: string
        }
        Update: {
          avg_hr_bpm?: number | null
          calories_burned?: number | null
          cardio_type?: string
          created_at?: string
          distance_km?: number | null
          duration_minutes?: number | null
          fasting?: boolean
          fitness_screenshot_url?: string | null
          id?: string
          max_hr_bpm?: number | null
          notes?: string | null
          session_date?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cardio_sessions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      checkins: {
        Row: {
          ai_analysis: string | null
          created_at: string | null
          data_checkin: string | null
          foto_url: string | null
          id: string
          medidas: Json | null
          notas: string | null
          peso_atual: number | null
          semana_numero: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ai_analysis?: string | null
          created_at?: string | null
          data_checkin?: string | null
          foto_url?: string | null
          id?: string
          medidas?: Json | null
          notas?: string | null
          peso_atual?: number | null
          semana_numero?: number | null
          user_id: string
        }
        Update: {
          ai_analysis?: string | null
          created_at?: string | null
          data_checkin?: string | null
          foto_url?: string | null
          id?: string
          medidas?: Json | null
          notas?: string | null
          peso_atual?: number | null
          semana_numero?: number | null
          user_id?: string
        }
        Relationships: []
      }
      client_documents: {
        Row: {
          category: string
          created_at: string
          created_by: string | null
          document_date: string | null
          error_message: string | null
          extracted_data: Json | null
          extracted_summary: string | null
          id: string
          mime_type: string
          profile_applied_at: string | null
          reviewed_profile: NonNullable<Json>
          reviewed_summary: string | null
          status: string
          storage_path: string
          title: string
          updated_at: string
          use_in_protocol: boolean
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          created_by?: string | null
          document_date?: string | null
          error_message?: string | null
          extracted_data?: Json | null
          extracted_summary?: string | null
          id?: string
          mime_type: string
          profile_applied_at?: string | null
          reviewed_profile?: NonNullable<Json>
          reviewed_summary?: string | null
          status?: string
          storage_path: string
          title: string
          updated_at?: string
          use_in_protocol?: boolean
          user_id: string
        }
        Update: {
          category?: string
          created_at?: string
          created_by?: string | null
          document_date?: string | null
          error_message?: string | null
          extracted_data?: Json | null
          extracted_summary?: string | null
          id?: string
          mime_type?: string
          profile_applied_at?: string | null
          reviewed_profile?: NonNullable<Json>
          reviewed_summary?: string | null
          status?: string
          storage_path?: string
          title?: string
          updated_at?: string
          use_in_protocol?: boolean
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "client_documents_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      commercial_plans: {
        Row: {
          created_at: string | null
          description: string | null
          features: Json | null
          id: string
          is_active: boolean | null
          is_popular: boolean | null
          modules_access: NonNullable<Json>
          name: string
          period_months: number | null
          price_cents: number
          slug: string
          sort_order: number | null
          stripe_price_id: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          description?: string | null
          features?: Json | null
          id?: string
          is_active?: boolean | null
          is_popular?: boolean | null
          modules_access?: NonNullable<Json>
          name: string
          period_months?: number | null
          price_cents: number
          slug: string
          sort_order?: number | null
          stripe_price_id?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          features?: Json | null
          id?: string
          is_active?: boolean | null
          is_popular?: boolean | null
          modules_access?: NonNullable<Json>
          name?: string
          period_months?: number | null
          price_cents?: number
          slug?: string
          sort_order?: number | null
          stripe_price_id?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      conversas: {
        Row: {
          created_at: string | null
          id: string
          mensagens: NonNullable<Json>
          status: string | null
          tipo: string | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          mensagens?: NonNullable<Json>
          status?: string | null
          tipo?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          mensagens?: NonNullable<Json>
          status?: string | null
          tipo?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      daily_activity: {
        Row: {
          active_calories: number | null
          active_minutes: number | null
          created_at: string | null
          date: string
          distance_m: number | null
          id: string
          last_synced_at: string | null
          source: Database["public"]["Enums"]["health_source"]
          steps: number | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          active_calories?: number | null
          active_minutes?: number | null
          created_at?: string | null
          date: string
          distance_m?: number | null
          id?: string
          last_synced_at?: string | null
          source: Database["public"]["Enums"]["health_source"]
          steps?: number | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          active_calories?: number | null
          active_minutes?: number | null
          created_at?: string | null
          date?: string
          distance_m?: number | null
          id?: string
          last_synced_at?: string | null
          source?: Database["public"]["Enums"]["health_source"]
          steps?: number | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "daily_activity_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      daily_nutrition_targets: {
        Row: {
          calories_target: number
          carbs_target_g: number
          fat_target_g: number
          id: string
          protein_target_g: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          calories_target?: number
          carbs_target_g?: number
          fat_target_g?: number
          id?: string
          protein_target_g?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          calories_target?: number
          carbs_target_g?: number
          fat_target_g?: number
          id?: string
          protein_target_g?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "daily_nutrition_targets_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      ecg_records: {
        Row: {
          classification: string | null
          created_at: string | null
          file_url: string
          heart_rate_bpm: number | null
          id: string
          notes: string | null
          recorded_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          classification?: string | null
          created_at?: string | null
          file_url: string
          heart_rate_bpm?: number | null
          id?: string
          notes?: string | null
          recorded_at?: string
          user_id: string
        }
        Update: {
          classification?: string | null
          created_at?: string | null
          file_url?: string
          heart_rate_bpm?: number | null
          id?: string
          notes?: string | null
          recorded_at?: string
          user_id?: string
        }
        Relationships: []
      }
      engagement_summary: {
        Row: {
          id: string
          logins_last_30d: number | null
          mindset_tasks_completed_last_30d: number | null
          protocols_generated_last_30d: number | null
          status_engagement: string | null
          updated_at: string | null
          user_id: string
          workouts_completed_last_30d: number | null
        }
        ComputedFields: never
        Insert: {
          id?: string
          logins_last_30d?: number | null
          mindset_tasks_completed_last_30d?: number | null
          protocols_generated_last_30d?: number | null
          status_engagement?: string | null
          updated_at?: string | null
          user_id: string
          workouts_completed_last_30d?: number | null
        }
        Update: {
          id?: string
          logins_last_30d?: number | null
          mindset_tasks_completed_last_30d?: number | null
          protocols_generated_last_30d?: number | null
          status_engagement?: string | null
          updated_at?: string | null
          user_id?: string
          workouts_completed_last_30d?: number | null
        }
        Relationships: []
      }
      entitlements: {
        Row: {
          access_level: string
          id: string
          override_expires_at: string | null
          override_level: string | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          access_level?: string
          id?: string
          override_expires_at?: string | null
          override_level?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          access_level?: string
          id?: string
          override_expires_at?: string | null
          override_level?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "entitlements_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          created_at: string
          event_name: string
          id: string
          metadata: Json | null
          page_name: string | null
          session_id: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_name: string
          id?: string
          metadata?: Json | null
          page_name?: string | null
          session_id?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          event_name?: string
          id?: string
          metadata?: Json | null
          page_name?: string | null
          session_id?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      exercise_gifs: {
        Row: {
          api_source: string | null
          body_parts: string[] | null
          created_at: string
          equipments: string[] | null
          exercise_db_id: string | null
          exercise_name_en: string
          exercise_name_pt: string
          gif_url: string | null
          id: string
          instructions: string[] | null
          last_checked_at: string | null
          muscle_group: string[]
          secondary_muscles: string[] | null
          status: string
          target_muscles: string[] | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          api_source?: string | null
          body_parts?: string[] | null
          created_at?: string
          equipments?: string[] | null
          exercise_db_id?: string | null
          exercise_name_en: string
          exercise_name_pt: string
          gif_url?: string | null
          id?: string
          instructions?: string[] | null
          last_checked_at?: string | null
          muscle_group: string[]
          secondary_muscles?: string[] | null
          status?: string
          target_muscles?: string[] | null
          updated_at?: string
        }
        Update: {
          api_source?: string | null
          body_parts?: string[] | null
          created_at?: string
          equipments?: string[] | null
          exercise_db_id?: string | null
          exercise_name_en?: string
          exercise_name_pt?: string
          gif_url?: string | null
          id?: string
          instructions?: string[] | null
          last_checked_at?: string | null
          muscle_group?: string[]
          secondary_muscles?: string[] | null
          status?: string
          target_muscles?: string[] | null
          updated_at?: string
        }
        Relationships: []
      }
      exercise_videos: {
        Row: {
          created_at: string | null
          difficulty_level: string | null
          environment: string | null
          exercise_name: string
          id: string
          muscle_group: string
          video_url: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          difficulty_level?: string | null
          environment?: string | null
          exercise_name: string
          id?: string
          muscle_group: string
          video_url: string
        }
        Update: {
          created_at?: string | null
          difficulty_level?: string | null
          environment?: string | null
          exercise_name?: string
          id?: string
          muscle_group?: string
          video_url?: string
        }
        Relationships: []
      }
      finance_clients: {
        Row: {
          created_at: string
          id: string
          name: string
          notes: string | null
          owner_id: string
          profile_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          notes?: string | null
          owner_id: string
          profile_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          notes?: string | null
          owner_id?: string
          profile_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "finance_clients_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "finance_clients_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      finance_month_settings: {
        Row: {
          created_at: string
          month: string
          opening_actual_cents: number
          opening_expected_cents: number
          owner_id: string
          savings_goal_cents: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          month: string
          opening_actual_cents?: number
          opening_expected_cents?: number
          owner_id: string
          savings_goal_cents?: number | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          month?: string
          opening_actual_cents?: number
          opening_expected_cents?: number
          owner_id?: string
          savings_goal_cents?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "finance_month_settings_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      finance_savings_boxes: {
        Row: {
          active: boolean
          created_at: string
          id: string
          name: string
          opening_balance_cents: number
          owner_id: string
          target_cents: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          id?: string
          name: string
          opening_balance_cents?: number
          owner_id: string
          target_cents?: number | null
          updated_at?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          id?: string
          name?: string
          opening_balance_cents?: number
          owner_id?: string
          target_cents?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "finance_savings_boxes_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      finance_savings_movements: {
        Row: {
          amount_cents: number
          box_id: string
          created_at: string
          id: string
          kind: string
          movement_date: string
          notes: string | null
          owner_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          box_id: string
          created_at?: string
          id?: string
          kind: string
          movement_date: string
          notes?: string | null
          owner_id: string
          updated_at?: string
        }
        Update: {
          amount_cents?: number
          box_id?: string
          created_at?: string
          id?: string
          kind?: string
          movement_date?: string
          notes?: string | null
          owner_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "finance_savings_movements_box_id_owner_id_fkey"
            columns: ["box_id", "owner_id"]
            isOneToOne: false
            referencedRelation: "finance_savings_boxes"
            referencedColumns: ["id", "owner_id"]
          },
          {
            foreignKeyName: "finance_savings_movements_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      finance_series: {
        Row: {
          active: boolean
          category: string
          client_id: string | null
          created_at: string
          description: string
          due_day: number
          end_month: string | null
          expected_cents: number
          id: string
          kind: string
          notes: string | null
          owner_id: string
          seed_key: string | null
          start_month: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          category: string
          client_id?: string | null
          created_at?: string
          description: string
          due_day: number
          end_month?: string | null
          expected_cents: number
          id?: string
          kind: string
          notes?: string | null
          owner_id: string
          seed_key?: string | null
          start_month: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          category?: string
          client_id?: string | null
          created_at?: string
          description?: string
          due_day?: number
          end_month?: string | null
          expected_cents?: number
          id?: string
          kind?: string
          notes?: string | null
          owner_id?: string
          seed_key?: string | null
          start_month?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "finance_series_client_id_owner_id_fkey"
            columns: ["client_id", "owner_id"]
            isOneToOne: false
            referencedRelation: "finance_clients"
            referencedColumns: ["id", "owner_id"]
          },
          {
            foreignKeyName: "finance_series_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      finance_series_exclusions: {
        Row: {
          created_at: string
          month: string
          owner_id: string
          series_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          month: string
          owner_id: string
          series_id: string
        }
        Update: {
          created_at?: string
          month?: string
          owner_id?: string
          series_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "finance_series_exclusions_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "finance_series_exclusions_series_id_owner_id_fkey"
            columns: ["series_id", "owner_id"]
            isOneToOne: false
            referencedRelation: "finance_series"
            referencedColumns: ["id", "owner_id"]
          },
        ]
      }
      finance_transactions: {
        Row: {
          actual_cents: number | null
          actual_date: string | null
          category: string
          client_id: string | null
          competence_month: string
          created_at: string
          description: string
          due_date: string
          expected_cents: number
          id: string
          kind: string
          notes: string | null
          owner_id: string
          seed_key: string | null
          series_id: string | null
          updated_at: string
          wealth_category: string | null
        }
        ComputedFields: never
        Insert: {
          actual_cents?: number | null
          actual_date?: string | null
          category: string
          client_id?: string | null
          competence_month: string
          created_at?: string
          description: string
          due_date: string
          expected_cents: number
          id?: string
          kind: string
          notes?: string | null
          owner_id: string
          seed_key?: string | null
          series_id?: string | null
          updated_at?: string
          wealth_category?: string | null
        }
        Update: {
          actual_cents?: number | null
          actual_date?: string | null
          category?: string
          client_id?: string | null
          competence_month?: string
          created_at?: string
          description?: string
          due_date?: string
          expected_cents?: number
          id?: string
          kind?: string
          notes?: string | null
          owner_id?: string
          seed_key?: string | null
          series_id?: string | null
          updated_at?: string
          wealth_category?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "finance_transactions_client_id_owner_id_fkey"
            columns: ["client_id", "owner_id"]
            isOneToOne: false
            referencedRelation: "finance_clients"
            referencedColumns: ["id", "owner_id"]
          },
          {
            foreignKeyName: "finance_transactions_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "finance_transactions_series_id_owner_id_fkey"
            columns: ["series_id", "owner_id"]
            isOneToOne: false
            referencedRelation: "finance_series"
            referencedColumns: ["id", "owner_id"]
          },
        ]
      }
      finance_wealth_categories: {
        Row: {
          category: string
          created_at: string
          id: string
          opening_balance_cents: number
          opening_balance_date: string | null
          owner_id: string
          target_cents: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          id?: string
          opening_balance_cents?: number
          opening_balance_date?: string | null
          owner_id: string
          target_cents?: number | null
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          id?: string
          opening_balance_cents?: number
          opening_balance_date?: string | null
          owner_id?: string
          target_cents?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "finance_wealth_categories_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      finance_wealth_movements: {
        Row: {
          amount_cents: number
          category: string
          created_at: string
          id: string
          kind: string
          movement_date: string
          notes: string | null
          owner_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          category: string
          created_at?: string
          id?: string
          kind: string
          movement_date: string
          notes?: string | null
          owner_id: string
          updated_at?: string
        }
        Update: {
          amount_cents?: number
          category?: string
          created_at?: string
          id?: string
          kind?: string
          movement_date?: string
          notes?: string | null
          owner_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "finance_wealth_movements_category_owner_fk"
            columns: ["category", "owner_id"]
            isOneToOne: false
            referencedRelation: "finance_wealth_categories"
            referencedColumns: ["category", "owner_id"]
          },
          {
            foreignKeyName: "finance_wealth_movements_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      finance_wealth_plans: {
        Row: {
          created_at: string
          effective_month: string
          emergency_bps: number
          fixed_costs_bps: number
          id: string
          include_extra_income: boolean
          investments_bps: number
          leisure_bps: number
          owner_id: string
          reference_income_cents: number
          travel_bps: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          effective_month: string
          emergency_bps?: number
          fixed_costs_bps?: number
          id?: string
          include_extra_income?: boolean
          investments_bps?: number
          leisure_bps?: number
          owner_id: string
          reference_income_cents?: number
          travel_bps?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          effective_month?: string
          emergency_bps?: number
          fixed_costs_bps?: number
          id?: string
          include_extra_income?: boolean
          investments_bps?: number
          leisure_bps?: number
          owner_id?: string
          reference_income_cents?: number
          travel_bps?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "finance_wealth_plans_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      food_logs: {
        Row: {
          calories: number
          carbs_g: number
          created_at: string
          date: string
          fat_g: number
          food_name: string
          id: string
          meal_type: string
          portion_size: string
          protein_g: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          calories?: number
          carbs_g?: number
          created_at?: string
          date?: string
          fat_g?: number
          food_name: string
          id?: string
          meal_type: string
          portion_size?: string
          protein_g?: number
          user_id: string
        }
        Update: {
          calories?: number
          carbs_g?: number
          created_at?: string
          date?: string
          fat_g?: number
          food_name?: string
          id?: string
          meal_type?: string
          portion_size?: string
          protein_g?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "food_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      foods_database: {
        Row: {
          calories: number
          carbs_g: number
          category: string
          fat_g: number
          food_name: string
          id: string
          portion_size: string
          protein_g: number
        }
        ComputedFields: never
        Insert: {
          calories?: number
          carbs_g?: number
          category?: string
          fat_g?: number
          food_name: string
          id?: string
          portion_size?: string
          protein_g?: number
        }
        Update: {
          calories?: number
          carbs_g?: number
          category?: string
          fat_g?: number
          food_name?: string
          id?: string
          portion_size?: string
          protein_g?: number
        }
        Relationships: []
      }
      gif_search_queue: {
        Row: {
          attempts: number
          completed_at: string | null
          created_at: string
          error_message: string | null
          exercise_gif_id: string
          exercise_name_en: string
          exercise_name_pt: string
          id: string
          max_attempts: number
          result_gif_url: string | null
          started_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          completed_at?: string | null
          created_at?: string
          error_message?: string | null
          exercise_gif_id: string
          exercise_name_en: string
          exercise_name_pt: string
          id?: string
          max_attempts?: number
          result_gif_url?: string | null
          started_at?: string | null
          status?: string
        }
        Update: {
          attempts?: number
          completed_at?: string | null
          created_at?: string
          error_message?: string | null
          exercise_gif_id?: string
          exercise_name_en?: string
          exercise_name_pt?: string
          id?: string
          max_attempts?: number
          result_gif_url?: string | null
          started_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "gif_search_queue_exercise_gif_id_fkey"
            columns: ["exercise_gif_id"]
            isOneToOne: false
            referencedRelation: "exercise_gifs"
            referencedColumns: ["id"]
          },
        ]
      }
      health_connections: {
        Row: {
          access_token: string | null
          connected_at: string | null
          created_at: string | null
          id: string
          is_active: boolean | null
          last_sync_at: string | null
          refresh_token: string | null
          scopes: string[] | null
          source: Database["public"]["Enums"]["health_source"]
          token_expires_at: string | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          access_token?: string | null
          connected_at?: string | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          last_sync_at?: string | null
          refresh_token?: string | null
          scopes?: string[] | null
          source: Database["public"]["Enums"]["health_source"]
          token_expires_at?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          access_token?: string | null
          connected_at?: string | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          last_sync_at?: string | null
          refresh_token?: string | null
          scopes?: string[] | null
          source?: Database["public"]["Enums"]["health_source"]
          token_expires_at?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "health_connections_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      health_daily: {
        Row: {
          active_calories: number | null
          avg_hr_bpm: number | null
          created_at: string | null
          date: string
          distance_km: number | null
          exercise_minutes: number | null
          hrv_ms: number | null
          id: string
          max_hr: number | null
          min_hr: number | null
          resting_hr: number | null
          sedentary_hr: number | null
          sleep_minutes: number | null
          sleeping_hr: number | null
          sleeping_hrv: number | null
          source: string | null
          standing_hours: number | null
          steps: number | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          active_calories?: number | null
          avg_hr_bpm?: number | null
          created_at?: string | null
          date: string
          distance_km?: number | null
          exercise_minutes?: number | null
          hrv_ms?: number | null
          id?: string
          max_hr?: number | null
          min_hr?: number | null
          resting_hr?: number | null
          sedentary_hr?: number | null
          sleep_minutes?: number | null
          sleeping_hr?: number | null
          sleeping_hrv?: number | null
          source?: string | null
          standing_hours?: number | null
          steps?: number | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          active_calories?: number | null
          avg_hr_bpm?: number | null
          created_at?: string | null
          date?: string
          distance_km?: number | null
          exercise_minutes?: number | null
          hrv_ms?: number | null
          id?: string
          max_hr?: number | null
          min_hr?: number | null
          resting_hr?: number | null
          sedentary_hr?: number | null
          sleep_minutes?: number | null
          sleeping_hr?: number | null
          sleeping_hrv?: number | null
          source?: string | null
          standing_hours?: number | null
          steps?: number | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "health_daily_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      health_goals: {
        Row: {
          created_at: string | null
          daily_active_minutes_goal: number | null
          daily_calories_goal: number | null
          daily_steps_goal: number | null
          id: string
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          daily_active_minutes_goal?: number | null
          daily_calories_goal?: number | null
          daily_steps_goal?: number | null
          id?: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          daily_active_minutes_goal?: number | null
          daily_calories_goal?: number | null
          daily_steps_goal?: number | null
          id?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "health_goals_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      health_workouts: {
        Row: {
          calories: number | null
          created_at: string | null
          end_time: string
          external_id: string | null
          id: string
          source: string | null
          start_time: string
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          calories?: number | null
          created_at?: string | null
          end_time: string
          external_id?: string | null
          id?: string
          source?: string | null
          start_time: string
          type: string
          user_id: string
        }
        Update: {
          calories?: number | null
          created_at?: string | null
          end_time?: string
          external_id?: string | null
          id?: string
          source?: string | null
          start_time?: string
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "health_workouts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      hormonal_compounds: {
        Row: {
          class_name: string
          concentration_reference: string
          created_at: string
          half_life_reference: string
          id: string
          name: string
          route: string
          source_reference: string
        }
        ComputedFields: never
        Insert: {
          class_name?: string
          concentration_reference?: string
          created_at?: string
          half_life_reference?: string
          id?: string
          name: string
          route?: string
          source_reference?: string
        }
        Update: {
          class_name?: string
          concentration_reference?: string
          created_at?: string
          half_life_reference?: string
          id?: string
          name?: string
          route?: string
          source_reference?: string
        }
        Relationships: []
      }
      hyrox_activities: {
        Row: {
          actual_date: string | null
          created_at: string
          difficulty: number | null
          discomfort: string
          distance_km: number | null
          duration_min: number | null
          energy: number | null
          fatigue: number | null
          heart_rate: number | null
          id: string
          kind: string
          notes: string
          pace: string | null
          planned_date: string
          planned_time: string | null
          program_id: string
          recovery: number | null
          rpe: number | null
          set_entries: NonNullable<Json>
          sleep_hours: number | null
          sleep_quality: number | null
          station_entries: NonNullable<Json>
          station_notes: string
          status: string
          updated_at: string
          weight_kg: number | null
          workout_key: string | null
        }
        ComputedFields: never
        Insert: {
          actual_date?: string | null
          created_at?: string
          difficulty?: number | null
          discomfort?: string
          distance_km?: number | null
          duration_min?: number | null
          energy?: number | null
          fatigue?: number | null
          heart_rate?: number | null
          id?: string
          kind: string
          notes?: string
          pace?: string | null
          planned_date: string
          planned_time?: string | null
          program_id: string
          recovery?: number | null
          rpe?: number | null
          set_entries?: NonNullable<Json>
          sleep_hours?: number | null
          sleep_quality?: number | null
          station_entries?: NonNullable<Json>
          station_notes?: string
          status?: string
          updated_at?: string
          weight_kg?: number | null
          workout_key?: string | null
        }
        Update: {
          actual_date?: string | null
          created_at?: string
          difficulty?: number | null
          discomfort?: string
          distance_km?: number | null
          duration_min?: number | null
          energy?: number | null
          fatigue?: number | null
          heart_rate?: number | null
          id?: string
          kind?: string
          notes?: string
          pace?: string | null
          planned_date?: string
          planned_time?: string | null
          program_id?: string
          recovery?: number | null
          rpe?: number | null
          set_entries?: NonNullable<Json>
          sleep_hours?: number | null
          sleep_quality?: number | null
          station_entries?: NonNullable<Json>
          station_notes?: string
          status?: string
          updated_at?: string
          weight_kg?: number | null
          workout_key?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "hyrox_activities_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "hyrox_programs"
            referencedColumns: ["id"]
          },
        ]
      }
      hyrox_activity_audit: {
        Row: {
          activity_id: string
          changed_by: string | null
          created_at: string
          id: string
          program_id: string
          snapshot: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          activity_id: string
          changed_by?: string | null
          created_at?: string
          id?: string
          program_id: string
          snapshot: NonNullable<Json>
        }
        Update: {
          activity_id?: string
          changed_by?: string | null
          created_at?: string
          id?: string
          program_id?: string
          snapshot?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "hyrox_activity_audit_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "hyrox_activities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hyrox_activity_audit_changed_by_fkey"
            columns: ["changed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hyrox_activity_audit_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "hyrox_programs"
            referencedColumns: ["id"]
          },
        ]
      }
      hyrox_coach_notes: {
        Row: {
          body: string
          created_at: string
          created_by: string
          id: string
          program_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          created_by: string
          id?: string
          program_id: string
        }
        Update: {
          body?: string
          created_at?: string
          created_by?: string
          id?: string
          program_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "hyrox_coach_notes_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hyrox_coach_notes_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "hyrox_programs"
            referencedColumns: ["id"]
          },
        ]
      }
      hyrox_documents: {
        Row: {
          author: string
          category: string
          created_at: string
          document_date: string | null
          id: string
          program_id: string
          storage_path: string
          title: string
        }
        ComputedFields: never
        Insert: {
          author: string
          category: string
          created_at?: string
          document_date?: string | null
          id?: string
          program_id: string
          storage_path: string
          title: string
        }
        Update: {
          author?: string
          category?: string
          created_at?: string
          document_date?: string | null
          id?: string
          program_id?: string
          storage_path?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "hyrox_documents_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "hyrox_programs"
            referencedColumns: ["id"]
          },
        ]
      }
      hyrox_programs: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          config: NonNullable<Json>
          consent_at: string
          created_at: string
          created_by: string
          id: string
          start_date: string
          status: string
          supersedes_id: string | null
          title: string
          triage_confirmed_at: string | null
          triage_confirmed_by: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          config?: NonNullable<Json>
          consent_at: string
          created_at?: string
          created_by: string
          id?: string
          start_date: string
          status?: string
          supersedes_id?: string | null
          title: string
          triage_confirmed_at?: string | null
          triage_confirmed_by?: string | null
          user_id: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          config?: NonNullable<Json>
          consent_at?: string
          created_at?: string
          created_by?: string
          id?: string
          start_date?: string
          status?: string
          supersedes_id?: string | null
          title?: string
          triage_confirmed_at?: string | null
          triage_confirmed_by?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "hyrox_programs_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hyrox_programs_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hyrox_programs_supersedes_id_fkey"
            columns: ["supersedes_id"]
            isOneToOne: false
            referencedRelation: "hyrox_programs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hyrox_programs_triage_confirmed_by_fkey"
            columns: ["triage_confirmed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hyrox_programs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      hyrox_reviews: {
        Row: {
          checkpoint: number
          feedback: string
          id: string
          program_id: string
          responses: NonNullable<Json>
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          submitted_at: string | null
        }
        ComputedFields: never
        Insert: {
          checkpoint: number
          feedback?: string
          id?: string
          program_id: string
          responses?: NonNullable<Json>
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          submitted_at?: string | null
        }
        Update: {
          checkpoint?: number
          feedback?: string
          id?: string
          program_id?: string
          responses?: NonNullable<Json>
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          submitted_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "hyrox_reviews_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "hyrox_programs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hyrox_reviews_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      invite_link_claims: {
        Row: {
          created_at: string
          expires_at: string
          id: string
          link_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at: string
          id?: string
          link_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          id?: string
          link_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "invite_link_claims_link_id_fkey"
            columns: ["link_id"]
            isOneToOne: false
            referencedRelation: "invite_links"
            referencedColumns: ["id"]
          },
        ]
      }
      invite_links: {
        Row: {
          access_days: number
          active: boolean
          created_at: string
          id: string
          label: string
          offer_days_before: number
          offer_plan_slug: string
          slot_limit: number
          slug: string
        }
        ComputedFields: never
        Insert: {
          access_days?: number
          active?: boolean
          created_at?: string
          id?: string
          label: string
          offer_days_before?: number
          offer_plan_slug?: string
          slot_limit?: number
          slug: string
        }
        Update: {
          access_days?: number
          active?: boolean
          created_at?: string
          id?: string
          label?: string
          offer_days_before?: number
          offer_plan_slug?: string
          slot_limit?: number
          slug?: string
        }
        Relationships: []
      }
      leads: {
        Row: {
          converted: boolean | null
          created_at: string
          email: string
          id: string
          nome: string
          origem: string | null
          telefone: string
        }
        ComputedFields: never
        Insert: {
          converted?: boolean | null
          created_at?: string
          email: string
          id?: string
          nome: string
          origem?: string | null
          telefone: string
        }
        Update: {
          converted?: boolean | null
          created_at?: string
          email?: string
          id?: string
          nome?: string
          origem?: string | null
          telefone?: string
        }
        Relationships: []
      }
      manual_day_logs: {
        Row: {
          active_calories: number | null
          avg_hr_bpm: number | null
          created_at: string | null
          date: string
          distance_km: number | null
          energy_focus: number | null
          exercise_minutes: number | null
          fitness_screenshot_path: string | null
          fitness_screenshot_path_2: string | null
          fitness_screenshot_path_3: string | null
          fitness_screenshot_path_4: string | null
          fitness_screenshot_path_5: string | null
          fitness_screenshot_path_6: string | null
          fitness_screenshot_path_7: string | null
          hrv_ms: number | null
          id: string
          max_hr: number | null
          min_hr: number | null
          resting_hr: number | null
          rpe: number | null
          sedentary_hr: number | null
          sleep_hours: number | null
          sleeping_hr: number | null
          sleeping_hrv: number | null
          standing_hours: number | null
          steps: number | null
          stress_level: number | null
          trained_today: boolean | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          active_calories?: number | null
          avg_hr_bpm?: number | null
          created_at?: string | null
          date?: string
          distance_km?: number | null
          energy_focus?: number | null
          exercise_minutes?: number | null
          fitness_screenshot_path?: string | null
          fitness_screenshot_path_2?: string | null
          fitness_screenshot_path_3?: string | null
          fitness_screenshot_path_4?: string | null
          fitness_screenshot_path_5?: string | null
          fitness_screenshot_path_6?: string | null
          fitness_screenshot_path_7?: string | null
          hrv_ms?: number | null
          id?: string
          max_hr?: number | null
          min_hr?: number | null
          resting_hr?: number | null
          rpe?: number | null
          sedentary_hr?: number | null
          sleep_hours?: number | null
          sleeping_hr?: number | null
          sleeping_hrv?: number | null
          standing_hours?: number | null
          steps?: number | null
          stress_level?: number | null
          trained_today?: boolean | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          active_calories?: number | null
          avg_hr_bpm?: number | null
          created_at?: string | null
          date?: string
          distance_km?: number | null
          energy_focus?: number | null
          exercise_minutes?: number | null
          fitness_screenshot_path?: string | null
          fitness_screenshot_path_2?: string | null
          fitness_screenshot_path_3?: string | null
          fitness_screenshot_path_4?: string | null
          fitness_screenshot_path_5?: string | null
          fitness_screenshot_path_6?: string | null
          fitness_screenshot_path_7?: string | null
          hrv_ms?: number | null
          id?: string
          max_hr?: number | null
          min_hr?: number | null
          resting_hr?: number | null
          rpe?: number | null
          sedentary_hr?: number | null
          sleep_hours?: number | null
          sleeping_hr?: number | null
          sleeping_hrv?: number | null
          standing_hours?: number | null
          steps?: number | null
          stress_level?: number | null
          trained_today?: boolean | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      mental_wellness_scores: {
        Row: {
          alerts: Json | null
          body_mind_divergence: number | null
          burnout_index: number | null
          compulsion_risk: number | null
          created_at: string | null
          date: string
          id: string
          motivation_trend: number | null
          resilience_index: number | null
          sleep_mood_correlation: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          alerts?: Json | null
          body_mind_divergence?: number | null
          burnout_index?: number | null
          compulsion_risk?: number | null
          created_at?: string | null
          date: string
          id?: string
          motivation_trend?: number | null
          resilience_index?: number | null
          sleep_mood_correlation?: number | null
          user_id: string
        }
        Update: {
          alerts?: Json | null
          body_mind_divergence?: number | null
          burnout_index?: number | null
          compulsion_risk?: number | null
          created_at?: string | null
          date?: string
          id?: string
          motivation_trend?: number | null
          resilience_index?: number | null
          sleep_mood_correlation?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "mental_wellness_scores_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      message_sends: {
        Row: {
          clicked_at: string | null
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          opened_at: string | null
          sent_at: string
          status: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          clicked_at?: string | null
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          opened_at?: string | null
          sent_at?: string
          status?: string | null
          user_id: string
        }
        Update: {
          clicked_at?: string | null
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          opened_at?: string | null
          sent_at?: string
          status?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "message_sends_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "automated_messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "message_sends_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "v_message_metrics"
            referencedColumns: ["message_id"]
          },
        ]
      }
      movement_analysis_access_state: {
        Row: {
          blocked_status: number | null
          id: boolean
          message: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          blocked_status?: number | null
          id?: boolean
          message?: string | null
          updated_at?: string
        }
        Update: {
          blocked_status?: number | null
          id?: boolean
          message?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      movement_assessment_audit: {
        Row: {
          action: string
          actor_id: string | null
          assessment_id: string
          created_at: string
          id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          assessment_id: string
          created_at?: string
          id?: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          assessment_id?: string
          created_at?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "movement_assessment_audit_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "movement_assessment_audit_assessment_id_fkey"
            columns: ["assessment_id"]
            isOneToOne: false
            referencedRelation: "movement_assessments"
            referencedColumns: ["id"]
          },
        ]
      }
      movement_assessment_media: {
        Row: {
          assessment_id: string
          created_at: string
          id: string
          kind: string
          position_key: string
          storage_path: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          assessment_id: string
          created_at?: string
          id?: string
          kind: string
          position_key: string
          storage_path: string
          user_id: string
        }
        Update: {
          assessment_id?: string
          created_at?: string
          id?: string
          kind?: string
          position_key?: string
          storage_path?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "movement_assessment_media_assessment_id_fkey"
            columns: ["assessment_id"]
            isOneToOne: false
            referencedRelation: "movement_assessments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "movement_assessment_media_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      movement_assessments: {
        Row: {
          assessed_at: string
          assessment_type: string
          correction_reason: string | null
          created_at: string
          created_by: string | null
          excluded_exercises: string[]
          findings: NonNullable<Json>
          id: string
          notes: string | null
          published_at: string | null
          published_by: string | null
          report: Json | null
          restrictions: string | null
          reviewed_at: string | null
          root_id: string | null
          status: string
          supersedes_id: string | null
          updated_at: string
          user_id: string
          version: number
        }
        ComputedFields: never
        Insert: {
          assessed_at?: string
          assessment_type?: string
          correction_reason?: string | null
          created_at?: string
          created_by?: string | null
          excluded_exercises?: string[]
          findings?: NonNullable<Json>
          id?: string
          notes?: string | null
          published_at?: string | null
          published_by?: string | null
          report?: Json | null
          restrictions?: string | null
          reviewed_at?: string | null
          root_id?: string | null
          status?: string
          supersedes_id?: string | null
          updated_at?: string
          user_id: string
          version?: number
        }
        Update: {
          assessed_at?: string
          assessment_type?: string
          correction_reason?: string | null
          created_at?: string
          created_by?: string | null
          excluded_exercises?: string[]
          findings?: NonNullable<Json>
          id?: string
          notes?: string | null
          published_at?: string | null
          published_by?: string | null
          report?: Json | null
          restrictions?: string | null
          reviewed_at?: string | null
          root_id?: string | null
          status?: string
          supersedes_id?: string | null
          updated_at?: string
          user_id?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "movement_assessments_published_by_fkey"
            columns: ["published_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "movement_assessments_root_id_fkey"
            columns: ["root_id"]
            isOneToOne: false
            referencedRelation: "movement_assessments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "movement_assessments_supersedes_id_fkey"
            columns: ["supersedes_id"]
            isOneToOne: false
            referencedRelation: "movement_assessments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "movement_assessments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      mqo_clients: {
        Row: {
          attention_points: string | null
          created_at: string
          id: string
          name: string
          objectives: string | null
          profile_id: string | null
          strengths: string | null
          suggested_strategy: string | null
          summary: string | null
          trainer_direction: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attention_points?: string | null
          created_at?: string
          id?: string
          name: string
          objectives?: string | null
          profile_id?: string | null
          strengths?: string | null
          suggested_strategy?: string | null
          summary?: string | null
          trainer_direction?: string | null
          updated_at?: string
        }
        Update: {
          attention_points?: string | null
          created_at?: string
          id?: string
          name?: string
          objectives?: string | null
          profile_id?: string | null
          strengths?: string | null
          suggested_strategy?: string | null
          summary?: string | null
          trainer_direction?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "mqo_clients_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      mqo_materials: {
        Row: {
          client_id: string
          created_at: string
          file_name: string
          file_size: number | null
          file_type: string | null
          file_url: string
          id: string
        }
        ComputedFields: never
        Insert: {
          client_id: string
          created_at?: string
          file_name: string
          file_size?: number | null
          file_type?: string | null
          file_url: string
          id?: string
        }
        Update: {
          client_id?: string
          created_at?: string
          file_name?: string
          file_size?: number | null
          file_type?: string | null
          file_url?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "mqo_materials_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "mqo_clients"
            referencedColumns: ["id"]
          },
        ]
      }
      mqo_protocol_versions: {
        Row: {
          content: NonNullable<Json>
          created_at: string
          id: string
          protocol_id: string
          status: string
          version_number: number
        }
        ComputedFields: never
        Insert: {
          content: NonNullable<Json>
          created_at?: string
          id?: string
          protocol_id: string
          status: string
          version_number: number
        }
        Update: {
          content?: NonNullable<Json>
          created_at?: string
          id?: string
          protocol_id?: string
          status?: string
          version_number?: number
        }
        Relationships: [
          {
            foreignKeyName: "mqo_protocol_versions_protocol_id_fkey"
            columns: ["protocol_id"]
            isOneToOne: false
            referencedRelation: "mqo_protocols"
            referencedColumns: ["id"]
          },
        ]
      }
      mqo_protocols: {
        Row: {
          audit_result: Json | null
          client_id: string
          content: NonNullable<Json>
          created_at: string
          generation_options: Json | null
          id: string
          published_at: string | null
          status: string
          title: string
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          audit_result?: Json | null
          client_id: string
          content?: NonNullable<Json>
          created_at?: string
          generation_options?: Json | null
          id?: string
          published_at?: string | null
          status?: string
          title: string
          type: string
          updated_at?: string
        }
        Update: {
          audit_result?: Json | null
          client_id?: string
          content?: NonNullable<Json>
          created_at?: string
          generation_options?: Json | null
          id?: string
          published_at?: string | null
          status?: string
          title?: string
          type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "mqo_protocols_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "mqo_clients"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_logs: {
        Row: {
          created_at: string
          id: string
          message_content: string | null
          notification_type: string
          sent_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          message_content?: string | null
          notification_type: string
          sent_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          message_content?: string | null
          notification_type?: string
          sent_at?: string
          user_id?: string
        }
        Relationships: []
      }
      notification_preferences: {
        Row: {
          checkin_reminder_enabled: boolean
          created_at: string
          id: string
          inactivity_reminder_enabled: boolean
          protocol_renewal_enabled: boolean
          push_enabled: boolean
          updated_at: string
          user_id: string
          workout_completed_enabled: boolean
          workout_reminder_enabled: boolean
          workout_reminder_time: string
        }
        ComputedFields: never
        Insert: {
          checkin_reminder_enabled?: boolean
          created_at?: string
          id?: string
          inactivity_reminder_enabled?: boolean
          protocol_renewal_enabled?: boolean
          push_enabled?: boolean
          updated_at?: string
          user_id: string
          workout_completed_enabled?: boolean
          workout_reminder_enabled?: boolean
          workout_reminder_time?: string
        }
        Update: {
          checkin_reminder_enabled?: boolean
          created_at?: string
          id?: string
          inactivity_reminder_enabled?: boolean
          protocol_renewal_enabled?: boolean
          push_enabled?: boolean
          updated_at?: string
          user_id?: string
          workout_completed_enabled?: boolean
          workout_reminder_enabled?: boolean
          workout_reminder_time?: string
        }
        Relationships: []
      }
      payment_settings: {
        Row: {
          checkout_provider: string
          grace_days: number
          id: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          checkout_provider?: string
          grace_days?: number
          id?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          checkout_provider?: string
          grace_days?: number
          id?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      pending_logins: {
        Row: {
          created_at: string | null
          expires_at: string | null
          id: string
          session_id: string
          temp_password: string
          used_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          expires_at?: string | null
          id?: string
          session_id: string
          temp_password: string
          used_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          expires_at?: string | null
          id?: string
          session_id?: string
          temp_password?: string
          used_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      photos: {
        Row: {
          created_at: string | null
          id: string
          month_year: string | null
          photo_type: string | null
          photo_url: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          month_year?: string | null
          photo_type?: string | null
          photo_url: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          month_year?: string | null
          photo_type?: string | null
          photo_url?: string
          user_id?: string
        }
        Relationships: []
      }
      physical_assessment_audit: {
        Row: {
          action: string
          actor: string | null
          assessment_id: string
          created_at: string
          details: Json | null
          id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor?: string | null
          assessment_id: string
          created_at?: string
          details?: Json | null
          id?: string
        }
        Update: {
          action?: string
          actor?: string | null
          assessment_id?: string
          created_at?: string
          details?: Json | null
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "physical_assessment_audit_assessment_id_fkey"
            columns: ["assessment_id"]
            isOneToOne: false
            referencedRelation: "physical_assessments"
            referencedColumns: ["id"]
          },
        ]
      }
      physical_assessment_photos: {
        Row: {
          assessment_id: string
          created_at: string
          id: string
          mime_type: string | null
          position: string
          storage_path: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          assessment_id: string
          created_at?: string
          id?: string
          mime_type?: string | null
          position: string
          storage_path: string
          user_id: string
        }
        Update: {
          assessment_id?: string
          created_at?: string
          id?: string
          mime_type?: string | null
          position?: string
          storage_path?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "physical_assessment_photos_assessment_id_fkey"
            columns: ["assessment_id"]
            isOneToOne: false
            referencedRelation: "physical_assessments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "physical_assessment_photos_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      physical_assessments: {
        Row: {
          age_years: number | null
          assessed_at: string
          birth_date: string | null
          calc_method: string | null
          calc_version: string | null
          circumferences: NonNullable<Json>
          correction_reason: string | null
          created_at: string
          created_by: string | null
          height_cm: number | null
          id: string
          notes: string | null
          published_at: string | null
          published_by: string | null
          recommendations: string | null
          results: Json | null
          root_id: string | null
          sex: string | null
          skinfolds: NonNullable<Json>
          status: string
          supersedes_id: string | null
          updated_at: string
          user_id: string
          version: number
          weight_kg: number | null
        }
        ComputedFields: never
        Insert: {
          age_years?: number | null
          assessed_at: string
          birth_date?: string | null
          calc_method?: string | null
          calc_version?: string | null
          circumferences?: NonNullable<Json>
          correction_reason?: string | null
          created_at?: string
          created_by?: string | null
          height_cm?: number | null
          id?: string
          notes?: string | null
          published_at?: string | null
          published_by?: string | null
          recommendations?: string | null
          results?: Json | null
          root_id?: string | null
          sex?: string | null
          skinfolds?: NonNullable<Json>
          status?: string
          supersedes_id?: string | null
          updated_at?: string
          user_id: string
          version?: number
          weight_kg?: number | null
        }
        Update: {
          age_years?: number | null
          assessed_at?: string
          birth_date?: string | null
          calc_method?: string | null
          calc_version?: string | null
          circumferences?: NonNullable<Json>
          correction_reason?: string | null
          created_at?: string
          created_by?: string | null
          height_cm?: number | null
          id?: string
          notes?: string | null
          published_at?: string | null
          published_by?: string | null
          recommendations?: string | null
          results?: Json | null
          root_id?: string | null
          sex?: string | null
          skinfolds?: NonNullable<Json>
          status?: string
          supersedes_id?: string | null
          updated_at?: string
          user_id?: string
          version?: number
          weight_kg?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "physical_assessments_supersedes_id_fkey"
            columns: ["supersedes_id"]
            isOneToOne: false
            referencedRelation: "physical_assessments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "physical_assessments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      plan_promotion_claims: {
        Row: {
          asaas_subscription_id: string | null
          created_at: string
          id: string
          idempotency_key: string
          paid_at: string | null
          promotion_slug: string
          status: string
        }
        ComputedFields: never
        Insert: {
          asaas_subscription_id?: string | null
          created_at?: string
          id?: string
          idempotency_key: string
          paid_at?: string | null
          promotion_slug: string
          status?: string
        }
        Update: {
          asaas_subscription_id?: string | null
          created_at?: string
          id?: string
          idempotency_key?: string
          paid_at?: string | null
          promotion_slug?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "plan_promotion_claims_promotion_slug_fkey"
            columns: ["promotion_slug"]
            isOneToOne: false
            referencedRelation: "plan_promotions"
            referencedColumns: ["slug"]
          },
        ]
      }
      plan_promotions: {
        Row: {
          active: boolean
          created_at: string
          plan_slug: string
          promo_value_cents: number
          slot_limit: number
          slug: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          plan_slug: string
          promo_value_cents: number
          slot_limit: number
          slug: string
        }
        Update: {
          active?: boolean
          created_at?: string
          plan_slug?: string
          promo_value_cents?: number
          slot_limit?: number
          slug?: string
        }
        Relationships: []
      }
      prescription_engine_config: {
        Row: {
          active: boolean
          config: NonNullable<Json>
          created_at: string
          created_by: string | null
          id: string
          label: string
          updated_at: string
          version: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          config?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          id?: string
          label?: string
          updated_at?: string
          version: string
        }
        Update: {
          active?: boolean
          config?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          id?: string
          label?: string
          updated_at?: string
          version?: string
        }
        Relationships: [
          {
            foreignKeyName: "prescription_engine_config_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      prescription_engine_config_history: {
        Row: {
          action: string
          changed_by: string | null
          config_id: string | null
          created_at: string
          id: string
          new_config: Json | null
          previous_config: Json | null
          summary: string | null
        }
        ComputedFields: never
        Insert: {
          action?: string
          changed_by?: string | null
          config_id?: string | null
          created_at?: string
          id?: string
          new_config?: Json | null
          previous_config?: Json | null
          summary?: string | null
        }
        Update: {
          action?: string
          changed_by?: string | null
          config_id?: string | null
          created_at?: string
          id?: string
          new_config?: Json | null
          previous_config?: Json | null
          summary?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "prescription_engine_config_history_changed_by_fkey"
            columns: ["changed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prescription_engine_config_history_config_id_fkey"
            columns: ["config_id"]
            isOneToOne: false
            referencedRelation: "prescription_engine_config"
            referencedColumns: ["id"]
          },
        ]
      }
      prescription_overrides: {
        Row: {
          baseline_plan: Json | null
          created_at: string
          deload_directive: string | null
          excluded_exercises: string[]
          id: string
          locked_exercises: string[]
          locked_frequency: number | null
          muscle_locks: NonNullable<Json>
          notes: string | null
          updated_at: string
          updated_by: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          baseline_plan?: Json | null
          created_at?: string
          deload_directive?: string | null
          excluded_exercises?: string[]
          id?: string
          locked_exercises?: string[]
          locked_frequency?: number | null
          muscle_locks?: NonNullable<Json>
          notes?: string | null
          updated_at?: string
          updated_by?: string | null
          user_id: string
        }
        Update: {
          baseline_plan?: Json | null
          created_at?: string
          deload_directive?: string | null
          excluded_exercises?: string[]
          id?: string
          locked_exercises?: string[]
          locked_frequency?: number | null
          muscle_locks?: NonNullable<Json>
          notes?: string | null
          updated_at?: string
          updated_by?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "prescription_overrides_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prescription_overrides_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      prescription_runs: {
        Row: {
          alerts: NonNullable<Json>
          changes: Json | null
          confidence: string | null
          created_at: string
          created_by: string | null
          decided_at: string | null
          decided_by: string | null
          decision_note: string | null
          engine_version: string | null
          id: string
          inputs_snapshot: Json | null
          mode: string
          overrides_applied: Json | null
          plan: Json | null
          previous_volume: Json | null
          proposed_volume: Json | null
          protocol_id: string | null
          review_reasons: NonNullable<Json>
          status: string
          trainer_decision: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          alerts?: NonNullable<Json>
          changes?: Json | null
          confidence?: string | null
          created_at?: string
          created_by?: string | null
          decided_at?: string | null
          decided_by?: string | null
          decision_note?: string | null
          engine_version?: string | null
          id?: string
          inputs_snapshot?: Json | null
          mode?: string
          overrides_applied?: Json | null
          plan?: Json | null
          previous_volume?: Json | null
          proposed_volume?: Json | null
          protocol_id?: string | null
          review_reasons?: NonNullable<Json>
          status?: string
          trainer_decision?: string
          user_id: string
        }
        Update: {
          alerts?: NonNullable<Json>
          changes?: Json | null
          confidence?: string | null
          created_at?: string
          created_by?: string | null
          decided_at?: string | null
          decided_by?: string | null
          decision_note?: string | null
          engine_version?: string | null
          id?: string
          inputs_snapshot?: Json | null
          mode?: string
          overrides_applied?: Json | null
          plan?: Json | null
          previous_volume?: Json | null
          proposed_volume?: Json | null
          protocol_id?: string | null
          review_reasons?: NonNullable<Json>
          status?: string
          trainer_decision?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "prescription_runs_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prescription_runs_decided_by_fkey"
            columns: ["decided_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prescription_runs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          acquisition_channel: string | null
          age: number | null
          anamnese_completa: boolean | null
          archived_at: string | null
          archived_by: string | null
          archived_reason: string | null
          availability: string | null
          bebe_agua_frequente: boolean | null
          cashback_balance: number | null
          client_status: Database["public"]["Enums"]["client_status"] | null
          condicoes_saude: string | null
          consome_alcool: string | null
          created_at: string | null
          data_mode: string | null
          data_nascimento: string | null
          dias_disponiveis: string | null
          email: string | null
          escada_sem_cansar: string | null
          foto_costas_url: string | null
          foto_frente_url: string | null
          foto_lado_url: string | null
          foto_perfil_url: string | null
          full_name: string
          fuma: string | null
          funnel_status: string | null
          goals: string | null
          height: number | null
          horario_acorda: string | null
          horario_dorme: string | null
          horario_treino: string | null
          id: string
          injuries: string | null
          ja_treinou_antes: boolean | null
          local_treino: string | null
          medidas: Json | null
          nivel_condicionamento: string | null
          nivel_estresse: string | null
          nivel_experiencia: string | null
          objective_primary: string | null
          objetivo_principal: string | null
          objetivos_detalhados: Json | null
          observacoes_adicionais: string | null
          onboarding_completed: boolean | null
          pratica_aerobica: boolean | null
          preferencias_treino: string | null
          qualidade_sono: string | null
          refeicoes_por_dia: string | null
          referred_by_code: string | null
          restricoes_alimentares: string | null
          restricoes_medicas: string | null
          sexo: string | null
          telefone: string | null
          toma_medicamentos: boolean | null
          training_level: string | null
          training_location: string | null
          treino_dias_consecutivos: boolean | null
          treino_dias_semana: string[] | null
          treino_duracao_sessao_min: number | null
          treino_equipamentos: string[] | null
          treino_frequencia_semanal: number | null
          treino_max_sessoes_consecutivas: number | null
          treino_prioridades: Json | null
          updated_at: string | null
          weight: number | null
          whatsapp: string | null
        }
        ComputedFields: never
        Insert: {
          acquisition_channel?: string | null
          age?: number | null
          anamnese_completa?: boolean | null
          archived_at?: string | null
          archived_by?: string | null
          archived_reason?: string | null
          availability?: string | null
          bebe_agua_frequente?: boolean | null
          cashback_balance?: number | null
          client_status?: Database["public"]["Enums"]["client_status"] | null
          condicoes_saude?: string | null
          consome_alcool?: string | null
          created_at?: string | null
          data_mode?: string | null
          data_nascimento?: string | null
          dias_disponiveis?: string | null
          email?: string | null
          escada_sem_cansar?: string | null
          foto_costas_url?: string | null
          foto_frente_url?: string | null
          foto_lado_url?: string | null
          foto_perfil_url?: string | null
          full_name: string
          fuma?: string | null
          funnel_status?: string | null
          goals?: string | null
          height?: number | null
          horario_acorda?: string | null
          horario_dorme?: string | null
          horario_treino?: string | null
          id: string
          injuries?: string | null
          ja_treinou_antes?: boolean | null
          local_treino?: string | null
          medidas?: Json | null
          nivel_condicionamento?: string | null
          nivel_estresse?: string | null
          nivel_experiencia?: string | null
          objective_primary?: string | null
          objetivo_principal?: string | null
          objetivos_detalhados?: Json | null
          observacoes_adicionais?: string | null
          onboarding_completed?: boolean | null
          pratica_aerobica?: boolean | null
          preferencias_treino?: string | null
          qualidade_sono?: string | null
          refeicoes_por_dia?: string | null
          referred_by_code?: string | null
          restricoes_alimentares?: string | null
          restricoes_medicas?: string | null
          sexo?: string | null
          telefone?: string | null
          toma_medicamentos?: boolean | null
          training_level?: string | null
          training_location?: string | null
          treino_dias_consecutivos?: boolean | null
          treino_dias_semana?: string[] | null
          treino_duracao_sessao_min?: number | null
          treino_equipamentos?: string[] | null
          treino_frequencia_semanal?: number | null
          treino_max_sessoes_consecutivas?: number | null
          treino_prioridades?: Json | null
          updated_at?: string | null
          weight?: number | null
          whatsapp?: string | null
        }
        Update: {
          acquisition_channel?: string | null
          age?: number | null
          anamnese_completa?: boolean | null
          archived_at?: string | null
          archived_by?: string | null
          archived_reason?: string | null
          availability?: string | null
          bebe_agua_frequente?: boolean | null
          cashback_balance?: number | null
          client_status?: Database["public"]["Enums"]["client_status"] | null
          condicoes_saude?: string | null
          consome_alcool?: string | null
          created_at?: string | null
          data_mode?: string | null
          data_nascimento?: string | null
          dias_disponiveis?: string | null
          email?: string | null
          escada_sem_cansar?: string | null
          foto_costas_url?: string | null
          foto_frente_url?: string | null
          foto_lado_url?: string | null
          foto_perfil_url?: string | null
          full_name?: string
          fuma?: string | null
          funnel_status?: string | null
          goals?: string | null
          height?: number | null
          horario_acorda?: string | null
          horario_dorme?: string | null
          horario_treino?: string | null
          id?: string
          injuries?: string | null
          ja_treinou_antes?: boolean | null
          local_treino?: string | null
          medidas?: Json | null
          nivel_condicionamento?: string | null
          nivel_estresse?: string | null
          nivel_experiencia?: string | null
          objective_primary?: string | null
          objetivo_principal?: string | null
          objetivos_detalhados?: Json | null
          observacoes_adicionais?: string | null
          onboarding_completed?: boolean | null
          pratica_aerobica?: boolean | null
          preferencias_treino?: string | null
          qualidade_sono?: string | null
          refeicoes_por_dia?: string | null
          referred_by_code?: string | null
          restricoes_alimentares?: string | null
          restricoes_medicas?: string | null
          sexo?: string | null
          telefone?: string | null
          toma_medicamentos?: boolean | null
          training_level?: string | null
          training_location?: string | null
          treino_dias_consecutivos?: boolean | null
          treino_dias_semana?: string[] | null
          treino_duracao_sessao_min?: number | null
          treino_equipamentos?: string[] | null
          treino_frequencia_semanal?: number | null
          treino_max_sessoes_consecutivas?: number | null
          treino_prioridades?: Json | null
          updated_at?: string | null
          weight?: number | null
          whatsapp?: string | null
        }
        Relationships: []
      }
      progress: {
        Row: {
          body_fat: number | null
          id: string
          measurements: Json | null
          notes: string | null
          recorded_at: string | null
          user_id: string
          weight: number | null
        }
        ComputedFields: never
        Insert: {
          body_fat?: number | null
          id?: string
          measurements?: Json | null
          notes?: string | null
          recorded_at?: string | null
          user_id: string
          weight?: number | null
        }
        Update: {
          body_fat?: number | null
          id?: string
          measurements?: Json | null
          notes?: string | null
          recorded_at?: string | null
          user_id?: string
          weight?: number | null
        }
        Relationships: []
      }
      protocolos: {
        Row: {
          ativo: boolean | null
          audit_result: Json | null
          conteudo: NonNullable<Json>
          created_at: string | null
          data_geracao: string | null
          id: string
          prescription_meta: Json | null
          tipo: string
          titulo: string
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean | null
          audit_result?: Json | null
          conteudo: NonNullable<Json>
          created_at?: string | null
          data_geracao?: string | null
          id?: string
          prescription_meta?: Json | null
          tipo: string
          titulo: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          ativo?: boolean | null
          audit_result?: Json | null
          conteudo?: NonNullable<Json>
          created_at?: string | null
          data_geracao?: string | null
          id?: string
          prescription_meta?: Json | null
          tipo?: string
          titulo?: string
          updated_at?: string | null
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
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          auth: string
          created_at?: string
          endpoint: string
          id?: string
          p256dh: string
          updated_at?: string
          user_id: string
        }
        Update: {
          auth?: string
          created_at?: string
          endpoint?: string
          id?: string
          p256dh?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      quiz_leads: {
        Row: {
          clicked_checkout_at: string | null
          contact_notes: string | null
          contacted_at: string | null
          contacted_by_admin: boolean
          converted_at: string | null
          created_at: string
          email: string
          id: string
          nome: string
          quiz_answers: NonNullable<Json>
          risk_score: number
          session_id: string | null
          status: string
          updated_at: string
          utm_campaign: string | null
          utm_content: string | null
          utm_medium: string | null
          utm_source: string | null
          viewed_offer_at: string | null
          whatsapp: string
        }
        ComputedFields: never
        Insert: {
          clicked_checkout_at?: string | null
          contact_notes?: string | null
          contacted_at?: string | null
          contacted_by_admin?: boolean
          converted_at?: string | null
          created_at?: string
          email: string
          id?: string
          nome: string
          quiz_answers?: NonNullable<Json>
          risk_score?: number
          session_id?: string | null
          status?: string
          updated_at?: string
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          viewed_offer_at?: string | null
          whatsapp: string
        }
        Update: {
          clicked_checkout_at?: string | null
          contact_notes?: string | null
          contacted_at?: string | null
          contacted_by_admin?: boolean
          converted_at?: string | null
          created_at?: string
          email?: string
          id?: string
          nome?: string
          quiz_answers?: NonNullable<Json>
          risk_score?: number
          session_id?: string | null
          status?: string
          updated_at?: string
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          viewed_offer_at?: string | null
          whatsapp?: string
        }
        Relationships: []
      }
      reels_videos: {
        Row: {
          audio_removed: boolean
          category: string
          created_at: string
          created_by: string | null
          description: string | null
          duration_seconds: number | null
          file_size_bytes: number | null
          id: string
          is_published: boolean
          muscle_group: string | null
          muscle_groups: string[]
          original_filename: string | null
          show_description: boolean
          thumbnail_url: string | null
          title: string
          updated_at: string
          video_url: string
        }
        ComputedFields: never
        Insert: {
          audio_removed?: boolean
          category: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          duration_seconds?: number | null
          file_size_bytes?: number | null
          id?: string
          is_published?: boolean
          muscle_group?: string | null
          muscle_groups?: string[]
          original_filename?: string | null
          show_description?: boolean
          thumbnail_url?: string | null
          title: string
          updated_at?: string
          video_url: string
        }
        Update: {
          audio_removed?: boolean
          category?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          duration_seconds?: number | null
          file_size_bytes?: number | null
          id?: string
          is_published?: boolean
          muscle_group?: string | null
          muscle_groups?: string[]
          original_filename?: string | null
          show_description?: boolean
          thumbnail_url?: string | null
          title?: string
          updated_at?: string
          video_url?: string
        }
        Relationships: []
      }
      referral_campaigns: {
        Row: {
          active: boolean
          banner_image_url: string | null
          cashback_rules: NonNullable<Json>
          created_at: string
          description: string | null
          ends_at: string | null
          id: string
          starts_at: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          banner_image_url?: string | null
          cashback_rules?: NonNullable<Json>
          created_at?: string
          description?: string | null
          ends_at?: string | null
          id?: string
          starts_at?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          banner_image_url?: string | null
          cashback_rules?: NonNullable<Json>
          created_at?: string
          description?: string | null
          ends_at?: string | null
          id?: string
          starts_at?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      referral_codes: {
        Row: {
          code: string
          created_at: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          code?: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      referrals: {
        Row: {
          created_at: string
          discount_applied: boolean | null
          discount_applied_at: string | null
          id: string
          referred_user_id: string
          referrer_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          discount_applied?: boolean | null
          discount_applied_at?: string | null
          id?: string
          referred_user_id: string
          referrer_id: string
        }
        Update: {
          created_at?: string
          discount_applied?: boolean | null
          discount_applied_at?: string | null
          id?: string
          referred_user_id?: string
          referrer_id?: string
        }
        Relationships: []
      }
      saved_recipes: {
        Row: {
          created_at: string
          id: string
          ingredients: string[]
          is_favorite: boolean | null
          recipe_content: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          ingredients: string[]
          is_favorite?: boolean | null
          recipe_content: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          ingredients?: string[]
          is_favorite?: boolean | null
          recipe_content?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      sis_cognitive_checkins: {
        Row: {
          alcohol: boolean | null
          anxiety: number | null
          created_at: string | null
          date: string
          focus: number | null
          food_discipline: number | null
          id: string
          irritability: number | null
          mental_clarity: number | null
          mental_energy: number | null
          mood: number | null
          notes: string | null
          sleep_quality: number | null
          social_interaction: boolean | null
          training_motivation: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          alcohol?: boolean | null
          anxiety?: number | null
          created_at?: string | null
          date: string
          focus?: number | null
          food_discipline?: number | null
          id?: string
          irritability?: number | null
          mental_clarity?: number | null
          mental_energy?: number | null
          mood?: number | null
          notes?: string | null
          sleep_quality?: number | null
          social_interaction?: boolean | null
          training_motivation?: number | null
          user_id: string
        }
        Update: {
          alcohol?: boolean | null
          anxiety?: number | null
          created_at?: string | null
          date?: string
          focus?: number | null
          food_discipline?: number | null
          id?: string
          irritability?: number | null
          mental_clarity?: number | null
          mental_energy?: number | null
          mood?: number | null
          notes?: string | null
          sleep_quality?: number | null
          social_interaction?: boolean | null
          training_motivation?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sis_cognitive_checkins_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      sis_device_sources: {
        Row: {
          access_status: string | null
          created_at: string | null
          id: string
          last_sync_at: string | null
          provider: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          access_status?: string | null
          created_at?: string | null
          id?: string
          last_sync_at?: string | null
          provider: string
          user_id: string
        }
        Update: {
          access_status?: string | null
          created_at?: string | null
          id?: string
          last_sync_at?: string | null
          provider?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sis_device_sources_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      sis_scores_daily: {
        Row: {
          alerts: Json | null
          body_comp_score: number | null
          classification: string | null
          cognitive_score: number | null
          consistency_score: number | null
          created_at: string | null
          date: string
          id: string
          mechanical_score: number | null
          nutrition_score: number | null
          recovery_score: number | null
          shape_intelligence_score: number | null
          structural_score: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          alerts?: Json | null
          body_comp_score?: number | null
          classification?: string | null
          cognitive_score?: number | null
          consistency_score?: number | null
          created_at?: string | null
          date: string
          id?: string
          mechanical_score?: number | null
          nutrition_score?: number | null
          recovery_score?: number | null
          shape_intelligence_score?: number | null
          structural_score?: number | null
          user_id: string
        }
        Update: {
          alerts?: Json | null
          body_comp_score?: number | null
          classification?: string | null
          cognitive_score?: number | null
          consistency_score?: number | null
          created_at?: string | null
          date?: string
          id?: string
          mechanical_score?: number | null
          nutrition_score?: number | null
          recovery_score?: number | null
          shape_intelligence_score?: number | null
          structural_score?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sis_scores_daily_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      sis_streaks: {
        Row: {
          best_streak: number | null
          current_streak: number | null
          last_checkin_date: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          best_streak?: number | null
          current_streak?: number | null
          last_checkin_date?: string | null
          user_id: string
        }
        Update: {
          best_streak?: number | null
          current_streak?: number | null
          last_checkin_date?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sis_streaks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      sis_structural_assessments: {
        Row: {
          cervical_angle: number | null
          created_at: string | null
          date: string
          hinge_score: number | null
          id: string
          mobility_score: number | null
          notes: string | null
          overhead_score: number | null
          pelvic_tilt: number | null
          photo_back_url: string | null
          photo_front_url: string | null
          photo_side_url: string | null
          scapular_asymmetry: number | null
          squat_score: number | null
          user_id: string
          video_url: string | null
        }
        ComputedFields: never
        Insert: {
          cervical_angle?: number | null
          created_at?: string | null
          date: string
          hinge_score?: number | null
          id?: string
          mobility_score?: number | null
          notes?: string | null
          overhead_score?: number | null
          pelvic_tilt?: number | null
          photo_back_url?: string | null
          photo_front_url?: string | null
          photo_side_url?: string | null
          scapular_asymmetry?: number | null
          squat_score?: number | null
          user_id: string
          video_url?: string | null
        }
        Update: {
          cervical_angle?: number | null
          created_at?: string | null
          date?: string
          hinge_score?: number | null
          id?: string
          mobility_score?: number | null
          notes?: string | null
          overhead_score?: number | null
          pelvic_tilt?: number | null
          photo_back_url?: string | null
          photo_front_url?: string | null
          photo_side_url?: string | null
          scapular_asymmetry?: number | null
          squat_score?: number | null
          user_id?: string
          video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sis_structural_assessments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      sis_wearable_raw: {
        Row: {
          created_at: string | null
          date: string
          id: string
          payload: Json | null
          provider: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          date: string
          id?: string
          payload?: Json | null
          provider: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          date?: string
          id?: string
          payload?: Json | null
          provider?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sis_wearable_raw_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      subscriptions: {
        Row: {
          access_blocked: boolean | null
          blocked_reason: string | null
          canceled_at: string | null
          commercial_plan_id: string | null
          created_at: string | null
          current_period_end: string | null
          current_period_start: string | null
          id: string
          invitation_expires_at: string | null
          mrr_value: number | null
          payments_count: number | null
          plan_name: string | null
          plan_type: string | null
          price_cents: number | null
          started_at: string | null
          status: string | null
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          trial_end: string | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          access_blocked?: boolean | null
          blocked_reason?: string | null
          canceled_at?: string | null
          commercial_plan_id?: string | null
          created_at?: string | null
          current_period_end?: string | null
          current_period_start?: string | null
          id?: string
          invitation_expires_at?: string | null
          mrr_value?: number | null
          payments_count?: number | null
          plan_name?: string | null
          plan_type?: string | null
          price_cents?: number | null
          started_at?: string | null
          status?: string | null
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          trial_end?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          access_blocked?: boolean | null
          blocked_reason?: string | null
          canceled_at?: string | null
          commercial_plan_id?: string | null
          created_at?: string | null
          current_period_end?: string | null
          current_period_start?: string | null
          id?: string
          invitation_expires_at?: string | null
          mrr_value?: number | null
          payments_count?: number | null
          plan_name?: string | null
          plan_type?: string | null
          price_cents?: number | null
          started_at?: string | null
          status?: string | null
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          trial_end?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_commercial_plan_id_fkey"
            columns: ["commercial_plan_id"]
            isOneToOne: false
            referencedRelation: "commercial_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      transformation_journeys: {
        Row: {
          badges_earned: NonNullable<Json>
          created_at: string
          current_day: number
          current_phase: string
          id: string
          started_at: string
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          badges_earned?: NonNullable<Json>
          created_at?: string
          current_day?: number
          current_phase?: string
          id?: string
          started_at?: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          badges_earned?: NonNullable<Json>
          created_at?: string
          current_day?: number
          current_phase?: string
          id?: string
          started_at?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "transformation_journeys_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      trial_campaigns: {
        Row: {
          created_at: string | null
          current_participants: number | null
          duration_days: number
          ends_at: string | null
          id: string
          is_active: boolean | null
          max_participants: number | null
          module_limits: NonNullable<Json>
          name: string
          starts_at: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          current_participants?: number | null
          duration_days?: number
          ends_at?: string | null
          id?: string
          is_active?: boolean | null
          max_participants?: number | null
          module_limits?: NonNullable<Json>
          name: string
          starts_at?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          current_participants?: number | null
          duration_days?: number
          ends_at?: string | null
          id?: string
          is_active?: boolean | null
          max_participants?: number | null
          module_limits?: NonNullable<Json>
          name?: string
          starts_at?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      trial_usage: {
        Row: {
          id: string
          updated_at: string | null
          used_diet: boolean | null
          used_mindset: boolean | null
          used_recipe_count: number | null
          used_support_count: number | null
          used_workout: boolean | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          updated_at?: string | null
          used_diet?: boolean | null
          used_mindset?: boolean | null
          used_recipe_count?: number | null
          used_support_count?: number | null
          used_workout?: boolean | null
          user_id: string
        }
        Update: {
          id?: string
          updated_at?: string | null
          used_diet?: boolean | null
          used_mindset?: boolean | null
          used_recipe_count?: number | null
          used_support_count?: number | null
          used_workout?: boolean | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "trial_usage_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_achievements: {
        Row: {
          achievement_id: string
          id: string
          notified: boolean | null
          unlocked_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          achievement_id: string
          id?: string
          notified?: boolean | null
          unlocked_at?: string | null
          user_id: string
        }
        Update: {
          achievement_id?: string
          id?: string
          notified?: boolean | null
          unlocked_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_achievements_achievement_id_fkey"
            columns: ["achievement_id"]
            isOneToOne: false
            referencedRelation: "achievement_types"
            referencedColumns: ["id"]
          },
        ]
      }
      user_activity: {
        Row: {
          created_at: string
          id: string
          inactivity_reminder_sent_at: string | null
          last_access: string
          last_photo_submitted: string | null
          photo_reminder_sent_at: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          inactivity_reminder_sent_at?: string | null
          last_access?: string
          last_photo_submitted?: string | null
          photo_reminder_sent_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          inactivity_reminder_sent_at?: string | null
          last_access?: string
          last_photo_submitted?: string | null
          photo_reminder_sent_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_module_access: {
        Row: {
          access_level: string
          created_at: string | null
          expires_at: string | null
          id: string
          limits: Json | null
          module: string
          trial_campaign_id: string | null
          updated_at: string | null
          usage_count: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          access_level?: string
          created_at?: string | null
          expires_at?: string | null
          id?: string
          limits?: Json | null
          module: string
          trial_campaign_id?: string | null
          updated_at?: string | null
          usage_count?: number | null
          user_id: string
        }
        Update: {
          access_level?: string
          created_at?: string | null
          expires_at?: string | null
          id?: string
          limits?: Json | null
          module?: string
          trial_campaign_id?: string | null
          updated_at?: string | null
          usage_count?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_module_access_trial_campaign_id_fkey"
            columns: ["trial_campaign_id"]
            isOneToOne: false
            referencedRelation: "trial_campaigns"
            referencedColumns: ["id"]
          },
        ]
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
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      user_streaks: {
        Row: {
          current_streak: number
          id: string
          last_activity_date: string | null
          longest_streak: number
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          current_streak?: number
          id?: string
          last_activity_date?: string | null
          longest_streak?: number
          updated_at?: string | null
          user_id: string
        }
        Update: {
          current_streak?: number
          id?: string
          last_activity_date?: string | null
          longest_streak?: number
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      vo2max_tests: {
        Row: {
          classificacao: string
          created_at: string
          dados_brutos: NonNullable<Json>
          estagio_max: number | null
          id: string
          local: string | null
          modo_execucao: string | null
          notas: string | null
          notas_execucao: string | null
          pausas: number | null
          protocolo: string
          screenshot_app_url: string | null
          screenshot_url: string | null
          test_date: string
          updated_at: string
          user_id: string
          valor_ml_kg_min: number
        }
        ComputedFields: never
        Insert: {
          classificacao: string
          created_at?: string
          dados_brutos?: NonNullable<Json>
          estagio_max?: number | null
          id?: string
          local?: string | null
          modo_execucao?: string | null
          notas?: string | null
          notas_execucao?: string | null
          pausas?: number | null
          protocolo: string
          screenshot_app_url?: string | null
          screenshot_url?: string | null
          test_date?: string
          updated_at?: string
          user_id: string
          valor_ml_kg_min: number
        }
        Update: {
          classificacao?: string
          created_at?: string
          dados_brutos?: NonNullable<Json>
          estagio_max?: number | null
          id?: string
          local?: string | null
          modo_execucao?: string | null
          notas?: string | null
          notas_execucao?: string | null
          pausas?: number | null
          protocolo?: string
          screenshot_app_url?: string | null
          screenshot_url?: string | null
          test_date?: string
          updated_at?: string
          user_id?: string
          valor_ml_kg_min?: number
        }
        Relationships: [
          {
            foreignKeyName: "vo2max_tests_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      weekly_checkins: {
        Row: {
          adherence_level: number | null
          created_at: string | null
          current_weight: number | null
          energy_level: number | null
          id: string
          mood: string | null
          notes: string | null
          user_id: string
          week_number: number
          year: number
        }
        ComputedFields: never
        Insert: {
          adherence_level?: number | null
          created_at?: string | null
          current_weight?: number | null
          energy_level?: number | null
          id?: string
          mood?: string | null
          notes?: string | null
          user_id: string
          week_number: number
          year: number
        }
        Update: {
          adherence_level?: number | null
          created_at?: string | null
          current_weight?: number | null
          energy_level?: number | null
          id?: string
          mood?: string | null
          notes?: string | null
          user_id?: string
          week_number?: number
          year?: number
        }
        Relationships: []
      }
      whatsapp_bot_sessions: {
        Row: {
          data: NonNullable<Json>
          expires_at: string
          flow: string
          step: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          data?: NonNullable<Json>
          expires_at?: string
          flow: string
          step?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          data?: NonNullable<Json>
          expires_at?: string
          flow?: string
          step?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_bot_sessions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      whatsapp_contacts: {
        Row: {
          created_at: string
          display_name: string | null
          id: string
          opt_in_at: string | null
          opt_out_at: string | null
          phone_e164: string
          status: string
          updated_at: string
          user_id: string | null
          wa_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name?: string | null
          id?: string
          opt_in_at?: string | null
          opt_out_at?: string | null
          phone_e164: string
          status?: string
          updated_at?: string
          user_id?: string | null
          wa_id?: string | null
        }
        Update: {
          created_at?: string
          display_name?: string | null
          id?: string
          opt_in_at?: string | null
          opt_out_at?: string | null
          phone_e164?: string
          status?: string
          updated_at?: string
          user_id?: string | null
          wa_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_contacts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      whatsapp_messages: {
        Row: {
          body: string | null
          bot_generated: boolean
          conversa_id: string | null
          created_at: string
          direction: string
          from_phone: string | null
          id: string
          message_type: string
          payload_json: NonNullable<Json>
          status: string | null
          to_phone: string | null
          user_id: string | null
          wa_message_id: string | null
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          bot_generated?: boolean
          conversa_id?: string | null
          created_at?: string
          direction: string
          from_phone?: string | null
          id?: string
          message_type?: string
          payload_json?: NonNullable<Json>
          status?: string | null
          to_phone?: string | null
          user_id?: string | null
          wa_message_id?: string | null
        }
        Update: {
          body?: string | null
          bot_generated?: boolean
          conversa_id?: string | null
          created_at?: string
          direction?: string
          from_phone?: string | null
          id?: string
          message_type?: string
          payload_json?: NonNullable<Json>
          status?: string | null
          to_phone?: string | null
          user_id?: string | null
          wa_message_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_messages_conversa_id_fkey"
            columns: ["conversa_id"]
            isOneToOne: false
            referencedRelation: "conversas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "whatsapp_messages_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      whatsapp_webhook_events: {
        Row: {
          created_at: string
          event_hash: string | null
          id: string
          payload_json: NonNullable<Json>
          processed_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_hash?: string | null
          id?: string
          payload_json: NonNullable<Json>
          processed_at?: string | null
        }
        Update: {
          created_at?: string
          event_hash?: string | null
          id?: string
          payload_json?: NonNullable<Json>
          processed_at?: string | null
        }
        Relationships: []
      }
      workout_completions: {
        Row: {
          calories_burned: number | null
          created_at: string
          duration_minutes: number | null
          exercises_completed: number | null
          id: string
          notes: string | null
          session_id: string | null
          total_duration_seconds: number | null
          user_id: string
          workout_date: string
          workout_name: string | null
        }
        ComputedFields: never
        Insert: {
          calories_burned?: number | null
          created_at?: string
          duration_minutes?: number | null
          exercises_completed?: number | null
          id?: string
          notes?: string | null
          session_id?: string | null
          total_duration_seconds?: number | null
          user_id: string
          workout_date?: string
          workout_name?: string | null
        }
        Update: {
          calories_burned?: number | null
          created_at?: string
          duration_minutes?: number | null
          exercises_completed?: number | null
          id?: string
          notes?: string | null
          session_id?: string | null
          total_duration_seconds?: number | null
          user_id?: string
          workout_date?: string
          workout_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "workout_completions_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "active_workout_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      workout_notes: {
        Row: {
          created_at: string | null
          id: string
          note: string
          protocolo_id: string
          updated_at: string | null
          user_id: string
          workout_day: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          note: string
          protocolo_id: string
          updated_at?: string | null
          user_id: string
          workout_day: string
        }
        Update: {
          created_at?: string | null
          id?: string
          note?: string
          protocolo_id?: string
          updated_at?: string | null
          user_id?: string
          workout_day?: string
        }
        Relationships: [
          {
            foreignKeyName: "workout_notes_protocolo_id_fkey"
            columns: ["protocolo_id"]
            isOneToOne: false
            referencedRelation: "protocolos"
            referencedColumns: ["id"]
          },
        ]
      }
      workout_sessions: {
        Row: {
          calories: number | null
          created_at: string | null
          distance_m: number | null
          duration_min: number | null
          end_time: string | null
          external_id: string | null
          id: string
          last_synced_at: string | null
          source: Database["public"]["Enums"]["health_source"]
          start_time: string
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          calories?: number | null
          created_at?: string | null
          distance_m?: number | null
          duration_min?: number | null
          end_time?: string | null
          external_id?: string | null
          id?: string
          last_synced_at?: string | null
          source: Database["public"]["Enums"]["health_source"]
          start_time: string
          type: string
          user_id: string
        }
        Update: {
          calories?: number | null
          created_at?: string | null
          distance_m?: number | null
          duration_min?: number | null
          end_time?: string | null
          external_id?: string | null
          id?: string
          last_synced_at?: string | null
          source?: Database["public"]["Enums"]["health_source"]
          start_time?: string
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workout_sessions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      workout_set_logs: {
        Row: {
          created_at: string
          exercise_name: string
          id: string
          reps_done: number
          rest_respected: boolean
          rest_seconds: number
          rir: number | null
          session_id: string
          set_number: number
          user_id: string
          weight_kg: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          exercise_name: string
          id?: string
          reps_done?: number
          rest_respected?: boolean
          rest_seconds?: number
          rir?: number | null
          session_id: string
          set_number: number
          user_id: string
          weight_kg?: number
        }
        Update: {
          created_at?: string
          exercise_name?: string
          id?: string
          reps_done?: number
          rest_respected?: boolean
          rest_seconds?: number
          rir?: number | null
          session_id?: string
          set_number?: number
          user_id?: string
          weight_kg?: number
        }
        Relationships: [
          {
            foreignKeyName: "workout_set_logs_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "active_workout_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      daily_activity_aggregated: {
        Row: {
          date: string | null
          last_synced_at: string | null
          sources: Database["public"]["Enums"]["health_source"][] | null
          total_active_calories: number | null
          total_active_minutes: number | null
          total_distance_m: number | null
          total_steps: number | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "daily_activity_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      v_conversion_funnel: {
        Row: {
          checkout_completed: number | null
          checkout_started: number | null
          landing_views: number | null
          plan_views: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_engagement_by_status: {
        Row: {
          avg_logins: number | null
          avg_workouts: number | null
          status_engagement: string | null
          user_count: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_message_metrics: {
        Row: {
          click_rate: number | null
          is_custom: boolean | null
          message_id: string | null
          message_title: string | null
          open_rate: number | null
          total_clicked: number | null
          total_opened: number | null
          total_sent: number | null
          trigger_type: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_metrics_by_channel: {
        Row: {
          acquisition_channel: string | null
          active_subscribers: number | null
          churned_users: number | null
          total_mrr: number | null
          total_users: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_mrr_summary: {
        Row: {
          active_subscriptions: number | null
          avg_mrr: number | null
          plan_name: string | null
          total_mrr: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_retention_cohorts: {
        Row: {
          cohort_month: string | null
          retained_1m: number | null
          retained_3m: number | null
          retained_6m: number | null
          total_started: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_top_pages: {
        Row: {
          page_name: string | null
          unique_visitors: number | null
          view_count: number | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      claim_invite_link: { Args: { _slug: string }; Returns: string }
      cleanup_expired_pending_logins: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cleanup_old_events: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      finance_ensure_month: { Args: { p_month: string }; Returns: undefined }
      get_invite_link_status: {
        Args: { _slug: string }
        Returns: {
          access_days: number
          available: boolean
          label: string
          remaining: number
        }[]
      }
      get_my_invite_offer: {
        Args: Record<PropertyKey, never>
        Returns: {
          expires_at: string
          offer_plan_slug: string
          offer_starts_at: string
        }[]
      }
      get_promotion_status: {
        Args: { _slug: string }
        Returns: {
          active: boolean
          promo_value_cents: number
          remaining: number
          slot_limit: number
        }[]
      }
      get_referrer_name_by_code: {
        Args: { lookup_code: string }
        Returns: string
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      hyrox_can_record: { Args: { _program_id: string }; Returns: boolean }
      hyrox_save_draft: {
        Args: { _config: Json; _id: string; _start: string; _title: string }
        Returns: string
      }
      increment_cashback_balance: {
        Args: { target_user_id: string }
        Returns: undefined
      }
      promotion_used: { Args: { _slug: string }; Returns: number }
      recalculate_engagement: {
        Args: { target_user_id: string }
        Returns: undefined
      }
      recalculate_funnel_status: {
        Args: { target_user_id: string }
        Returns: string
      }
      reserve_promotion_slot: {
        Args: { _key: string; _slug: string }
        Returns: boolean
      }
      review_client_document: {
        Args: {
          _date: string
          _id: string
          _profile?: Json
          _summary: string
          _use: boolean
        }
        Returns: Json
      }
      validate_referral_code: {
        Args: { lookup_code: string }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "user"
      client_status: "active" | "paused" | "blocked" | "canceled"
      health_source: "google_fit" | "apple_health"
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
      app_role: ["admin", "user"],
      client_status: ["active", "paused", "blocked", "canceled"],
      health_source: ["google_fit", "apple_health"],
    },
  },
} as const
