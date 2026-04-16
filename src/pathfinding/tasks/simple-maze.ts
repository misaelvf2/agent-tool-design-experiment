import type { MazeTask } from "../types.js";

export const simpleMazeTask: MazeTask = {
  id: "simple-maze",
  title: "Simple Maze",
  description: "A small hand-authored 2D maze with a marked start cell and goal cell.",
  grid: [
    "#############",
    "#S..#.......#",
    "#.#.#.#####.#",
    "#.#...#...#.#",
    "#.#####.#.#.#",
    "#.....#.#...#",
    "#####.#.###.#",
    "#.......#..G#",
    "#############"
  ]
};
