import path from "node:path";
import { Agent, type AgentMessage } from "@mariozechner/pi-agent-core";
import type { AssistantMessage, Usage } from "@mariozechner/pi-ai";
import { getApiKeyForProvider } from "../../lib/env.js";
import { writeJsonFile, writeTextFile } from "../../lib/fs.js";
import { resolveModel } from "../../lib/model.js";
import type { ToolCallRecord, UsageTotals } from "../../types.js";
import {
  OpenEndedExpressiveMazeWorkspace
} from "../environments/open-ended-expressive-access.js";
import {
  extractPathAnswerFileReference,
  parsePathAnswer,
  PATH_FILE_PREFIX,
  validateMazePath
} from "../lib/path-answer.js";
import { renderMazeWithPathAscii } from "../render/ascii.js";
import { renderMazeWithPathSvg } from "../render/svg.js";
import { buildOpenEndedExpressiveMazeTools } from "../tools/open-ended-expressive-access.js";
import type { GridPoint, MazeAgentRunResult, MazeTask } from "../types.js";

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

function countWalkableCells(grid: string[]): number {
  return grid.reduce((total, row) => total + row.split("").filter((cell) => cell !== "#").length, 0);
}

async function resolvePathAnswerText(
  workspace: OpenEndedExpressiveMazeWorkspace,
  answerText: string
): Promise<string> {
  const pathFile = extractPathAnswerFileReference(answerText);

  if (!pathFile) {
    return answerText;
  }

  const result = await workspace.readFullFile(pathFile);
  return result.content;
}

export async function runOpenEndedExpressiveMazeTask(input: {
  provider: string;
  modelId: string;
  task: MazeTask;
  timeoutMs?: number;
}): Promise<MazeAgentRunResult> {
  const startedAt = Date.now();
  const timestamp = new Date(startedAt).toISOString();
  const runId = `${input.task.id}-open-ended-expressive-access-${startedAt}`;
  const timeoutMs = input.timeoutMs ?? 10_000;
  const workspacePath = path.join("results/pathfinding/workspaces", runId);
  const workspace = new OpenEndedExpressiveMazeWorkspace(workspacePath, input.task);
  await workspace.initialize(input.task);

  const tools = buildOpenEndedExpressiveMazeTools(workspace);
  const toolCalls: ToolCallRecord[] = [];
  let usage = emptyUsageTotals();
  let timedOut = false;

  const agent = new Agent({
    initialState: {
      systemPrompt: [
        "You are solving a maze pathfinding task using an open-ended workspace.",
        "You can inspect files, write code or scripts, and run bash commands inside the workspace.",
        "The workspace already contains README.txt, maze.txt, and maze.json.",
        `Use the tools however you want, but your final answer must be exactly FAILED, a JSON object of the form {"path":[{"x":1,"y":1}, ...]}, or ${PATH_FILE_PREFIX}<relative path> where that file contains the JSON object.`,
        `For long solutions, prefer writing a file such as path.json and replying with ${PATH_FILE_PREFIX}path.json.`,
        "The path must include both the start and goal cells."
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
        "Find a valid route from the start cell to the goal cell.",
        `You have ${timeoutMs} milliseconds of wall-clock time to finish.`,
        "Inspect the workspace, solve the maze, and return the final path JSON now."
      ].join(" ")
    );
  } finally {
    clearTimeout(timeoutId);
  }

  const finishedAt = Date.now();
  const messages = [...agent.state.messages];
  const actualAnswer = extractAssistantText(getLastAssistantMessage(messages));

  let pathValidationError: string | undefined;
  let trajectory: GridPoint[] = [];
  let goalReached = false;

  if (actualAnswer && actualAnswer !== "FAILED") {
    try {
      const pathAnswerText = await resolvePathAnswerText(workspace, actualAnswer);
      const parsed = parsePathAnswer(pathAnswerText);

      if (parsed) {
        trajectory = parsed.path;
        const validation = validateMazePath(workspace.maze, parsed.path);

        if (validation.valid) {
          goalReached = true;
        } else {
          pathValidationError = validation.error;
        }
      }
    } catch (error) {
      pathValidationError = error instanceof Error ? error.message : String(error);
    }
  }

  const asciiVisualization = renderMazeWithPathAscii(workspace.maze, trajectory);
  const svgPath = path.join("results/pathfinding/agent-visualizations", `${runId}.svg`);
  const svg = renderMazeWithPathSvg(
    workspace.maze,
    trajectory,
    `${input.task.title} open-ended expressive access path`
  );
  const maxMoveCount = countWalkableCells(input.task.grid) * 4;
  const result: MazeAgentRunResult = {
    runId,
    timestamp,
    provider: input.provider,
    model: input.modelId,
    taskId: input.task.id,
    conditionId: "open-ended-expressive-access",
    success:
      goalReached &&
      !pathValidationError &&
      actualAnswer !== "FAILED" &&
      !agent.state.errorMessage &&
      !timedOut,
    actualAnswer,
    errorMessage:
      timedOut && !agent.state.errorMessage ? `Timed out after ${timeoutMs}ms.` : agent.state.errorMessage,
    pathValidationError,
    timedOut,
    durationMs: finishedAt - startedAt,
    timeoutMs,
    goalReached,
    moveCount: trajectory.length > 0 ? trajectory.length - 1 : 0,
    maxMoveCount,
    maze: input.task.grid,
    trajectory,
    asciiVisualization,
    svgPath,
    workspacePath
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
