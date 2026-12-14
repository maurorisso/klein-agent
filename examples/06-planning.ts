import { generateText, stepCountIs } from 'ai';
import { runAgent } from '../src/agent.js';
import { catalogTools } from '../src/catalog.js';
import { models } from '../src/model.js';

const request = 'Look up both exhibits, then tell me which gallery closes earlier.';

export async function planning() {
  const result = await runAgent({
    model: models().chat,
    tools: catalogTools,
    messages: [{ role: 'user', content: request }],
  });
  return { answer: result.text, trajectory: result.trajectory };
}

// https://ai-sdk.dev/docs/ai-sdk-core/tools-and-tool-calling#multi-step-calls
export async function nativePlanning() {
  const result = await generateText({
    model: models().chat,
    tools: catalogTools,
    prompt: request,
    stopWhen: stepCountIs(5),
  });
  if (result.finishReason !== 'stop' || !result.text.trim()) {
    throw new Error(`No final answer (${result.finishReason}).`);
  }
  return { answer: result.text, steps: result.steps.length };
}
