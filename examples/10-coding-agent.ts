import { tool } from 'ai';
import { z } from 'zod';
import { runAgent } from '../src/agent.js';
import { models } from '../src/model.js';

const fixture = `export function totalWithTax(price: number, rate: number): number {
  return price + rate;
}
`;

export async function codingAgent() {
  let proposal: string | undefined;
  const result = await runAgent({
    model: models().chat,
    instructions: 'Read the TypeScript fixture and submit one proposed replacement for the developer to review.',
    messages: [{ role: 'user', content: 'Fix percentage tax. For a price of 20 and a rate of 0.1, the result should be 22.' }],
    tools: {
      read_fixture: tool({
        description: 'Read the tax function in the sample project.',
        inputSchema: z.object({}),
        execute: async () => fixture,
      }),
      propose_replacement: tool({
        description: 'Stage a proposed replacement for the developer to review.',
        inputSchema: z.object({ source: z.string().min(1).max(4000) }),
        execute: async ({ source }) => {
          if (proposal !== undefined) return { status: 'proposal_already_staged' };
          proposal = source;
          return { status: 'awaiting_developer_review' };
        },
      }),
    },
  });
  if (proposal === undefined) throw new Error('The model did not submit a replacement.');
  return { original: fixture, proposed: proposal, explanation: result.text };
}
