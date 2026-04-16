import type { MazeTask } from "../types.js";
import { simpleMazeTask } from "./simple-maze.js";

const tasks: MazeTask[] = [simpleMazeTask];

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
