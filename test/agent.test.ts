import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { test } from 'node:test';
import { runAgent, StepLimitError } from '../src/agent.js';
import { catalogTools } from '../src/catalog.js';
import { models } from '../src/model.js';
import { recentTurns } from '../src/memory.js';
import { inspectCatalogServer } from '../examples/mcp-client.js';

test('the HTTP adapter sends validated tool results back to the model', async t => {
  const requests: { model: string; messages: { role: string; content: string; tool_call_id?: string }[] }[] = [];
  const server = createServer(async (request, response) => {
    assert.equal(request.url, '/v1/chat/completions');
    const chunks: Buffer[] = [];
    for await (const chunk of request) chunks.push(chunk);
    requests.push(JSON.parse(Buffer.concat(chunks).toString()));

    const hasObservation = requests.at(-1)?.messages.some(message => message.role === 'tool');
    const message = hasObservation
      ? { role: 'assistant', content: 'West Gallery, until 16:00.' }
      : {
          role: 'assistant',
          content: null,
          tool_calls: [{
            id: 'catalog-1',
            type: 'function',
            function: { name: 'lookup_exhibit', arguments: '{"name":"meteorite"}' },
          }],
        };
    response.writeHead(200, { 'Content-Type': 'application/json' });
    response.end(JSON.stringify({
      id: 'completion',
      object: 'chat.completion',
      model: 'fixture',
      choices: [{ index: 0, message, finish_reason: hasObservation ? 'stop' : 'tool_calls' }],
    }));
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise<void>((resolve, reject) => {
    server.close(error => error ? reject(error) : resolve());
  }));
  const address = server.address();
  assert.ok(address && typeof address !== 'string');

  const options = {
    model: models({ KLEIN_BASE_URL: `http://127.0.0.1:${address.port}/v1`, KLEIN_MODEL: 'fixture' }).chat,
    tools: catalogTools,
    messages: [{ role: 'user', content: 'Where is the meteorite?' } as const],
  };
  const result = await runAgent(options);
  assert.equal(result.text, 'West Gallery, until 16:00.');
  assert.equal(requests.length, 2);
  assert.equal(requests[0]?.model, 'fixture');
  const observation = requests[1]?.messages.find(message => message.role === 'tool');
  assert.equal(observation?.tool_call_id, 'catalog-1');
  assert.deepEqual(JSON.parse(observation?.content ?? 'null'), { room: 'West Gallery', closes: '16:00' });
  assert.equal(result.trajectory.length, 2);
  assert.equal(options.messages.length, 1);

  await assert.rejects(runAgent({ ...options, maxSteps: 1 }), StepLimitError);
  assert.equal(requests.length, 3);
});

test('memory trims whole turns and supports an empty context window', () => {
  const turns = [{ user: 'One', assistant: 'First' }, { user: 'Two', assistant: 'Second' }];
  assert.deepEqual(recentTurns(turns, 1), [
    { role: 'user', content: 'Two' },
    { role: 'assistant', content: 'Second' },
  ]);
  assert.deepEqual(recentTurns(turns, 0), []);
});

test('the MCP client discovers and calls the catalog tool', async () => {
  const { tools, result } = await inspectCatalogServer();
  assert.deepEqual(tools, ['lookup_exhibit']);
  assert.deepEqual(result, [{
    type: 'text',
    text: JSON.stringify({ room: 'West Gallery', closes: '16:00' }),
  }]);
});
