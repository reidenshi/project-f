import "react-native-url-polyfill/auto";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../types/database";

function getSupabaseConfig(): { url: string; anonKey: string } {
  const url = process.env.EXPO_PUBLIC_SUPABASE_URL?.trim() ?? "";
  const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? "";
  if (!url || !anonKey) {
    const message =
      "Задайте EXPO_PUBLIC_SUPABASE_URL и EXPO_PUBLIC_SUPABASE_ANON_KEY в .env (см. docs/ARCHITECTURE.md)";
    if (__DEV__) {
      console.error(`[supabase] ${message}`);
    }
    throw new Error(message);
  }
  return { url, anonKey };
}

const { url, anonKey } = getSupabaseConfig();

export const supabase: SupabaseClient<Database> = createClient<Database>(
  url,
  anonKey,
  {
    auth: {
      storage: AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  },
);

/** Сессия для RLS: текущий пользователь или anonymous sign-in (включить в Supabase → Auth). */
export async function ensureAuthSession(): Promise<string | null> {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (session?.user?.id) {
    return session.user.id;
  }
  const { data, error } = await supabase.auth.signInAnonymously();
  if (error) {
    if (__DEV__) {
      console.warn(
        "[supabase] signInAnonymously:",
        error.message,
        "— Включи Anonymous sign-in в дашборде Supabase, если нужны insert в БД.",
      );
    }
    return null;
  }
  return data.user?.id ?? null;
}
