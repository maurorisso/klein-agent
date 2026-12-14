import { fileURLToPath } from 'node:url';
import { createMCPClient } from '@ai-sdk/mcp';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { runAgent } from '../src/agent.js';
import { models } from '../src/model.js';

// https://ai-sdk.dev/docs/ai-sdk-core/mcp-tools#stdio-transport-local-servers
function connectCatalog() {
  return createMCPClient({
    transport: new StdioClientTransport({
      command: process.execPath,
      args: ['--import', 'tsx', fileURLToPath(new URL('./mcp-server.ts', import.meta.url))],
    }),
  });
}

export async function inspectCatalogServer() {
  const client = await connectCatalog();
  try {
    const { tools } = await client.listTools();
    const result = await client.callTool({ name: 'lookup_exhibit', arguments: { name: 'meteorite' } });
    if (result.isError) throw new Error(JSON.stringify(result.content));
    return { tools: tools.map(tool => tool.name), result: result.content };
  } finally {
    await client.close();
  }
}

export async function useCatalogServer() {
  const model = models().chat;
  const client = await connectCatalog();
  try {
    const result = await runAgent({
      model,
      instructions: 'Consult the museum catalog before answering.',
      messages: [{ role: 'user', content: 'Where is the meteorite and when does it close?' }],
      tools: await client.tools(),
    });
    return { answer: result.text, trajectory: result.trajectory };
  } finally {
    await client.close();
  }
}
