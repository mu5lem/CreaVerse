export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18";
  };
  public: {
    Tables: {
      academy_progress: {
        Row: {
          id: string;
          resource_id: string;
          status: string;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          id?: string;
          resource_id: string;
          status?: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          id?: string;
          resource_id?: string;
          status?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "academy_progress_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      admin_users: {
        Row: {
          created_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      ai_usage: {
        Row: {
          bucket: string;
          hits: number;
          subject: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          bucket: string;
          hits?: number;
          subject: string;
          updated_at?: string;
        };
        Update: {
          bucket?: string;
          hits?: number;
          subject?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      assignment_link_opens: {
        Row: {
          assignment_id: string;
          id: string;
          opened_at: string;
          student_id: string;
        };
        ComputedFields: never;
        Insert: {
          assignment_id: string;
          id?: string;
          opened_at?: string;
          student_id: string;
        };
        Update: {
          assignment_id?: string;
          id?: string;
          opened_at?: string;
          student_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "assignment_link_opens_assignment_id_fkey";
            columns: ["assignment_id"];
            isOneToOne: false;
            referencedRelation: "assignments";
            referencedColumns: ["id"];
          },
        ];
      };
      assignment_answer_keys: {
        Row: {
          assignment_id: string;
          keys: Json;
        };
        ComputedFields: never;
        Insert: {
          assignment_id: string;
          keys?: Json;
        };
        Update: {
          assignment_id?: string;
          keys?: Json;
        };
        Relationships: [
          {
            foreignKeyName: "assignment_answer_keys_assignment_id_fkey";
            columns: ["assignment_id"];
            isOneToOne: true;
            referencedRelation: "assignments";
            referencedColumns: ["id"];
          },
        ];
      };
      assignments: {
        Row: {
          assignment_kind: string;
          class_code: string;
          created_at: string;
          description: string | null;
          due_date: string | null;
          id: string;
          link_url: string | null;
          media_url: string | null;
          questions: Json | null;
          title: string;
          total_marks: number | null;
        };
        ComputedFields: never;
        Insert: {
          assignment_kind?: string;
          class_code: string;
          created_at?: string;
          description?: string | null;
          due_date?: string | null;
          id?: string;
          link_url?: string | null;
          media_url?: string | null;
          questions?: Json | null;
          title: string;
          total_marks?: number | null;
        };
        Update: {
          assignment_kind?: string;
          class_code?: string;
          created_at?: string;
          description?: string | null;
          due_date?: string | null;
          id?: string;
          link_url?: string | null;
          media_url?: string | null;
          questions?: Json | null;
          title?: string;
          total_marks?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "assignments_class_code_fkey";
            columns: ["class_code"];
            isOneToOne: false;
            referencedRelation: "classes";
            referencedColumns: ["class_code"];
          },
        ];
      };
      chat_messages: {
        Row: {
          attachment_name: string | null;
          attachment_path: string | null;
          attachment_type: string | null;
          class_code: string;
          created_at: string;
          id: string;
          message_text: string;
          sender_id: string;
        };
        ComputedFields: never;
        Insert: {
          attachment_name?: string | null;
          attachment_path?: string | null;
          attachment_type?: string | null;
          class_code: string;
          created_at?: string;
          id?: string;
          message_text: string;
          sender_id: string;
        };
        Update: {
          attachment_name?: string | null;
          attachment_path?: string | null;
          attachment_type?: string | null;
          class_code?: string;
          created_at?: string;
          id?: string;
          message_text?: string;
          sender_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "chat_messages_class_code_fkey";
            columns: ["class_code"];
            isOneToOne: false;
            referencedRelation: "classes";
            referencedColumns: ["class_code"];
          },
          {
            foreignKeyName: "chat_messages_sender_id_fkey";
            columns: ["sender_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      classes: {
        Row: {
          class_code: string;
          closed_at: string | null;
          created_at: string;
          description: string | null;
          grade: string | null;
          id: string;
          teacher_id: string;
          title: string;
        };
        ComputedFields: never;
        Insert: {
          class_code: string;
          closed_at?: string | null;
          created_at?: string;
          description?: string | null;
          grade?: string | null;
          id?: string;
          teacher_id: string;
          title: string;
        };
        Update: {
          class_code?: string;
          closed_at?: string | null;
          created_at?: string;
          description?: string | null;
          grade?: string | null;
          id?: string;
          teacher_id?: string;
          title?: string;
        };
        Relationships: [
          {
            foreignKeyName: "classes_teacher_id_fkey";
            columns: ["teacher_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      class_join_requests: {
        Row: {
          answers: Json;
          class_code: string;
          created_at: string;
          decided_at: string | null;
          decided_by: string | null;
          id: string;
          status: string;
          student_id: string;
        };
        ComputedFields: never;
        Insert: {
          answers?: Json;
          class_code: string;
          created_at?: string;
          decided_at?: string | null;
          decided_by?: string | null;
          id?: string;
          status?: string;
          student_id: string;
        };
        Update: {
          answers?: Json;
          class_code?: string;
          created_at?: string;
          decided_at?: string | null;
          decided_by?: string | null;
          id?: string;
          status?: string;
          student_id?: string;
        };
        Relationships: [];
      };
      lab_study_notes: {
        Row: {
          created_at: string;
          discipline: string;
          id: string;
          metrics: Json;
          summary: string;
          topic_id: string;
          topic_title: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          discipline: string;
          id?: string;
          metrics?: Json;
          summary: string;
          topic_id: string;
          topic_title: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          discipline?: string;
          id?: string;
          metrics?: Json;
          summary?: string;
          topic_id?: string;
          topic_title?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      mentor_applications: {
        Row: {
          answers: Json;
          created_at: string;
          id: string;
          review_note: string | null;
          reviewed_at: string | null;
          reviewed_by: string | null;
          status: string;
          subject: string;
          user_id: string;
          visibility: string;
        };
        ComputedFields: never;
        Insert: {
          answers: Json;
          created_at?: string;
          id?: string;
          review_note?: string | null;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          status?: string;
          subject: string;
          user_id: string;
          visibility: string;
        };
        Update: {
          answers?: Json;
          created_at?: string;
          id?: string;
          review_note?: string | null;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          status?: string;
          subject?: string;
          user_id?: string;
          visibility?: string;
        };
        Relationships: [];
      };
      mentor_workspaces: {
        Row: {
          created_at: string;
          join_questions: Json;
          subject: string;
          user_id: string;
          visibility: string;
          workspace_code: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          join_questions?: Json;
          subject: string;
          user_id: string;
          visibility: string;
          workspace_code: string;
        };
        Update: {
          created_at?: string;
          join_questions?: Json;
          subject?: string;
          user_id?: string;
          visibility?: string;
          workspace_code?: string;
        };
        Relationships: [];
      };
      direct_messages: {
        Row: {
          class_code: string;
          content: string;
          created_at: string;
          id: string;
          sender_id: string;
          student_id: string;
          teacher_id: string;
        };
        ComputedFields: never;
        Insert: {
          class_code: string;
          content: string;
          created_at?: string;
          id?: string;
          sender_id: string;
          student_id: string;
          teacher_id: string;
        };
        Update: {
          class_code?: string;
          content?: string;
          created_at?: string;
          id?: string;
          sender_id?: string;
          student_id?: string;
          teacher_id?: string;
        };
        Relationships: [];
      };
      discussion_posts: {
        Row: {
          attached_summary: string | null;
          attached_topic_id: string | null;
          attachments: Json | null;
          author_id: string;
          author_name: string;
          author_role: string;
          body: string;
          created_at: string;
          id: string;
          is_verified: boolean;
          report_count: number;
          stance: string;
          thread_id: string;
          upvotes: number;
        };
        ComputedFields: never;
        Insert: {
          attached_summary?: string | null;
          attached_topic_id?: string | null;
          attachments?: Json | null;
          author_id: string;
          author_name: string;
          author_role?: string;
          body: string;
          created_at?: string;
          id?: string;
          is_verified?: boolean;
          report_count?: number;
          stance?: string;
          thread_id: string;
          upvotes?: number;
        };
        Update: {
          attached_summary?: string | null;
          attached_topic_id?: string | null;
          attachments?: Json | null;
          author_id?: string;
          author_name?: string;
          author_role?: string;
          body?: string;
          created_at?: string;
          id?: string;
          is_verified?: boolean;
          report_count?: number;
          stance?: string;
          thread_id?: string;
          upvotes?: number;
        };
        Relationships: [
          {
            foreignKeyName: "discussion_posts_thread_id_fkey";
            columns: ["thread_id"];
            isOneToOne: false;
            referencedRelation: "discussion_threads";
            referencedColumns: ["id"];
          },
        ];
      };
      discussion_reports: {
        Row: {
          created_at: string;
          id: string;
          reason: string;
          reporter_id: string;
          target_id: string;
          target_type: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          reason?: string;
          reporter_id: string;
          target_id: string;
          target_type: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          reason?: string;
          reporter_id?: string;
          target_id?: string;
          target_type?: string;
        };
        Relationships: [];
      };
      discussion_threads: {
        Row: {
          attached_metrics: Json | null;
          attached_summary: string | null;
          attached_topic_id: string | null;
          attachments: Json | null;
          author_id: string;
          author_name: string;
          author_role: string;
          body: string;
          con_count: number;
          created_at: string;
          discipline: string;
          has_verified: boolean;
          id: string;
          kind: string;
          level: string;
          pro_count: number;
          reply_count: number;
          report_count: number;
          title: string;
          upvotes: number;
        };
        ComputedFields: never;
        Insert: {
          attached_metrics?: Json | null;
          attached_summary?: string | null;
          attached_topic_id?: string | null;
          attachments?: Json | null;
          author_id: string;
          author_name: string;
          author_role?: string;
          body: string;
          con_count?: number;
          created_at?: string;
          discipline?: string;
          has_verified?: boolean;
          id?: string;
          kind: string;
          level?: string;
          pro_count?: number;
          reply_count?: number;
          report_count?: number;
          title: string;
          upvotes?: number;
        };
        Update: {
          attached_metrics?: Json | null;
          attached_summary?: string | null;
          attached_topic_id?: string | null;
          attachments?: Json | null;
          author_id?: string;
          author_name?: string;
          author_role?: string;
          body?: string;
          con_count?: number;
          created_at?: string;
          discipline?: string;
          has_verified?: boolean;
          id?: string;
          kind?: string;
          level?: string;
          pro_count?: number;
          reply_count?: number;
          report_count?: number;
          title?: string;
          upvotes?: number;
        };
        Relationships: [];
      };
      discussion_votes: {
        Row: {
          created_at: string;
          id: string;
          target_id: string;
          target_type: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          target_id: string;
          target_type: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          target_id?: string;
          target_type?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      enrollment_requests: {
        Row: {
          class_code: string;
          created_at: string;
          decided_at: string | null;
          decided_by: string | null;
          id: string;
          kind: string;
          reason: string | null;
          status: string;
          student_id: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          class_code: string;
          created_at?: string;
          decided_at?: string | null;
          decided_by?: string | null;
          id?: string;
          kind: string;
          reason?: string | null;
          status?: string;
          student_id: string;
          updated_at?: string;
        };
        Update: {
          class_code?: string;
          created_at?: string;
          decided_at?: string | null;
          decided_by?: string | null;
          id?: string;
          kind?: string;
          reason?: string | null;
          status?: string;
          student_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "enrollment_requests_class_code_fkey";
            columns: ["class_code"];
            isOneToOne: false;
            referencedRelation: "classes";
            referencedColumns: ["class_code"];
          },
          {
            foreignKeyName: "enrollment_requests_decided_by_fkey";
            columns: ["decided_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "enrollment_requests_student_id_fkey";
            columns: ["student_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      enrollments: {
        Row: {
          class_code: string;
          enrolled_at: string;
          id: string;
          student_id: string;
          suspended: boolean;
        };
        ComputedFields: never;
        Insert: {
          class_code: string;
          enrolled_at?: string;
          id?: string;
          student_id: string;
          suspended?: boolean;
        };
        Update: {
          class_code?: string;
          enrolled_at?: string;
          id?: string;
          student_id?: string;
          suspended?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: "enrollments_class_code_fkey";
            columns: ["class_code"];
            isOneToOne: false;
            referencedRelation: "classes";
            referencedColumns: ["class_code"];
          },
          {
            foreignKeyName: "enrollments_student_id_fkey";
            columns: ["student_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      feedback: {
        Row: {
          comments: string | null;
          created_at: string;
          id: string;
          rating: number;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          comments?: string | null;
          created_at?: string;
          id?: string;
          rating: number;
          user_id: string;
        };
        Update: {
          comments?: string | null;
          created_at?: string;
          id?: string;
          rating?: number;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "feedback_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      invite_codes: {
        Row: {
          active: boolean;
          code: string;
          created_at: string;
          created_by: string | null;
          expires_at: string | null;
          id: string;
          max_uses: number;
          role: string;
          uses: number;
        };
        ComputedFields: never;
        Insert: {
          active?: boolean;
          code: string;
          created_at?: string;
          created_by?: string | null;
          expires_at?: string | null;
          id?: string;
          max_uses?: number;
          role: string;
          uses?: number;
        };
        Update: {
          active?: boolean;
          code?: string;
          created_at?: string;
          created_by?: string | null;
          expires_at?: string | null;
          id?: string;
          max_uses?: number;
          role?: string;
          uses?: number;
        };
        Relationships: [];
      };
      journal_entries: {
        Row: {
          content: string;
          created_at: string;
          entry_date: string;
          id: string;
          mood: string | null;
          self_assessment: Json | null;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          content: string;
          created_at?: string;
          entry_date?: string;
          id?: string;
          mood?: string | null;
          self_assessment?: Json | null;
          user_id: string;
        };
        Update: {
          content?: string;
          created_at?: string;
          entry_date?: string;
          id?: string;
          mood?: string | null;
          self_assessment?: Json | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "journal_entries_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      mentor_messages: {
        Row: {
          content: string;
          created_at: string;
          id: string;
          role: string;
          subject: string | null;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          content: string;
          created_at?: string;
          id?: string;
          role: string;
          subject?: string | null;
          user_id: string;
        };
        Update: {
          content?: string;
          created_at?: string;
          id?: string;
          role?: string;
          subject?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "mentor_messages_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      notifications: {
        Row: {
          created_at: string;
          id: string;
          link: string | null;
          message: string;
          read: boolean;
          type: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          link?: string | null;
          message: string;
          read?: boolean;
          type: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          link?: string | null;
          message?: string;
          read?: boolean;
          type?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      onboarding_responses: {
        Row: {
          age: number | null;
          age_group: string | null;
          biggest_challenge: string | null;
          class_grade: string | null;
          created_at: string;
          discovery_source: string | null;
          id: string;
          purpose: string | null;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          age?: number | null;
          age_group?: string | null;
          biggest_challenge?: string | null;
          class_grade?: string | null;
          created_at?: string;
          discovery_source?: string | null;
          id?: string;
          purpose?: string | null;
          user_id: string;
        };
        Update: {
          age?: number | null;
          age_group?: string | null;
          biggest_challenge?: string | null;
          class_grade?: string | null;
          created_at?: string;
          discovery_source?: string | null;
          id?: string;
          purpose?: string | null;
          user_id?: string;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          created_at: string;
          current_streak: number;
          deactivated_at: string | null;
          email: string;
          email_verified: boolean;
          feedback_prompt_dismissed: boolean;
          feedback_prompt_snooze_until: string | null;
          full_name: string | null;
          gender: string | null;
          id: string;
          is_suspended: boolean;
          notification_preferences: NonNullable<Json>;
          phone: string | null;
          preferred_language: string;
          role: string;
          school: string | null;
          theme_preference: string;
          username: string | null;
          onboarded: boolean;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          current_streak?: number;
          deactivated_at?: string | null;
          email: string;
          email_verified?: boolean;
          feedback_prompt_dismissed?: boolean;
          feedback_prompt_snooze_until?: string | null;
          full_name?: string | null;
          gender?: string | null;
          id: string;
          is_suspended?: boolean;
          notification_preferences?: NonNullable<Json>;
          phone?: string | null;
          preferred_language?: string;
          role?: string;
          school?: string | null;
          theme_preference?: string;
          username?: string | null;
          onboarded?: boolean;
        };
        Update: {
          created_at?: string;
          current_streak?: number;
          deactivated_at?: string | null;
          email?: string;
          email_verified?: boolean;
          feedback_prompt_dismissed?: boolean;
          feedback_prompt_snooze_until?: string | null;
          full_name?: string | null;
          gender?: string | null;
          id?: string;
          is_suspended?: boolean;
          notification_preferences?: NonNullable<Json>;
          phone?: string | null;
          preferred_language?: string;
          role?: string;
          school?: string | null;
          theme_preference?: string;
          username?: string | null;
          onboarded?: boolean;
        };
        Relationships: [];
      };
      study_notes: {
        Row: {
          body: string;
          created_at: string;
          id: string;
          kind: string;
          lab_discipline: string | null;
          lab_topic_id: string | null;
          lab_topic_title: string | null;
          metrics: Json;
          title: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          body?: string;
          created_at?: string;
          id?: string;
          kind?: string;
          lab_discipline?: string | null;
          lab_topic_id?: string | null;
          lab_topic_title?: string | null;
          metrics?: Json;
          title?: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          body?: string;
          created_at?: string;
          id?: string;
          kind?: string;
          lab_discipline?: string | null;
          lab_topic_id?: string | null;
          lab_topic_title?: string | null;
          metrics?: Json;
          title?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      submissions: {
        Row: {
          answers: Json | null;
          assignment_id: string;
          feedback: string | null;
          file_url: string | null;
          grade: string | null;
          id: string;
          notes: string | null;
          obtained_marks: number | null;
          percentage: number | null;
          student_id: string;
          submitted_at: string;
        };
        ComputedFields: never;
        Insert: {
          answers?: Json | null;
          assignment_id: string;
          feedback?: string | null;
          file_url?: string | null;
          grade?: string | null;
          id?: string;
          notes?: string | null;
          obtained_marks?: number | null;
          percentage?: number | null;
          student_id: string;
          submitted_at?: string;
        };
        Update: {
          answers?: Json | null;
          assignment_id?: string;
          feedback?: string | null;
          file_url?: string | null;
          grade?: string | null;
          id?: string;
          notes?: string | null;
          obtained_marks?: number | null;
          percentage?: number | null;
          student_id?: string;
          submitted_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "submissions_assignment_id_fkey";
            columns: ["assignment_id"];
            isOneToOne: false;
            referencedRelation: "assignments";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "submissions_student_id_fkey";
            columns: ["student_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      teacher_requests: {
        Row: {
          created_at: string;
          id: string;
          school_name: string | null;
          status: string;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          school_name?: string | null;
          status?: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          school_name?: string | null;
          status?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "teacher_requests_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      admin_promote_to_mentor: {
        Args: {
          _subject: string;
          _user_id: string;
          _visibility?: string;
        };
        Returns: Json;
      };
      admin_set_user_status: {
        Args: {
          new_is_suspended: boolean;
          new_role: string;
          target_user_id: string;
        };
        Returns: Json;
      };
      cancel_join_request: {
        Args: { _id: string };
        Returns: Json;
      };
      class_is_open: { Args: { _code: string }; Returns: boolean };
      consume_ai_quota: {
        Args: { _day_limit: number; _minute_limit: number; _subject: string };
        Returns: Json;
      };
      discussion_attachments_ok: {
        Args: { _att: Json; _uid: string };
        Returns: boolean;
      };
      quiz_questions_with_keys: {
        Args: { _assignment_id: string };
        Returns: Json;
      };
      submit_quiz: {
        Args: { _answers: Json; _assignment_id: string };
        Returns: Json;
      };
      discussion_recount: { Args: { _thread: string }; Returns: undefined };
      is_admin: { Args: { _uid: string }; Returns: boolean };
      is_class_teacher: {
        Args: { _class_code: string; _uid: string };
        Returns: boolean;
      };
      is_enrolled: {
        Args: { _class_code: string; _uid: string };
        Returns: boolean;
      };
      is_teacher_or_admin: { Args: { _uid: string }; Returns: boolean };
      join_class: { Args: { _code: string }; Returns: Json };
      my_journal_streak: { Args: Record<PropertyKey, never>; Returns: number };
      recompute_journal_streak: { Args: { _user: string }; Returns: number };
      request_role_upgrade: {
        Args: { invite_code: string; requested_role: string };
        Returns: Json;
      };
      user_deactivate_account: {
        Args: Record<PropertyKey, never>;
        Returns: Json;
      };
      complete_profile: {
        Args: { _full_name: string; _school?: string; _username: string };
        Returns: undefined;
      };
      username_available: {
        Args: { _u: string };
        Returns: boolean;
      };
      apply_to_be_mentor: {
        Args: { _answers: Json; _subject: string; _visibility: string };
        Returns: Json;
      };
      decide_join_request: {
        Args: { _approve: boolean; _id: string };
        Returns: Json;
      };
      discussion_reputation: {
        Args: { _ids: string[] };
        Returns: { author_id: string; points: number }[];
      };
      request_to_join: {
        Args: { _answers: Json; _code: string };
        Returns: Json;
      };
      review_mentor_application: {
        Args: { _approve: boolean; _id: string; _note?: string };
        Returns: Json;
      };
      search_mentors: {
        Args: { _q: string };
        Returns: {
          workspace_code: string;
          mentor_name: string;
          subject: string;
          visibility: string;
          join_questions: Json;
          student_count: number;
        }[];
      };
      update_mentor_workspace: {
        Args: { _questions: Json; _subject: string; _visibility: string };
        Returns: Json;
      };
      verify_discussion_reply: {
        Args: { _reply_id: string; _verified: boolean };
        Returns: undefined;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {},
  },
} as const;
