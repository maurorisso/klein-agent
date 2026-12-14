import { introduction } from './01-introduction.js';
import { languageModels } from './02-language-models.js';
import { reasoning } from './03-reasoning.js';
import { memory, retrieval, trimMemory } from './04-memory.js';
import { museumGuide, promptedTool } from './05-tools.js';
import { nativePlanning, planning } from './06-planning.js';
import { evaluation, judge } from './07-evaluation.js';
import { collaboration } from './08-collaboration.js';
import { multimodal } from './09-multimodal.js';
import { codingAgent } from './10-coding-agent.js';
import { inspectCatalogServer, useCatalogServer } from './mcp-client.js';

const lessons = new Map<string, (argument?: string) => unknown>([
  ['01', introduction],
  ['02', languageModels],
  ['03', reasoning],
  ['04', memory],
  ['04-trim', trimMemory],
  ['04-rag', retrieval],
  ['05', museumGuide],
  ['05-prompt', promptedTool],
  ['05-mcp', useCatalogServer],
  ['05-mcp-inspect', inspectCatalogServer],
  ['06', planning],
  ['06-native', nativePlanning],
  ['07', evaluation],
  ['07-judge', judge],
  ['08', collaboration],
  ['09', multimodal],
  ['10', codingAgent],
]);

const [lesson = '01', argument] = process.argv.slice(2);
try {
  const run = lessons.get(lesson);
  if (!run) throw new Error(`Choose a lesson: ${[...lessons.keys()].join(', ')}.`);
  const result = await run(argument);
  console.log(typeof result === 'string' ? result : JSON.stringify(result, null, 2));
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
