import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { generateText } from 'ai';
import { models } from '../src/model.js';

// https://ai-sdk.dev/docs/foundations/prompts#image-parts
export async function multimodal(filename?: string) {
  if (!filename) throw new Error('Pass a local PNG, JPEG, or WebP image after lesson 09.');
  const types = new Map([['.png', 'image/png'], ['.jpg', 'image/jpeg'], ['.jpeg', 'image/jpeg'], ['.webp', 'image/webp']]);
  const mediaType = types.get(extname(filename).toLowerCase());
  if (!mediaType) throw new Error('Use a PNG, JPEG, or WebP image.');
  const image = await readFile(filename);
  const { text } = await generateText({
    model: models().chat,
    messages: [{
      role: 'user',
      content: [
        { type: 'text', text: 'Write a concise alt-text description of the visible content.' },
        { type: 'image', image, mediaType },
      ],
    }],
  });
  return text;
}
