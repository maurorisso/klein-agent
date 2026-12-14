import { createOpenAICompatible } from '@ai-sdk/openai-compatible';

// https://ai-sdk.dev/providers/openai-compatible-providers
export function models(env = process.env) {
  const baseURL = env.KLEIN_BASE_URL?.trim();
  const model = env.KLEIN_MODEL?.trim();
  if (!baseURL || !model) {
    throw new Error('Set KLEIN_BASE_URL and KLEIN_MODEL. See .env.example.');
  }

  const provider = createOpenAICompatible({
    name: 'klein',
    baseURL,
    apiKey: env.KLEIN_API_KEY?.trim() || undefined,
  });

  return {
    chat: provider.chatModel(model),
    embedding() {
      const embedding = env.KLEIN_EMBEDDING_MODEL?.trim();
      if (!embedding) throw new Error('Set KLEIN_EMBEDDING_MODEL for the RAG lesson.');
      return provider.embeddingModel(embedding);
    },
  };
}
