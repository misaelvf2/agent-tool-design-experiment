import { getTasks } from "../tasks/index.js";

for (const task of getTasks()) {
  console.log(`${task.id}\t${task.title}`);
}

console.log("low-level\tLow-level document tools");
console.log("high-level\tHigh-level semantic tools");
