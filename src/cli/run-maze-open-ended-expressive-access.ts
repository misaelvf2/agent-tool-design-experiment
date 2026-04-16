import process from "node:process";
import { runOpenEndedExpressiveMazeTask } from "../pathfinding/agents/run-open-ended-expressive-access.js";
import { getMazeTaskById } from "../pathfinding/tasks/index.js";
import { ensureProviderEnv, getModelId, getProvider } from "../lib/env.js";

function parseTaskId(argv: string[]): string | undefined {
  for (let index = 0; index < argv.length; index += 1) {
    if (argv[index] === "--task" && argv[index + 1]) {
      return argv[index + 1];
    }
  }

  return undefined;
}

function parseTimeoutMs(argv: string[]): number | undefined {
  for (let index = 0; index < argv.length; index += 1) {
    if (argv[index] === "--timeout-ms" && argv[index + 1]) {
      const value = Number(argv[index + 1]);

      if (!Number.isFinite(value) || value <= 0) {
        throw new Error(`Invalid --timeout-ms value: ${argv[index + 1]}`);
      }

      return Math.floor(value);
    }
  }

  return undefined;
}

async function main(): Promise<void> {
  const provider = getProvider();
  const modelId = getModelId(provider);
  const taskId = parseTaskId(process.argv.slice(2)) ?? "simple-maze";
  const timeoutMs = parseTimeoutMs(process.argv.slice(2));

  ensureProviderEnv(provider);

  const result = await runOpenEndedExpressiveMazeTask({
    provider,
    modelId,
    task: getMazeTaskById(taskId),
    timeoutMs
  });

  console.log(
    [
      `${result.taskId}\t${result.conditionId}\t${result.success ? "PASS" : "FAIL"}`,
      `timedOut=${result.timedOut ? "yes" : "no"}`,
      `goalReached=${result.goalReached ? "yes" : "no"}`,
      `moves=${result.moveCount}/${result.maxMoveCount}`,
      `answer=${result.actualAnswer || "(empty)"}`,
      `svg=${result.svgPath}`
    ].join("\t")
  );

  if (result.pathValidationError) {
    console.log(`pathValidationError=${result.pathValidationError}`);
  }

  console.log("");
  console.log(result.asciiVisualization);
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.stack ?? error.message : String(error);
  console.error(message);
  process.exitCode = 1;
});
