import { describe, expect, it } from "vitest";
import { parseMaze } from "../lib/maze.js";
import { solveWithAStar } from "../solvers/a-star.js";
import { branchingMazeTask } from "./branching-maze.js";

describe("branchingMazeTask", () => {
  it("is solvable and requires a longer route than the simple maze", () => {
    const maze = parseMaze(branchingMazeTask);
    const result = solveWithAStar(maze);

    expect(result.success).toBe(true);
    expect(result.pathCost).toBeGreaterThan(20);
  });
});
