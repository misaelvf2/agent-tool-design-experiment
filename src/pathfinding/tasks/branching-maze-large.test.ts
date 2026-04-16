import { describe, expect, it } from "vitest";
import { parseMaze } from "../lib/maze.js";
import { solveWithAStar } from "../solvers/a-star.js";
import { branchingMazeLargeTask } from "./branching-maze-large.js";

describe("branchingMazeLargeTask", () => {
  it("is solvable and substantially longer than the smaller branching maze", () => {
    const maze = parseMaze(branchingMazeLargeTask);
    const result = solveWithAStar(maze);

    expect(result.success).toBe(true);
    expect(result.pathCost).toBe(520);
    expect(result.nodesExpanded).toBeGreaterThan(2000);
  });
});
