import type { GridPoint, MazeTask, ParsedMaze } from "../types.js";

function pointKey(point: GridPoint): string {
  return `${point.x},${point.y}`;
}

function assertRectangular(grid: string[]): void {
  const expectedWidth = grid[0]?.length ?? 0;

  if (expectedWidth === 0) {
    throw new Error("Maze grid must contain at least one column.");
  }

  for (const row of grid) {
    if (row.length !== expectedWidth) {
      throw new Error("Maze grid must be rectangular.");
    }
  }
}

function findMarker(grid: string[], marker: "S" | "G"): GridPoint {
  for (let y = 0; y < grid.length; y += 1) {
    const x = grid[y]?.indexOf(marker) ?? -1;

    if (x >= 0) {
      return { x, y };
    }
  }

  throw new Error(`Maze grid is missing required marker: ${marker}`);
}

export function parseMaze(task: MazeTask): ParsedMaze {
  assertRectangular(task.grid);

  return {
    width: task.grid[0]!.length,
    height: task.grid.length,
    grid: task.grid,
    start: findMarker(task.grid, "S"),
    goal: findMarker(task.grid, "G")
  };
}

export function isInBounds(maze: ParsedMaze, point: GridPoint): boolean {
  return point.x >= 0 && point.x < maze.width && point.y >= 0 && point.y < maze.height;
}

export function getCell(maze: ParsedMaze, point: GridPoint): string {
  return maze.grid[point.y]![point.x]!;
}

export function isWalkable(maze: ParsedMaze, point: GridPoint): boolean {
  return isInBounds(maze, point) && getCell(maze, point) !== "#";
}

export function getNeighbors(maze: ParsedMaze, point: GridPoint): GridPoint[] {
  const candidates: GridPoint[] = [
    { x: point.x + 1, y: point.y },
    { x: point.x, y: point.y + 1 },
    { x: point.x - 1, y: point.y },
    { x: point.x, y: point.y - 1 }
  ];

  return candidates.filter((candidate) => isWalkable(maze, candidate));
}

export function manhattanDistance(a: GridPoint, b: GridPoint): number {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

export function reconstructPath(
  cameFrom: Map<string, GridPoint>,
  start: GridPoint,
  goal: GridPoint
): GridPoint[] {
  const path: GridPoint[] = [goal];
  let cursor = goal;

  while (pointKey(cursor) !== pointKey(start)) {
    const previous = cameFrom.get(pointKey(cursor));

    if (!previous) {
      throw new Error("Could not reconstruct path back to the start.");
    }

    path.push(previous);
    cursor = previous;
  }

  return path.reverse();
}

export function toPointKey(point: GridPoint): string {
  return pointKey(point);
}
