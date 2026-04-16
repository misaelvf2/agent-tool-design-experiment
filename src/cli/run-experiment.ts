import path from "node:path";
import process from "node:process";
import { readFile } from "node:fs/promises";
import { runTask } from "../agents/run-task.js";
import { ensureProviderEnv, getModelId, getProvider } from "../lib/env.js";
import { writeJsonFile } from "../lib/fs.js";
import { getTaskById } from "../tasks/index.js";
import type { ExperimentBatchConfig, ToolsetId } from "../types.js";

interface CliArgs {
  taskId?: string;
  toolsetId?: ToolsetId;
  provider?: string;
  modelId?: string;
  configPath?: string;
}

function parseArgs(argv: string[]): CliArgs {
  const args: CliArgs = {};

  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];
    const next = argv[index + 1];

    if (token === "--task" && next) {
      args.taskId = next;
      index += 1;
      continue;
    }

    if (token === "--toolset" && next) {
      args.toolsetId = next as ToolsetId;
      index += 1;
      continue;
    }

    if (token === "--provider" && next) {
      args.provider = next;
      index += 1;
      continue;
    }

    if (token === "--model" && next) {
      args.modelId = next;
      index += 1;
      continue;
    }

    if (token === "--config" && next) {
      args.configPath = next;
      index += 1;
    }
  }

  return args;
}

async function loadBatchConfig(configPath: string): Promise<ExperimentBatchConfig> {
  const file = await readFile(configPath, "utf8");
  return JSON.parse(file) as ExperimentBatchConfig;
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));

  if (args.configPath) {
    const batchConfig = await loadBatchConfig(args.configPath);
    ensureProviderEnv(batchConfig.provider);

    for (const taskId of batchConfig.taskIds) {
      for (const toolsetId of batchConfig.toolsetIds) {
        const task = getTaskById(taskId);
        const result = await runTask({
          provider: batchConfig.provider,
          modelId: batchConfig.model,
          task,
          toolsetId
        });
        const outputDir = batchConfig.outputDir ?? "results/runs";
        const filePath = path.join(outputDir, `${result.runId}.json`);

        await writeJsonFile(filePath, result);
        console.log(
          `${result.taskId}\t${result.toolsetId}\t${result.success ? "PASS" : "FAIL"}\t${result.actualAnswer}`
        );
      }
    }

    return;
  }

  const provider = args.provider ?? getProvider();
  const modelId = args.modelId ?? getModelId(provider);
  const taskId = args.taskId ?? "atlas-manager";
  const toolsetId = args.toolsetId ?? "low-level";

  ensureProviderEnv(provider);

  const result = await runTask({
    provider,
    modelId,
    task: getTaskById(taskId),
    toolsetId
  });
  const filePath = path.join("results/runs", `${result.runId}.json`);

  await writeJsonFile(filePath, result);
  console.log(JSON.stringify(result, null, 2));
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.stack ?? error.message : String(error);
  console.error(message);
  process.exitCode = 1;
});
