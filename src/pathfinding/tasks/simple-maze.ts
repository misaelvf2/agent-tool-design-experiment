import type { MazeTask } from "../types.js";

export const simpleMazeTask: MazeTask = {
  id: "simple-maze",
  title: "Simple Maze",
  description: "A small hand-authored maze with one clear shortest path from start to goal.",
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
