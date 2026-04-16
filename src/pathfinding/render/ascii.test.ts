import { describe, expect, it } from "vitest";
import { parseMaze } from "../lib/maze.js";
import { renderMazeWithPathAscii } from "./ascii.js";
import { solveWithAStar } from "../solvers/a-star.js";
import { simpleMazeTask } from "../tasks/simple-maze.js";

describe("renderMazeWithPathAscii", () => {
  it("overlays the solved path while preserving walls, start, and goal", () => {
    const maze = parseMaze(simpleMazeTask);
    const solution = solveWithAStar(maze);
    const ascii = renderMazeWithPathAscii(maze, solution.path);

    expect(ascii).toContain("S");
    expect(ascii).toContain("G");
    expect(ascii).toContain("*");
    expect(ascii).toContain("#");
  });
});
