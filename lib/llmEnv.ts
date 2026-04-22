import OpenAI from "openai";

export const GROQ_OPENAI_COMPAT_BASE_URL = "https://api.groq.com/openai/v1";

export const DEFAULT_GROQ_MODEL = "llama-3.3-70b-versatile";

export const DEFAULT_OPENAI_MODEL = "gpt-4o-mini";

export type LlmEnvConfig =
  | { provider: "groq"; apiKey: string; baseURL: string; model: string }
  | { provider: "openai"; apiKey: string; model: string };

export function resolveLlmEnv(): LlmEnvConfig | null {
  const groqKey = process.env.GROQ_API_KEY?.trim();
  if (groqKey) {
    return {
      provider: "groq",
      apiKey: groqKey,
      baseURL: GROQ_OPENAI_COMPAT_BASE_URL,
      model: process.env.GROQ_MODEL?.trim() || DEFAULT_GROQ_MODEL,
    };
  }

  const openaiKey = process.env.OPENAI_API_KEY?.trim();
  if (openaiKey) {
    return {
      provider: "openai",
      apiKey: openaiKey,
      model: process.env.OPENAI_MODEL?.trim() || DEFAULT_OPENAI_MODEL,
    };
  }

  return null;
}

export function createChatClient(cfg: LlmEnvConfig): OpenAI {
  if (cfg.provider === "groq") {
    return new OpenAI({
      apiKey: cfg.apiKey,
      baseURL: cfg.baseURL,
    });
  }
  return new OpenAI({ apiKey: cfg.apiKey });
}
