import { cosineSimilarity, embed, embedMany, generateText } from 'ai';
import type { EmbeddingModel, LanguageModel, ModelMessage } from 'ai';

export type TextTurn = { user: string; assistant: string };

export function recentTurns(turns: readonly TextTurn[], keep: number): ModelMessage[] {
  if (!Number.isSafeInteger(keep) || keep < 0) {
    throw new RangeError('keep must be a nonnegative integer.');
  }

  return turns.slice(Math.max(0, turns.length - keep)).flatMap<ModelMessage>(turn => [
    { role: 'user', content: turn.user },
    { role: 'assistant', content: turn.assistant },
  ]);
}

export async function summarizeTurns(model: LanguageModel, turns: readonly TextTurn[]) {
  const { text } = await generateText({
    model,
    instructions: 'Summarize this conversation data in plain text. Preserve relevant facts and preferences.',
    prompt: JSON.stringify(turns),
  });
  return text;
}

// https://ai-sdk.dev/docs/ai-sdk-core/embeddings
export async function indexNotes(model: EmbeddingModel, notes: readonly string[]) {
  const { embeddings } = await embedMany({ model, values: [...notes] });
  const entries = notes.map((text, index) => {
    const vector = embeddings[index];
    if (!vector) throw new Error('Missing document embedding.');
    return { text, vector };
  });

  return async (query: string, limit = 2) => {
    const { embedding } = await embed({ model, value: query });
    return entries
      .map(entry => ({ text: entry.text, score: cosineSimilarity(embedding, entry.vector) }))
      .sort((left, right) => right.score - left.score)
      .slice(0, limit);
  };
}
