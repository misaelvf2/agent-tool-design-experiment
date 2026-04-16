import {
  getNeighbors,
  manhattanDistance,
  reconstructPath,
  toPointKey
} from "../lib/maze.js";
import type { GridPoint, MazePathfindingResult, ParsedMaze } from "../types.js";

interface FrontierNode {
  point: GridPoint;
  fScore: number;
  gScore: number;
  hScore: number;
}

function compareFrontier(a: FrontierNode, b: FrontierNode): number {
  if (a.fScore !== b.fScore) {
    return a.fScore - b.fScore;
  }

  if (a.hScore !== b.hScore) {
    return a.hScore - b.hScore;
  }

  if (a.point.y !== b.point.y) {
    return a.point.y - b.point.y;
  }

  return a.point.x - b.point.x;
}

export function solveWithAStar(maze: ParsedMaze): MazePathfindingResult {
  const startKey = toPointKey(maze.start);
  const goalKey = toPointKey(maze.goal);
  const openSet = new Map<string, FrontierNode>();
  const cameFrom = new Map<string, GridPoint>();
  const gScores = new Map<string, number>([[startKey, 0]]);
  const closedSet = new Set<string>();
  let nodesExpanded = 0;
  let nodesDiscovered = 1;

  openSet.set(startKey, {
    point: maze.start,
    gScore: 0,
    hScore: manhattanDistance(maze.start, maze.goal),
    fScore: manhattanDistance(maze.start, maze.goal)
  });

  while (openSet.size > 0) {
    const current = [...openSet.values()].sort(compareFrontier)[0]!;
    const currentKey = toPointKey(current.point);

    if (currentKey === goalKey) {
      const path = reconstructPath(cameFrom, maze.start, maze.goal);

      return {
        success: true,
        path,
        nodesExpanded,
        nodesDiscovered,
        pathCost: path.length - 1
      };
    }

    openSet.delete(currentKey);
    closedSet.add(currentKey);
    nodesExpanded += 1;

    for (const neighbor of getNeighbors(maze, current.point)) {
      const neighborKey = toPointKey(neighbor);

      if (closedSet.has(neighborKey)) {
        continue;
      }

      const tentativeGScore = current.gScore + 1;
      const bestKnownGScore = gScores.get(neighborKey) ?? Number.POSITIVE_INFINITY;

      if (tentativeGScore >= bestKnownGScore) {
        continue;
      }

      cameFrom.set(neighborKey, current.point);
      gScores.set(neighborKey, tentativeGScore);

      const hScore = manhattanDistance(neighbor, maze.goal);
      const existing = openSet.get(neighborKey);

      if (!existing) {
        nodesDiscovered += 1;
      }

      openSet.set(neighborKey, {
        point: neighbor,
        gScore: tentativeGScore,
        hScore,
        fScore: tentativeGScore + hScore
      });
    }
  }

  return {
    success: false,
    path: [],
    nodesExpanded,
    nodesDiscovered,
    pathCost: null
  };
}
