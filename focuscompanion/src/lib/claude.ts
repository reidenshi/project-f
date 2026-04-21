import Anthropic from "@anthropic-ai/sdk";

const ANTHROPIC_MODEL = "claude-3-5-sonnet-20241022";
const ANTHROPIC_MAX_TOKENS = 150;

let client: Anthropic | null = null;

function getClient(): Anthropic {
  if (client) {
    return client;
  }
  const apiKey = process.env.EXPO_PUBLIC_ANTHROPIC_API_KEY?.trim() ?? "";
  if (!apiKey) {
    const message = "Задайте EXPO_PUBLIC_ANTHROPIC_API_KEY в .env (см. docs/ARCHITECTURE.md)";
    if (__DEV__) {
      console.error(`[claude] ${message}`);
    }
    throw new Error(message);
  }
  client = new Anthropic({
    apiKey,
    // Expo / RN: запросы из JS-сборки (как в браузере)
    dangerouslyAllowBrowser: true,
  });
  return client;
}

function textFromMessageContent(
  content: Anthropic.Message["content"],
): string {
  for (const block of content) {
    if (block.type === "text") {
      return block.text;
    }
  }
  return "";
}

export async function callClaude(
  systemPrompt: string,
  userMessage: string,
): Promise<string> {
  const anthropic = getClient();
  try {
    const message = await anthropic.messages.create({
      model: ANTHROPIC_MODEL,
      max_tokens: ANTHROPIC_MAX_TOKENS,
      system: systemPrompt,
      messages: [{ role: "user", content: userMessage }],
    });
    return textFromMessageContent(message.content);
  } catch (error) {
    console.error("[callClaude] Anthropic request failed", error);
    throw error;
  }
}
