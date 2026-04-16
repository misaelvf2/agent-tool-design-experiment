import { getCell, isInBounds } from "../lib/maze.js";
import type { GridPoint, MazeLocalMapView, MazeTask } from "../types.js";
import { StructuredPrimitiveMazeEnvironment } from "./structured-primitives.js";

function renderLocalMapCell(environment: StructuredPlanningAidsMazeEnvironment, point: GridPoint): string {
  const currentPosition = environment.getCurrentPosition();

  if (currentPosition.x === point.x && currentPosition.y === point.y) {
    return "A";
  }

  if (!isInBounds(environment.maze, point)) {
    return "#";
  }

  return getCell(environment.maze, point);
}

export function formatLocalMap(view: MazeLocalMapView): string {
  return [`radius: ${view.radius}`, `topLeft: (${view.topLeft.x}, ${view.topLeft.y})`, ...view.rows].join("\n");
}

export class StructuredPlanningAidsMazeEnvironment extends StructuredPrimitiveMazeEnvironment {
  constructor(task: MazeTask, maxMoveCount?: number) {
    super(task, maxMoveCount);
  }

  getLocalMap(radius: number): MazeLocalMapView {
    const currentPosition = this.getCurrentPosition();
    const topLeft = {
      x: currentPosition.x - radius,
      y: currentPosition.y - radius
    };
    const rows: string[] = [];

    for (let y = topLeft.y; y <= currentPosition.y + radius; y += 1) {
      let row = "";

      for (let x = topLeft.x; x <= currentPosition.x + radius; x += 1) {
        row += renderLocalMapCell(this, { x, y });
      }

      rows.push(row);
    }

    return {
      radius,
      topLeft,
      rows
    };
  }
}
