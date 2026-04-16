import { getMazeTasks } from "../pathfinding/tasks/index.js";

for (const task of getMazeTasks()) {
  console.log(`${task.id}\t${task.title}`);
}
