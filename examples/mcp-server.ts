import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { exhibitInput, lookupExhibit } from '../src/catalog.js';

// https://ts.sdk.modelcontextprotocol.io/server#stdio
const server = new McpServer({ name: 'museum-catalog', version: '1.0.0' });
server.registerTool('lookup_exhibit', {
  description: 'Find the gallery and closing time for a museum exhibit.',
  inputSchema: exhibitInput,
}, async input => ({
  content: [{ type: 'text', text: JSON.stringify(lookupExhibit(input)) }],
}));
await server.connect(new StdioServerTransport());
