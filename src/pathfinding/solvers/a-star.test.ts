import { describe, expect, it } from "vitest";
import { parseMaze } from "../lib/maze.js";
import { solveWithAStar } from "./a-star.js";
import { simpleMazeTask } from "../tasks/simple-maze.js";

describe("solveWithAStar", () => {
  it("finds a shortest path through the simple maze", () => {
    const maze = parseMaze(simpleMazeTask);
    const result = solveWithAStar(maze);

    expect(result.success).toBe(true);
    expect(result.pathCost).toBe(20);
    expect(result.path[0]).toEqual(maze.start);
    expect(result.path.at(-1)).toEqual(maze.goal);
  });
});
