import { tool } from 'ai';
import { z } from 'zod';
import { runAgent } from '../src/agent.js';
import { catalogTools } from '../src/catalog.js';
import { models } from '../src/model.js';

export async function collaboration() {
  const model = models().chat;
  const tools = {
    research_exhibits: tool({
      description: 'Delegate factual catalog research to a museum specialist.',
      inputSchema: z.object({ question: z.string().min(1) }),
      execute: async ({ question }) => {
        const result = await runAgent({
          model,
          instructions: 'Look up exhibit facts and return a short, factual report.',
          tools: catalogTools,
          messages: [{ role: 'user', content: question }],
          maxSteps: 3,
        });
        return result.text;
      },
    }),
  };
  const result = await runAgent({
    model,
    instructions: 'Delegate exhibit research to the specialist, then write a short itinerary from the report.',
    messages: [{ role: 'user', content: 'Plan a visit to both the telescope and the meteorite.' }],
    tools,
    maxSteps: 3,
  });
  return { answer: result.text, trajectory: result.trajectory };
}
