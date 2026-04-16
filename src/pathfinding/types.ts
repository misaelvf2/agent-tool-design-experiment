export interface GridPoint {
  x: number;
  y: number;
}

export type Direction = "north" | "east" | "south" | "west";

export type AdjacentCellKind = "wall" | "open" | "goal";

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

export interface MazeObservation {
  north: AdjacentCellKind;
  east: AdjacentCellKind;
  south: AdjacentCellKind;
  west: AdjacentCellKind;
}

export interface MazeMoveOutcome {
  attemptedDirection: Direction;
  moved: boolean;
  goalReached: boolean;
  observation: MazeObservation;
}

export interface MazeLocalMapView {
  radius: number;
  topLeft: GridPoint;
  rows: string[];
}

export interface MazeNeighborQueryResult {
  position: GridPoint;
  walkable: boolean;
  neighbors: GridPoint[];
}

export interface MazeMoveToOutcome {
  targetPosition: GridPoint;
  moved: boolean;
  goalReached: boolean;
  currentPosition: GridPoint;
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

export interface MazeAgentRunResult {
  runId: string;
  timestamp: string;
  provider: string;
  model: string;
  taskId: string;
  conditionId:
    | "structured-primitives"
    | "structured-planning-aids"
    | "algorithm-shaped-interface"
    | "open-ended-expressive-access";
  success: boolean;
  actualAnswer: string;
  errorMessage?: string;
  pathValidationError?: string;
  timedOut: boolean;
  durationMs: number;
  timeoutMs: number;
  goalReached: boolean;
  moveCount: number;
  maxMoveCount: number;
  maze: string[];
  trajectory: GridPoint[];
  asciiVisualization: string;
  svgPath: string;
  workspacePath?: string;
}
