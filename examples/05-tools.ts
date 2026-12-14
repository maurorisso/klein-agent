import { readFile } from 'node:fs/promises';
import { generateText } from 'ai';
import { runAgent } from '../src/agent.js';
import { catalogTools, exhibitInput, lookupExhibit } from '../src/catalog.js';
import { models } from '../src/model.js';

export async function promptedTool() {
  const model = models().chat;
  const request = 'Where can I see the meteorite?';
  const { text } = await generateText({
    model,
    instructions: 'Choose a catalog input. Return exactly one JSON object with the key "name" and value "telescope" or "meteorite".',
    prompt: request,
  });
  const input = exhibitInput.parse(JSON.parse(text));
  const observation = lookupExhibit(input);
  const answer = await generateText({
    model,
    instructions: 'Answer using the supplied catalog result.',
    prompt: JSON.stringify({ request, input, observation }),
  });
  return { input, observation, answer: answer.text };
}

export async function museumGuide() {
  const instructions = await readFile(new URL('./museum-guide.md', import.meta.url), 'utf8');
  const result = await runAgent({
    model: models().chat,
    instructions,
    tools: catalogTools,
    messages: [{ role: 'user', content: 'Where is the telescope and when does it close?' }],
  });
  return { answer: result.text, trajectory: result.trajectory };
}
