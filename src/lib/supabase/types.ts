export type Json = boolean | number | string | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      exercises: {
        Row: {
          animation_key: string;
          body_focus: string[];
          category: string;
          common_mistakes: Json;
          created_at: string;
          difficulty: number;
          equipment: string[];
          estimated_seconds: number;
          id: string;
          impact_level: string;
          instructions: Json;
          is_active: boolean;
          low_energy_slug: string | null;
          name: string;
          progression_slug: string | null;
          regression_slug: string | null;
          safety_notes: Json;
          slug: string;
          updated_at: string;
        };
        Insert: {
          animation_key: string;
          body_focus?: string[];
          category: string;
          common_mistakes?: Json;
          created_at?: string;
          difficulty: number;
          equipment?: string[];
          estimated_seconds: number;
          id?: string;
          impact_level: string;
          instructions?: Json;
          is_active?: boolean;
          low_energy_slug?: string | null;
          name: string;
          progression_slug?: string | null;
          regression_slug?: string | null;
          safety_notes?: Json;
          slug: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["exercises"]["Insert"]>;
        Relationships: [];
      };
      profiles: {
        Row: {
          analytics_consent: boolean;
          created_at: string;
          days_per_week: number | null;
          display_name: string | null;
          equipment: string[];
          experience_level: string | null;
          fitness_goal: string | null;
          id: string;
          minutes_per_session: number | null;
          onboarding_completed: boolean;
          timezone: string;
          updated_at: string;
          weekly_schedule: number[];
        };
        Insert: {
          analytics_consent?: boolean;
          created_at?: string;
          days_per_week?: number | null;
          display_name?: string | null;
          equipment?: string[];
          experience_level?: string | null;
          fitness_goal?: string | null;
          id: string;
          minutes_per_session?: number | null;
          onboarding_completed?: boolean;
          timezone?: string;
          updated_at?: string;
          weekly_schedule?: number[];
        };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
        Relationships: [];
      };
      program_day_exercises: {
        Row: {
          exercise_id: string;
          id: string;
          notes: string | null;
          position: number;
          program_day_id: string;
          rest_seconds: number;
          target_duration_seconds: number | null;
          target_reps_max: number | null;
          target_reps_min: number | null;
          target_sets: number;
        };
        Insert: {
          exercise_id: string;
          id?: string;
          notes?: string | null;
          position: number;
          program_day_id: string;
          rest_seconds?: number;
          target_duration_seconds?: number | null;
          target_reps_max?: number | null;
          target_reps_min?: number | null;
          target_sets?: number;
        };
        Update: Partial<Database["public"]["Tables"]["program_day_exercises"]["Insert"]>;
        Relationships: [];
      };
      program_days: {
        Row: {
          day_number: number;
          estimated_minutes: number;
          focus: string;
          id: string;
          is_recovery_day: boolean;
          program_id: string;
          title: string;
          week_number: number;
        };
        Insert: {
          day_number: number;
          estimated_minutes: number;
          focus: string;
          id?: string;
          is_recovery_day?: boolean;
          program_id: string;
          title: string;
          week_number: number;
        };
        Update: Partial<Database["public"]["Tables"]["program_days"]["Insert"]>;
        Relationships: [];
      };
      programs: {
        Row: {
          created_at: string;
          days_per_week: number;
          description: string;
          equipment: string[];
          estimated_minutes: number;
          goal: string;
          id: string;
          is_active: boolean;
          level: string;
          slug: string;
          title: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          days_per_week: number;
          description: string;
          equipment?: string[];
          estimated_minutes: number;
          goal: string;
          id?: string;
          is_active?: boolean;
          level: string;
          slug: string;
          title: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["programs"]["Insert"]>;
        Relationships: [];
      };
      reminder_preferences: {
        Row: {
          created_at: string;
          email_opt_in: boolean;
          enabled: boolean;
          id: string;
          last_reminded_on: string | null;
          reminder_days: number[];
          reminder_time: string;
          timezone: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          email_opt_in?: boolean;
          enabled?: boolean;
          id?: string;
          last_reminded_on?: string | null;
          reminder_days?: number[];
          reminder_time?: string;
          timezone?: string;
          updated_at?: string;
          user_id: string;
        };
        Update: Partial<Database["public"]["Tables"]["reminder_preferences"]["Insert"]>;
        Relationships: [];
      };
      user_programs: {
        Row: {
          created_at: string;
          current_week: number;
          id: string;
          program_id: string;
          scheduled_weekdays: number[];
          started_on: string;
          status: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          current_week?: number;
          id?: string;
          program_id: string;
          scheduled_weekdays?: number[];
          started_on?: string;
          status?: string;
          user_id: string;
        };
        Update: Partial<Database["public"]["Tables"]["user_programs"]["Insert"]>;
        Relationships: [];
      };
      workout_sessions: {
        Row: {
          client_session_id: string;
          completed_at: string | null;
          completed_local_date: string | null;
          created_at: string;
          difficulty_rating: number | null;
          id: string;
          program_day_id: string | null;
          session_type: string;
          started_at: string;
          status: string;
          total_seconds: number;
          user_id: string;
          user_program_id: string | null;
        };
        Insert: {
          client_session_id: string;
          completed_at?: string | null;
          completed_local_date?: string | null;
          created_at?: string;
          difficulty_rating?: number | null;
          id?: string;
          program_day_id?: string | null;
          session_type?: string;
          started_at?: string;
          status?: string;
          total_seconds?: number;
          user_id: string;
          user_program_id?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["workout_sessions"]["Insert"]>;
        Relationships: [];
      };
      workout_session_exercises: {
        Row: {
          completed_duration_seconds: number | null;
          completed_reps: number | null;
          completed_sets: number;
          exercise_id: string;
          id: string;
          notes: string | null;
          position: number;
          replacement_exercise_id: string | null;
          skipped: boolean;
          target_duration_seconds: number | null;
          target_reps_max: number | null;
          target_reps_min: number | null;
          target_sets: number;
          workout_session_id: string;
        };
        Insert: {
          completed_duration_seconds?: number | null;
          completed_reps?: number | null;
          completed_sets?: number;
          exercise_id: string;
          id?: string;
          notes?: string | null;
          position: number;
          replacement_exercise_id?: string | null;
          skipped?: boolean;
          target_duration_seconds?: number | null;
          target_reps_max?: number | null;
          target_reps_min?: number | null;
          target_sets?: number;
          workout_session_id: string;
        };
        Update: Partial<Database["public"]["Tables"]["workout_session_exercises"]["Insert"]>;
        Relationships: [];
      };
      workout_set_logs: {
        Row: {
          completed: boolean;
          created_at: string;
          duration_seconds: number | null;
          id: string;
          reps_completed: number | null;
          set_number: number;
          workout_session_exercise_id: string;
        };
        Insert: {
          completed?: boolean;
          created_at?: string;
          duration_seconds?: number | null;
          id?: string;
          reps_completed?: number | null;
          set_number: number;
          workout_session_exercise_id: string;
        };
        Update: Partial<Database["public"]["Tables"]["workout_set_logs"]["Insert"]>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
