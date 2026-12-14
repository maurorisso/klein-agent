import { generateText } from 'ai';
import { indexNotes, recentTurns, summarizeTurns } from '../src/memory.js';
import type { TextTurn } from '../src/memory.js';
import { models } from '../src/model.js';

const turns: TextTurn[] = [
  { user: 'Call me Noor. I prefer quiet rooms.', assistant: 'I can help plan a quiet visit.' },
  { user: 'I want to see the meteorite.', assistant: 'It is in the West Gallery.' },
];

export function trimMemory() {
  return recentTurns(turns, 1);
}

export async function memory() {
  const model = models().chat;
  const summary = await summarizeTurns(model, turns.slice(0, -1));
  const { text } = await generateText({
    model,
    instructions: 'Use the previous conversation and its summary to answer the visitor.',
    messages: [
      { role: 'user', content: `Summary of earlier conversation: ${summary}` },
      ...recentTurns(turns, 1),
      { role: 'user', content: 'Remind me of my name and which exhibit I picked.' },
    ],
  });
  return { summary, answer: text };
}

export async function retrieval() {
  const { chat, embedding } = models();
  const search = await indexNotes(embedding(), [
    'Quiet hours are Saturday from 09:00 to 10:00.',
    'The telescope is located in the North Gallery.',
    'The west entrance has a step-free ramp.',
  ]);
  const question = 'Which museum entrance is accessible without steps?';
  const sources = await search(question, 1);
  const { text } = await generateText({
    model: chat,
    instructions: 'Answer using the supplied notes. Say when the notes do not contain the answer.',
    prompt: JSON.stringify({ question, notes: sources.map(source => source.text) }),
  });
  return { answer: text, sources };
}
