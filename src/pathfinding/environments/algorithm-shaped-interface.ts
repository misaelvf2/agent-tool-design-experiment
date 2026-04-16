import { getNeighbors, isWalkable, manhattanDistance } from "../lib/maze.js";
import type {
  GridPoint,
  MazeMoveToOutcome,
  MazeNeighborQueryResult,
  MazeTask
} from "../types.js";
import { StructuredPrimitiveMazeEnvironment } from "./structured-primitives.js";

function samePoint(a: GridPoint, b: GridPoint): boolean {
  return a.x === b.x && a.y === b.y;
}

export function formatPoint(point: GridPoint): string {
  return `(${point.x}, ${point.y})`;
}

export function formatPointList(points: GridPoint[]): string {
  if (points.length === 0) {
    return "(none)";
  }

  return points.map(formatPoint).join(", ");
}

export class AlgorithmShapedMazeEnvironment extends StructuredPrimitiveMazeEnvironment {
  constructor(task: MazeTask, maxMoveCount?: number) {
    super(task, maxMoveCount);
  }

  getReachableNeighbors(position: GridPoint): MazeNeighborQueryResult {
    if (!isWalkable(this.maze, position)) {
      return {
        position,
        walkable: false,
        neighbors: []
      };
    }

    return {
      position,
      walkable: true,
      neighbors: getNeighbors(this.maze, position)
    };
  }

  estimateDistanceToGoal(position: GridPoint): number | null {
    if (!isWalkable(this.maze, position)) {
      return null;
    }

    return manhattanDistance(position, this.maze.goal);
  }

  moveTo(targetPosition: GridPoint): MazeMoveToOutcome {
    const currentPosition = this.getCurrentPosition();

    if (this.getMoveCount() >= this.maxMoveCount) {
      return {
        targetPosition,
        moved: false,
        goalReached: this.hasReachedGoal(),
        currentPosition
      };
    }

    const reachableNeighbors = this.getReachableNeighbors(currentPosition).neighbors;
    const matchingNeighbor = reachableNeighbors.find((neighbor) => samePoint(neighbor, targetPosition));

    if (!matchingNeighbor) {
      return {
        targetPosition,
        moved: false,
        goalReached: this.hasReachedGoal(),
        currentPosition: this.getCurrentPosition()
      };
    }

    const deltaX = matchingNeighbor.x - currentPosition.x;
    const deltaY = matchingNeighbor.y - currentPosition.y;

    if (deltaX === 1 && deltaY === 0) {
      super.move("east");
    } else if (deltaX === -1 && deltaY === 0) {
      super.move("west");
    } else if (deltaX === 0 && deltaY === 1) {
      super.move("south");
    } else if (deltaX === 0 && deltaY === -1) {
      super.move("north");
    }

    return {
      targetPosition,
      moved: true,
      goalReached: this.hasReachedGoal(),
      currentPosition: this.getCurrentPosition()
    };
  }
}
