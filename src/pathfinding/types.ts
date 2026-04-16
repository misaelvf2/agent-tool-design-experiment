export interface GridPoint {
  x: number;
  y: number;
}

export interface MazeTask {
  id: string;
  title: string;
  description: string;
  grid: string[];
}

export interface ParsedMaze {
  width: number;
  height: number;
  grid: string[];
  start: GridPoint;
  goal: GridPoint;
}

export interface MazePathfindingResult {
  success: boolean;
  path: GridPoint[];
  nodesExpanded: number;
  nodesDiscovered: number;
  pathCost: number | null;
}

export interface MazeBaselineRunResult {
  runId: string;
  timestamp: string;
  taskId: string;
  solverId: "a-star";
  success: boolean;
  durationMs: number;
  pathLength: number | null;
  nodesExpanded: number;
  nodesDiscovered: number;
  maze: string[];
  start: GridPoint;
  goal: GridPoint;
  path: GridPoint[];
  asciiVisualization: string;
  svgPath: string;
}
