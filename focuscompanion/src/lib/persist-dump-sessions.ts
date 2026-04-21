import type { Json } from "../types/database";
import type { BrainDumpParsed } from "./parse-brain-dump";
import { ensureAuthSession, supabase } from "./supabase";

export async function insertSosSessionRow(input: {
  rawInput: string;
  claudeResponse: string;
}): Promise<void> {
  const userId = await ensureAuthSession();
  if (!userId) {
    if (__DEV__) {
      console.warn("[persist] sos_session: нет user id");
    }
    return;
  }
  const { error } = await supabase.from("sos_sessions").insert({
    user_id: userId,
    raw_input: input.rawInput,
    claude_response: input.claudeResponse,
  });
  if (error) {
    console.error("[persist] sos_session", error.message);
  }
}

export async function insertBrainDumpRow(input: {
  rawText: string;
  parsed: BrainDumpParsed;
}): Promise<void> {
  const userId = await ensureAuthSession();
  if (!userId) {
    if (__DEV__) {
      console.warn("[persist] brain_dumps: нет user id");
    }
    return;
  }
  const parsed = input.parsed as unknown as Json;
  const { error } = await supabase.from("brain_dumps").insert({
    user_id: userId,
    raw_text: input.rawText,
    parsed_tasks: parsed,
  });
  if (error) {
    console.error("[persist] brain_dumps", error.message);
  }
}
