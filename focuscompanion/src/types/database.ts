// Источник правды: `supabase gen types typescript` после деплоя схемы.
// Сейчас синхронизировано с `docs/schema.sql` (MVP, без `auth` / `storage`).

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      tasks: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          status: string;
          created_at: string;
          updated_at: string;
          last_microstep: string | null;
          stuck_count: number;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          status?: string;
          created_at?: string;
          updated_at?: string;
          last_microstep?: string | null;
          stuck_count?: number;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          status?: string;
          created_at?: string;
          updated_at?: string;
          last_microstep?: string | null;
          stuck_count?: number;
        };
        Relationships: [];
      };
      sos_sessions: {
        Row: {
          id: string;
          user_id: string;
          raw_input: string | null;
          claude_response: string | null;
          completed: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          raw_input?: string | null;
          claude_response?: string | null;
          completed?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          raw_input?: string | null;
          claude_response?: string | null;
          completed?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      brain_dumps: {
        Row: {
          id: string;
          user_id: string;
          raw_text: string | null;
          parsed_tasks: Json | null;
          shown_tasks: string[] | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          raw_text?: string | null;
          parsed_tasks?: Json | null;
          shown_tasks?: string[] | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          raw_text?: string | null;
          parsed_tasks?: Json | null;
          shown_tasks?: string[] | null;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

export type PublicTables = Database["public"]["Tables"];
export type TaskRow = PublicTables["tasks"]["Row"];
export type SosSessionRow = PublicTables["sos_sessions"]["Row"];
export type BrainDumpRow = PublicTables["brain_dumps"]["Row"];
