import { atlasManagerTask } from "./atlas-manager.js";
import type { ExperimentTask } from "../types.js";

const tasks: ExperimentTask[] = [atlasManagerTask];

export function getTasks(): ExperimentTask[] {
  return tasks;
}

export function getTaskById(id: string): ExperimentTask {
  const task = tasks.find((candidate) => candidate.id === id);

  if (!task) {
    throw new Error(`Unknown task: ${id}`);
  }

  return task;
}
