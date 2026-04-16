import process from "node:process";
import { runMazeBaseline } from "../pathfinding/run-baseline.js";
import { getMazeTaskById } from "../pathfinding/tasks/index.js";

function parseTaskId(argv: string[]): string | undefined {
  for (let index = 0; index < argv.length; index += 1) {
    if (argv[index] === "--task" && argv[index + 1]) {
      return argv[index + 1];
    }
  }

  return undefined;
}

async function main(): Promise<void> {
  const taskId = parseTaskId(process.argv.slice(2)) ?? "simple-maze";
  const result = await runMazeBaseline(getMazeTaskById(taskId));

  console.log(
    [
      `${result.taskId}\t${result.solverId}\t${result.success ? "PASS" : "FAIL"}`,
      `pathLength=${result.pathLength ?? "n/a"}`,
      `nodesExpanded=${result.nodesExpanded}`,
      `svg=${result.svgPath}`
    ].join("\t")
  );
  console.log("");
  console.log(result.asciiVisualization);
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.stack ?? error.message : String(error);
  console.error(message);
  process.exitCode = 1;
});
