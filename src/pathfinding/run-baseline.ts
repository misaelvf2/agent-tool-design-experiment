import path from "node:path";
import { parseMaze } from "./lib/maze.js";
import { renderMazeWithPathAscii } from "./render/ascii.js";
import { renderMazeWithPathSvg } from "./render/svg.js";
import { solveWithAStar } from "./solvers/a-star.js";
import type { MazeBaselineRunResult, MazeTask } from "./types.js";
import { writeJsonFile, writeTextFile } from "../lib/fs.js";

export async function runMazeBaseline(task: MazeTask): Promise<MazeBaselineRunResult> {
  const startedAt = Date.now();
  const timestamp = new Date(startedAt).toISOString();
  const maze = parseMaze(task);
  const solution = solveWithAStar(maze);
  const finishedAt = Date.now();
  const runId = `${task.id}-a-star-${startedAt}`;
  const asciiVisualization = renderMazeWithPathAscii(maze, solution.path);
  const svg = renderMazeWithPathSvg(maze, solution.path, `${task.title} solved by A*`);
  const svgPath = path.join("results/pathfinding/visualizations", `${runId}.svg`);
  const result: MazeBaselineRunResult = {
    runId,
    timestamp,
    taskId: task.id,
    solverId: "a-star",
    success: solution.success,
    durationMs: finishedAt - startedAt,
    pathLength: solution.pathCost,
    nodesExpanded: solution.nodesExpanded,
    nodesDiscovered: solution.nodesDiscovered,
    maze: task.grid,
    start: maze.start,
    goal: maze.goal,
    path: solution.path,
    asciiVisualization,
    svgPath
  };

  await writeJsonFile(path.join("results/pathfinding/runs", `${runId}.json`), result);
  await writeTextFile(svgPath, svg);

  return result;
}
