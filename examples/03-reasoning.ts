import { generateText } from 'ai';
import { models } from '../src/model.js';

export async function reasoning() {
  const model = models().chat;
  const problem = 'A room admits 18 people every 15 minutes. How many whole groups do 54 visitors form?';
  const attempts = await Promise.all(Array.from({ length: 3 }, async () => {
    const result = await generateText({
      model,
      prompt: `${problem}\nReply with only the final integer.`,
    });
    return { answer: result.text.trim(), reasoningReported: Boolean(result.reasoningText) };
  }));

  const votes = new Map<string, number>();
  for (const { answer } of attempts) {
    if (/^\d+$/.test(answer)) votes.set(answer, (votes.get(answer) ?? 0) + 1);
  }
  const majority = [...votes].find(([, count]) => count > attempts.length / 2)?.[0];
  const verified = attempts.find(({ answer }) => answer === String(54 / 18))?.answer;
  return { attempts, majority: majority ?? null, verified: verified ?? null };
}
