import { describe, expect, it } from "vitest";
import { getNeighbors, parseMaze, toPointKey } from "../lib/maze.js";
import { solveWithAStar } from "../solvers/a-star.js";
import { heuristicMazeTask } from "./heuristic-maze.js";

function solveWithBreadthFirstSearch(maze: ReturnType<typeof parseMaze>): {
  success: boolean;
  pathCost: number | null;
  nodesExpanded: number;
} {
  const queue = [maze.start];
  const distances = new Map<string, number>([[toPointKey(maze.start), 0]]);
  let nodesExpanded = 0;

  while (queue.length > 0) {
    const current = queue.shift()!;
    nodesExpanded += 1;

    if (toPointKey(current) === toPointKey(maze.goal)) {
      return {
        success: true,
        pathCost: distances.get(toPointKey(current)) ?? null,
        nodesExpanded
      };
    }

    for (const neighbor of getNeighbors(maze, current)) {
      const neighborKey = toPointKey(neighbor);

      if (!distances.has(neighborKey)) {
        distances.set(neighborKey, (distances.get(toPointKey(current)) ?? 0) + 1);
        queue.push(neighbor);
      }
    }
  }

  return {
    success: false,
    pathCost: null,
    nodesExpanded
  };
}

describe("heuristicMazeTask", () => {
  it("is solvable and rewards heuristic search over uninformed BFS", () => {
    const maze = parseMaze(heuristicMazeTask);
    const aStarResult = solveWithAStar(maze);
    const bfsResult = solveWithBreadthFirstSearch(maze);

    expect(aStarResult.success).toBe(true);
    expect(bfsResult.success).toBe(true);
    expect(aStarResult.pathCost).toBe(64);
    expect(bfsResult.pathCost).toBe(64);
    expect(bfsResult.nodesExpanded).toBeGreaterThan(aStarResult.nodesExpanded * 2);
  });
});
