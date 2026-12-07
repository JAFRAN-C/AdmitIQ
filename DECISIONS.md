
## 2026-12-07 — Optional fine-tuned model for retake questions
- **Decision**: Retake generation first tries the fine-tuned Qwen3 model served from Colab (`MODEL_SERVER_URL`, `POST /retest`, see `app/src/ai/customModelClient.ts`). If the variable is unset or the model returns nothing, it falls back to Groq, then to the offline path.
- **Rationale**: Reverses Decision 2 only for retakes; the app still works with no model, no key and no tunnel.
