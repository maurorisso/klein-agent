# klein-agent

Build an AI agent from scratch in TypeScript. Start with a museum catalog lookup, then add a language model, memory, tool calling, and a loop that feeds tool results back to the model. The lessons use Node.js and Vercel AI SDK Core. The [agent loop](src/agent.ts) is small enough to read in one sitting.

This is an independent companion to *An Illustrated Guide to AI Agents* by Maarten Grootendorst and Jay Alammar (O’Reilly). It follows the book’s progression with original TypeScript examples. See the [original notebooks](https://github.com/HandsOnLLM/An-Illustrated-Guide-To-AI-Agents) for the book’s Python exercises.

## Start without an API key

Use Node.js 22.9 or later and npm.

```sh
git clone https://github.com/maurorisso/klein-agent.git
cd klein-agent
npm ci
npm run demo -- 01 meteorite
npm run demo -- 05-mcp-inspect
npm run demo -- 07
```

Lesson `01` runs a deterministic catalog lookup. The MCP example starts a local server over stdio, discovers its catalog tool, and calls it directly. The evaluation example checks a known result and the shape of the closing time.

## Connect a model

Copy `.env.example` to `.env`. Set `KLEIN_BASE_URL` to an OpenAI-compatible API base URL ending in `/v1`, `KLEIN_MODEL` to a chat model ID, and `KLEIN_API_KEY` if your provider requires a key. The examples use Chat Completions, and the retrieval lesson also uses the embeddings endpoint. [AI SDK provider documentation](https://ai-sdk.dev/providers/openai-compatible-providers)

For [local Ollama](https://docs.ollama.com/api/openai-compatibility), start the server and use the settings in `.env.example`.

```sh
cp .env.example .env
ollama pull qwen3:4b
npm run demo -- 02
npm run demo -- 06
```

Lessons that call tools require a tool-capable model. For `04-rag`, also run `ollama pull nomic-embed-text` or configure an embedding model offered by your provider. For `09`, set `KLEIN_MODEL` to a model that supports image input and pass a local PNG, JPEG, or WebP path. The image is sent to the configured endpoint.

## Lessons

Run a lesson with `npm run demo -- <lesson>`.

| Lesson | Examples | What to look for |
| --- | --- | --- |
| [01 · Introduction](examples/01-introduction.ts) | `01` | Turn a choice into a lookup and report the observation. |
| [02 · Language models](examples/02-language-models.ts) | `02` | Separate instructions from the user message and inspect the trajectory. |
| [03 · Reasoning](examples/03-reasoning.ts) | `03` | Sample three answers and compare majority voting with a deterministic verifier. |
| [04 · Memory](examples/04-memory.ts) | `04`, `04-trim`, `04-rag` | Keep recent turns, summarize earlier turns, and retrieve relevant notes by embedding similarity. |
| [05 · Tools](examples/05-tools.ts) | `05-prompt`, `05`, `05-mcp`, `05-mcp-inspect` | Parse a prompted JSON tool request, use typed native tool calls, load a Markdown guide, and discover tools from an [MCP server](examples/mcp-server.ts). |
| [06 · Planning](examples/06-planning.ts) | `06`, `06-native` | Compare an explicit observe-and-act loop with the SDK’s `stopWhen` loop. |
| [07 · Evaluation](examples/07-evaluation.ts) | `07`, `07-judge` | Compare exact matches, programmatic checks, and model-based scoring. |
| [08 · Collaboration](examples/08-collaboration.ts) | `08` | Give a coordinator a specialist agent as a tool. |
| [09 · Multimodal input](examples/09-multimodal.ts) | `09 ./image.png` | Put image bytes and a text instruction in one user message. |
| [10 · Coding agents](examples/10-coding-agent.ts) | `10` | Give the agent a sample TypeScript function and collect a proposed replacement for review. |

`01`, `04-trim`, `05-mcp-inspect`, and `07` run offline. The other lessons use the configured model. The coding lesson keeps proposals in memory and prints them for manual review.

## How the loop works

1. Start with the user’s message, instructions, and available tools. Each tool describes what it does and declares the input it accepts.
2. Call the model once. If it requests a tool, the SDK validates the arguments and supplies the tool result as a message. The loop appends both the model’s request and the result to the conversation.
3. Send that conversation to the model again. Return its final reply and the trajectory, or surface an error if it reaches the step limit before answering.

In `06`, look for `lookup_exhibit` in the trajectory and compare the observations with the final reply. In `06-native`, `stopWhen` moves the repetition into the SDK. Both examples deal with the same museum request. [AI SDK tool calling](https://ai-sdk.dev/docs/ai-sdk-core/tools-and-tool-calling)

## Development

```sh
npm run check
npm test
```

The tests exercise the agent loop against a local Chat Completions fixture, verify memory trimming, and start the MCP server through the same client used in the lesson.

[MIT License](LICENSE)
