import { toPointKey } from "../lib/maze.js";
import type { GridPoint, ParsedMaze } from "../types.js";

export function renderMazeWithPathAscii(maze: ParsedMaze, path: GridPoint[]): string {
  const pathKeys = new Set(path.map((point) => toPointKey(point)));

  return maze.grid
    .map((row, y) =>
      row
        .split("")
        .map((cell, x) => {
          const key = toPointKey({ x, y });

          if (cell === "S" || cell === "G" || cell === "#") {
            return cell;
          }

          if (pathKeys.has(key)) {
            return "*";
          }

          return ".";
        })
        .join("")
    )
    .join("\n");
}
