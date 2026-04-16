import type { MazeTask } from "../types.js";

export const branchingMazeTask: MazeTask = {
  id: "branching-maze",
  title: "Branching Maze",
  description:
    "A larger maze with multiple branches and dead ends. Local observations alone are less sufficient for choosing the correct route.",
  grid: [
    "#################",
    "#S..#...........#",
    "#.#.#.#####.###.#",
    "#.#...#...#...#.#",
    "#.###.#.#.###.#.#",
    "#...#.#.#.....#.#",
    "###.#.#.#######.#",
    "#...#.#.....#...#",
    "#.###.#####.#...#",
    "#.....#...#.#...#",
    "#.#####.#.#.###.#",
    "#.......#.....#G#",
    "#################"
  ]
};
