import { getCell, parseMaze, toPointKey } from "../lib/maze.js";
import type {
  AdjacentCellKind,
  Direction,
  GridPoint,
  MazeMoveOutcome,
  MazeObservation,
  MazeTask,
  ParsedMaze
} from "../types.js";

const DIRECTION_ORDER: Direction[] = ["north", "east", "south", "west"];

const DIRECTION_DELTAS: Record<Direction, GridPoint> = {
  north: { x: 0, y: -1 },
  east: { x: 1, y: 0 },
  south: { x: 0, y: 1 },
  west: { x: -1, y: 0 }
};

function addPoints(a: GridPoint, b: GridPoint): GridPoint {
  return {
    x: a.x + b.x,
    y: a.y + b.y
  };
}

function toCellKind(maze: ParsedMaze, point: GridPoint): AdjacentCellKind {
  const cell = maze.grid[point.y]?.[point.x];

  if (!cell || cell === "#") {
    return "wall";
  }

  if (cell === "G") {
    return "goal";
  }

  return "open";
}

function countWalkableCells(maze: ParsedMaze): number {
  return maze.grid.reduce((total, row) => {
    return total + row.split("").filter((cell) => cell !== "#").length;
  }, 0);
}

export function formatObservation(observation: MazeObservation): string {
  return DIRECTION_ORDER.map((direction) => `${direction}: ${observation[direction]}`).join("\n");
}

export class StructuredPrimitiveMazeEnvironment {
  readonly maze: ParsedMaze;
  readonly maxMoveCount: number;

  private currentPosition: GridPoint;
  private readonly trajectory: GridPoint[];
  private moveCountValue = 0;

  constructor(task: MazeTask, maxMoveCount?: number) {
    this.maze = parseMaze(task);
    this.currentPosition = this.maze.start;
    this.trajectory = [this.maze.start];
    this.maxMoveCount = maxMoveCount ?? countWalkableCells(this.maze) * 4;
  }

  lookAround(): MazeObservation {
    return {
      north: toCellKind(this.maze, addPoints(this.currentPosition, DIRECTION_DELTAS.north)),
      east: toCellKind(this.maze, addPoints(this.currentPosition, DIRECTION_DELTAS.east)),
      south: toCellKind(this.maze, addPoints(this.currentPosition, DIRECTION_DELTAS.south)),
      west: toCellKind(this.maze, addPoints(this.currentPosition, DIRECTION_DELTAS.west))
    };
  }

  move(direction: Direction): MazeMoveOutcome {
    const nextPosition = addPoints(this.currentPosition, DIRECTION_DELTAS[direction]);
    const nextCellKind = toCellKind(this.maze, nextPosition);

    if (this.moveCountValue >= this.maxMoveCount) {
      return {
        attemptedDirection: direction,
        moved: false,
        goalReached: this.hasReachedGoal(),
        observation: this.lookAround()
      };
    }

    this.moveCountValue += 1;

    if (nextCellKind !== "wall") {
      this.currentPosition = nextPosition;
      this.trajectory.push(nextPosition);
    }

    return {
      attemptedDirection: direction,
      moved: nextCellKind !== "wall",
      goalReached: this.hasReachedGoal(),
      observation: this.lookAround()
    };
  }

  hasReachedGoal(): boolean {
    return toPointKey(this.currentPosition) === toPointKey(this.maze.goal);
  }

  getMoveCount(): number {
    return this.moveCountValue;
  }

  getCurrentPosition(): GridPoint {
    return this.currentPosition;
  }

  getTrajectory(): GridPoint[] {
    return [...this.trajectory];
  }

  getCurrentCell(): string {
    return getCell(this.maze, this.currentPosition);
  }
}
