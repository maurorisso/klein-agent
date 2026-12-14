import { runAgent } from '../src/agent.js';
import { models } from '../src/model.js';

export async function languageModels() {
  const result = await runAgent({
    model: models().chat,
    instructions: 'Explain concepts for a first-time museum visitor in two sentences.',
    messages: [{ role: 'user', content: 'Why do meteorites look different from most rocks?' }],
  });
  return { answer: result.text, trajectory: result.trajectory };
}
