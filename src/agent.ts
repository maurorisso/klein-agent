import { generateText } from 'ai';
import type { LanguageModel, ModelMessage, ToolSet } from 'ai';

export class StepLimitError extends Error {
  constructor(public readonly maxSteps: number) {
    super(`The agent used all ${maxSteps} steps before producing a final answer.`);
    this.name = 'StepLimitError';
  }
}

// The SDK handles one model call and validates and runs any tools it requests.
// This loop shows how the tool results get back to the model on the next step.
// https://ai-sdk.dev/docs/ai-sdk-core/tools-and-tool-calling
export async function runAgent({
  model,
  messages,
  tools,
  instructions,
  maxSteps = 5,
}: {
  model: LanguageModel;
  messages: readonly ModelMessage[];
  tools?: ToolSet;
  instructions?: string;
  maxSteps?: number;
}) {
  if (!Number.isSafeInteger(maxSteps) || maxSteps < 1) {
    throw new RangeError('maxSteps must be a positive integer.');
  }

  const history = [...messages];
  const trajectory = [];
  for (let index = 0; index < maxSteps; index++) {
    const result = await generateText({ model, instructions, messages: history, tools });
    history.push(...result.response.messages);
    trajectory.push({
      finishReason: result.finishReason,
      toolCalls: result.toolCalls.map(call => ({ name: call.toolName, input: call.input })),
      toolResults: result.toolResults.map(result => ({ name: result.toolName, output: result.output })),
    });

    if (result.finishReason === 'stop' && result.toolCalls.length === 0 && result.text.trim()) {
      return { text: result.text, messages: history, trajectory };
    }
    if (!result.response.messages.some(message => message.role === 'tool')) {
      throw new Error(`The model ended the run without an answer or a tool result (${result.finishReason}).`);
    }
  }

  throw new StepLimitError(maxSteps);
}
