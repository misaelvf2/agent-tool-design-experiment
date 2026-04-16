import { isWalkable, manhattanDistance } from "./maze.js";
import type { GridPoint, ParsedMaze } from "../types.js";

interface ParsedPathPayload {
  path: GridPoint[];
}

export const PATH_FILE_PREFIX = "PATH_FILE:";

export interface MazePathValidationResult {
  valid: boolean;
  path: GridPoint[];
  error?: string;
}

function isGridPoint(value: unknown): value is GridPoint {
  if (!value || typeof value !== "object") {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return Number.isInteger(candidate.x) && Number.isInteger(candidate.y);
}

function normalizeJsonText(text: string): string {
  const trimmed = text.trim();

  if (trimmed.startsWith("```") && trimmed.endsWith("```")) {
    const lines = trimmed.split("\n");
    return lines.slice(1, -1).join("\n").trim();
  }

  return trimmed;
}

export function extractPathAnswerFileReference(text: string): string | null {
  const normalized = normalizeJsonText(text);

  if (!normalized.startsWith(PATH_FILE_PREFIX)) {
    return null;
  }

  const relativePath = normalized.slice(PATH_FILE_PREFIX.length).trim();
  return relativePath ? relativePath : null;
}

export function parsePathAnswer(text: string): ParsedPathPayload | null {
  const normalized = normalizeJsonText(text);

  if (!normalized || normalized === "FAILED") {
    return null;
  }

  const parsed = JSON.parse(normalized) as unknown;
  const pathValue =
    Array.isArray(parsed) ? parsed : parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>).path : null;

  if (!Array.isArray(pathValue) || !pathValue.every(isGridPoint)) {
    throw new Error("Expected a JSON array of {x, y} points or an object with a path array.");
  }

  return {
    path: pathValue
  };
}

export function validateMazePath(maze: ParsedMaze, path: GridPoint[]): MazePathValidationResult {
  if (path.length === 0) {
    return {
      valid: false,
      path,
      error: "Path is empty."
    };
  }

  const start = path[0]!;
  const goal = path[path.length - 1]!;

  if (start.x !== maze.start.x || start.y !== maze.start.y) {
    return {
      valid: false,
      path,
      error: "Path does not start at the maze start."
    };
  }

  if (goal.x !== maze.goal.x || goal.y !== maze.goal.y) {
    return {
      valid: false,
      path,
      error: "Path does not end at the maze goal."
    };
  }

  for (let index = 0; index < path.length; index += 1) {
    const point = path[index]!;

    if (!isWalkable(maze, point)) {
      return {
        valid: false,
        path,
        error: `Path visits a non-walkable cell at index ${index}.`
      };
    }

    if (index === 0) {
      continue;
    }

    const previous = path[index - 1]!;

    if (manhattanDistance(previous, point) !== 1) {
      return {
        valid: false,
        path,
        error: `Path uses a non-adjacent move between indices ${index - 1} and ${index}.`
      };
    }
  }

  return {
    valid: true,
    path
  };
}
