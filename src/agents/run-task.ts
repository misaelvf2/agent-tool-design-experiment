import { Agent, type AgentMessage } from "@mariozechner/pi-agent-core";
import type { AssistantMessage, Usage } from "@mariozechner/pi-ai";
import { buildToolset } from "../tools/knowledge-base.js";
import { isExactMatch } from "../eval/score.js";
import { getApiKeyForProvider } from "../lib/env.js";
import { resolveModel } from "../lib/model.js";
import type { ExperimentRunResult, RunTaskInput, ToolCallRecord, UsageTotals } from "../types.js";

function sumUsage(total: UsageTotals, usage: Usage): UsageTotals {
  return {
    input: total.input + usage.input,
    output: total.output + usage.output,
    cacheRead: total.cacheRead + usage.cacheRead,
    cacheWrite: total.cacheWrite + usage.cacheWrite,
    totalTokens: total.totalTokens + usage.totalTokens,
    costTotal: total.costTotal + usage.cost.total
  };
}

function emptyUsageTotals(): UsageTotals {
  return {
    input: 0,
    output: 0,
    cacheRead: 0,
    cacheWrite: 0,
    totalTokens: 0,
    costTotal: 0
  };
}

function extractAssistantText(message: AssistantMessage | undefined): string {
  if (!message) {
    return "";
  }

  return message.content
    .filter((item) => item.type === "text")
    .map((item) => item.text)
    .join("")
    .trim();
}

function getLastAssistantMessage(messages: AgentMessage[]): AssistantMessage | undefined {
  for (let index = messages.length - 1; index >= 0; index -= 1) {
    const message = messages[index];

    if (message.role === "assistant") {
      return message;
    }
  }

  return undefined;
}

export async function runTask(input: RunTaskInput): Promise<ExperimentRunResult> {
  const startedAt = Date.now();
  const timestamp = new Date(startedAt).toISOString();
  const runId = `${input.task.id}-${input.toolsetId}-${startedAt}`;
  const toolset = buildToolset(input.toolsetId, input.task.documents);
  const toolCalls: ToolCallRecord[] = [];
  let usage = emptyUsageTotals();

  const agent = new Agent({
    initialState: {
      systemPrompt: [
        "You are participating in an evaluation harness.",
        "Use tools when they help.",
        "Answer with only the requested final answer and no extra words."
      ].join(" "),
      model: resolveModel(input.provider, input.modelId),
      thinkingLevel: "minimal",
      tools: toolset.tools
    },
    getApiKey: (provider) => getApiKeyForProvider(provider)
  });

  agent.subscribe((event) => {
    if (event.type === "tool_execution_start") {
      toolCalls.push({
        toolName: event.toolName,
        args: event.args
      });
    }

    if (event.type === "message_end" && event.message.role === "assistant") {
      usage = sumUsage(usage, event.message.usage);
    }
  });

  await agent.prompt(input.task.prompt);

  const finishedAt = Date.now();
  const messages = [...agent.state.messages];
  const actualAnswer = extractAssistantText(getLastAssistantMessage(messages));
  const errorMessage = agent.state.errorMessage;

  return {
    runId,
    timestamp,
    provider: input.provider,
    model: input.modelId,
    taskId: input.task.id,
    toolsetId: input.toolsetId,
    prompt: input.task.prompt,
    expectedAnswer: input.task.expectedAnswer,
    actualAnswer,
    success: !errorMessage && isExactMatch(input.task.expectedAnswer, actualAnswer),
    errorMessage,
    durationMs: finishedAt - startedAt,
    toolCalls,
    usage,
    messages
  };
}
