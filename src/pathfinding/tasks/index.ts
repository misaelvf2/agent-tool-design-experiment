import type { MazeTask } from "../types.js";
import { branchingMazeLargeTask } from "./branching-maze-large.js";
import { branchingMazeTask } from "./branching-maze.js";
import { heuristicMazeTask } from "./heuristic-maze.js";
import { simpleMazeTask } from "./simple-maze.js";

const tasks: MazeTask[] = [simpleMazeTask, branchingMazeTask, branchingMazeLargeTask, heuristicMazeTask];

export function getMazeTasks(): MazeTask[] {
  return tasks;
}

export function getMazeTaskById(id: string): MazeTask {
  const task = tasks.find((candidate) => candidate.id === id);

  if (!task) {
    throw new Error(`Unknown maze task: ${id}`);
  }

  return task;
}
