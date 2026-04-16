import path from "node:path";
import { Agent, type AgentMessage } from "@mariozechner/pi-agent-core";
import type { AssistantMessage, Usage } from "@mariozechner/pi-ai";
import { getApiKeyForProvider } from "../../lib/env.js";
import { writeJsonFile, writeTextFile } from "../../lib/fs.js";
import { resolveModel } from "../../lib/model.js";
import type { ToolCallRecord, UsageTotals } from "../../types.js";
import { renderMazeWithPathAscii } from "../render/ascii.js";
import { renderMazeWithPathSvg } from "../render/svg.js";
import { buildStructuredPlanningAidsMazeTools } from "../tools/structured-planning-aids.js";
import type { MazeAgentRunResult, MazeTask } from "../types.js";
import { StructuredPlanningAidsMazeEnvironment } from "../environments/structured-planning-aids.js";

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

export async function runStructuredPlanningAidsMazeTask(input: {
  provider: string;
  modelId: string;
  task: MazeTask;
  timeoutMs?: number;
}): Promise<MazeAgentRunResult> {
  const startedAt = Date.now();
  const timestamp = new Date(startedAt).toISOString();
  const runId = `${input.task.id}-structured-planning-aids-${startedAt}`;
  const timeoutMs = input.timeoutMs ?? 10_000;
  const environment = new StructuredPlanningAidsMazeEnvironment(input.task);
  const tools = buildStructuredPlanningAidsMazeTools(environment);
  const toolCalls: ToolCallRecord[] = [];
  let usage = emptyUsageTotals();
  let timedOut = false;

  const agent = new Agent({
    initialState: {
      systemPrompt: [
        "You are navigating a partially observed maze.",
        "You can inspect adjacent cells with look_around() and move one step at a time with move(direction).",
        "You can also query your absolute coordinates with get_current_position() and request local map patches with get_local_map(radius).",
        "Reach the goal cell.",
        "When and only when you have reached the goal, reply with exactly GOAL_REACHED.",
        "If you cannot reach the goal, reply with exactly FAILED."
      ].join(" "),
      model: resolveModel(input.provider, input.modelId),
      thinkingLevel: "minimal",
      tools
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

  const timeoutId = setTimeout(() => {
    timedOut = true;
    agent.abort();
  }, timeoutMs);

  try {
    await agent.prompt(
      [
        `Maze task: ${input.task.title}.`,
        input.task.description,
        `You may use at most ${environment.maxMoveCount} move attempts.`,
        `You have ${timeoutMs} milliseconds of wall-clock time to finish.`,
        "Start navigating now."
      ].join(" ")
    );
  } finally {
    clearTimeout(timeoutId);
  }

  const finishedAt = Date.now();
  const messages = [...agent.state.messages];
  const actualAnswer = extractAssistantText(getLastAssistantMessage(messages));
  const trajectory = environment.getTrajectory();
  const asciiVisualization = renderMazeWithPathAscii(environment.maze, trajectory);
  const svgPath = path.join("results/pathfinding/agent-visualizations", `${runId}.svg`);
  const svg = renderMazeWithPathSvg(
    environment.maze,
    trajectory,
    `${input.task.title} structured planning aids traversal`
  );
  const goalReached = environment.hasReachedGoal();
  const result: MazeAgentRunResult = {
    runId,
    timestamp,
    provider: input.provider,
    model: input.modelId,
    taskId: input.task.id,
    conditionId: "structured-planning-aids",
    success: goalReached && actualAnswer === "GOAL_REACHED" && !agent.state.errorMessage && !timedOut,
    actualAnswer,
    errorMessage:
      timedOut && !agent.state.errorMessage ? `Timed out after ${timeoutMs}ms.` : agent.state.errorMessage,
    timedOut,
    durationMs: finishedAt - startedAt,
    timeoutMs,
    goalReached,
    moveCount: environment.getMoveCount(),
    maxMoveCount: environment.maxMoveCount,
    maze: input.task.grid,
    trajectory,
    asciiVisualization,
    svgPath
  };

  await writeJsonFile(path.join("results/pathfinding/agent-runs", `${runId}.json`), {
    ...result,
    toolCalls,
    usage,
    messages
  });
  await writeTextFile(svgPath, svg);

  return result;
}
