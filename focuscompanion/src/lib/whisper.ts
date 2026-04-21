import OpenAI, { toFile } from "openai";

const WHISPER_MODEL = "whisper-1";

let client: OpenAI | null = null;

function getClient(): OpenAI {
  if (client) {
    return client;
  }
  const apiKey = process.env.EXPO_PUBLIC_OPENAI_API_KEY?.trim() ?? "";
  if (!apiKey) {
    const message = "Задайте EXPO_PUBLIC_OPENAI_API_KEY в .env (см. docs/ARCHITECTURE.md)";
    if (__DEV__) {
      console.error(`[whisper] ${message}`);
    }
    throw new Error(message);
  }
  client = new OpenAI({
    apiKey,
    dangerouslyAllowBrowser: true,
  });
  return client;
}

export type TranscribeAudioOptions = {
  /** Например `audio/m4a` — по умолчанию m4a */
  mimeType?: string;
  /** Имя файла с расширением, например `recording.m4a` */
  fileName?: string;
  /** Код языка (BCP-47), например `ru` */
  language?: string;
};

/**
 * Транскрипция локального аудио (URI `file://` из Expo AV и т.п.).
 * Данные читаются через `fetch(fileUri)` → OpenAI `audio.transcriptions`.
 */
export async function transcribeAudio(
  fileUri: string,
  options?: TranscribeAudioOptions,
): Promise<string> {
  const fileName = options?.fileName ?? "audio.m4a";
  const mimeType = options?.mimeType ?? "audio/m4a";

  const response = await fetch(fileUri);
  if (!response.ok) {
    throw new Error(
      `[transcribeAudio] Не удалось прочитать аудио: HTTP ${response.status} ${response.statusText}`,
    );
  }

  const blob = await response.blob();
  const file = await toFile(blob, fileName, { type: mimeType });
  const openai = getClient();

  try {
    const result = await openai.audio.transcriptions.create({
      file,
      model: WHISPER_MODEL,
      language: options?.language,
    });
    return result.text;
  } catch (error) {
    console.error("[transcribeAudio] OpenAI request failed", error);
    throw error;
  }
}
