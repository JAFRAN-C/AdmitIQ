import { AiProvider } from "./types";
import { GroqAdapter } from "./groqAdapter";
import { FallbackAdapter } from "./fallbackAdapter";

export function getAiProvider(): AiProvider {
  if (process.env.GROQ_API_KEY) {
    return new GroqAdapter();
  }
  return new FallbackAdapter();
}
