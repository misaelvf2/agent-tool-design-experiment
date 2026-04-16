import type { MazeTask } from "../types.js";

export const branchingMazeTask: MazeTask = {
  id: "branching-maze",
  title: "Branching Maze",
  description: "A hand-authored 2D maze with multiple branches, dead ends, a start cell, and a goal cell.",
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
