import { execFile } from "node:child_process";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import { parseMaze } from "../lib/maze.js";
import type { MazeTask, ParsedMaze } from "../types.js";

const execFileAsync = promisify(execFile);
const DEFAULT_BASH_TIMEOUT_MS = 5_000;
const MAX_TOOL_OUTPUT_CHARS = 12_000;

function truncate(value: string): string {
  if (value.length <= MAX_TOOL_OUTPUT_CHARS) {
    return value;
  }

  return `${value.slice(0, MAX_TOOL_OUTPUT_CHARS)}\n...[truncated]`;
}

function normalizeRelativePath(relativePath: string | undefined): string {
  return relativePath && relativePath.trim() ? relativePath.trim() : ".";
}

function formatDirectoryEntries(entries: string[]): string {
  return entries.length > 0 ? entries.join("\n") : "(empty)";
}

export class OpenEndedExpressiveMazeWorkspace {
  readonly maze: ParsedMaze;
  readonly workspacePath: string;

  constructor(workspacePath: string, task: MazeTask) {
    this.workspacePath = workspacePath;
    this.maze = parseMaze(task);
  }

  private resolvePath(relativePath: string | undefined): string {
    const normalizedRelativePath = normalizeRelativePath(relativePath);
    const resolvedPath = path.resolve(this.workspacePath, normalizedRelativePath);
    const relativeToWorkspace = path.relative(this.workspacePath, resolvedPath);

    if (relativeToWorkspace.startsWith("..") || path.isAbsolute(relativeToWorkspace)) {
      throw new Error("Path must stay within the workspace.");
    }

    return resolvedPath;
  }

  async initialize(task: MazeTask): Promise<void> {
    await mkdir(this.workspacePath, { recursive: true });

    const readme = [
      "Maze workspace",
      "",
      "Files:",
      "- maze.txt: the raw maze grid",
      "- maze.json: task metadata, grid, start, and goal",
      "",
      "Goal:",
      "Produce a valid path from S to G, inclusive.",
      "You may write code or scripts in this workspace and run them with run_bash(command)."
    ].join("\n");

    await writeFile(path.join(this.workspacePath, "README.txt"), `${readme}\n`, "utf8");
    await writeFile(path.join(this.workspacePath, "maze.txt"), `${task.grid.join("\n")}\n`, "utf8");
    await writeFile(
      path.join(this.workspacePath, "maze.json"),
      `${JSON.stringify(
        {
          grid: task.grid,
          start: this.maze.start,
          goal: this.maze.goal
        },
        null,
        2
      )}\n`,
      "utf8"
    );
  }

  async listFiles(relativePath?: string): Promise<{ path: string; entries: string[] }> {
    const resolvedPath = this.resolvePath(relativePath);
    const entries = (await readdir(resolvedPath, { withFileTypes: true }))
      .map((entry) => `${entry.name}${entry.isDirectory() ? "/" : ""}`)
      .sort((a, b) => a.localeCompare(b));

    return {
      path: path.relative(this.workspacePath, resolvedPath) || ".",
      entries
    };
  }

  async readFile(relativePath: string): Promise<{ path: string; content: string }> {
    const resolvedPath = this.resolvePath(relativePath);
    const content = await readFile(resolvedPath, "utf8");

    return {
      path: path.relative(this.workspacePath, resolvedPath) || ".",
      content: truncate(content)
    };
  }

  async readFullFile(relativePath: string): Promise<{ path: string; content: string }> {
    const resolvedPath = this.resolvePath(relativePath);
    const content = await readFile(resolvedPath, "utf8");

    return {
      path: path.relative(this.workspacePath, resolvedPath) || ".",
      content
    };
  }

  async writeFile(relativePath: string, content: string): Promise<{ path: string; bytesWritten: number }> {
    const resolvedPath = this.resolvePath(relativePath);
    await mkdir(path.dirname(resolvedPath), { recursive: true });
    await writeFile(resolvedPath, content, "utf8");

    return {
      path: path.relative(this.workspacePath, resolvedPath) || ".",
      bytesWritten: Buffer.byteLength(content, "utf8")
    };
  }

  async runBash(command: string, timeoutMs?: number): Promise<{
    command: string;
    exitCode: number;
    stdout: string;
    stderr: string;
    timedOut: boolean;
  }> {
    try {
      const { stdout, stderr } = await execFileAsync("/bin/bash", ["-lc", command], {
        cwd: this.workspacePath,
        timeout: timeoutMs ?? DEFAULT_BASH_TIMEOUT_MS,
        maxBuffer: 1024 * 1024
      });

      return {
        command,
        exitCode: 0,
        stdout: truncate(stdout),
        stderr: truncate(stderr),
        timedOut: false
      };
    } catch (error) {
      const executionError = error as NodeJS.ErrnoException & {
        code?: number | string;
        stdout?: string;
        stderr?: string;
        killed?: boolean;
      };

      return {
        command,
        exitCode: typeof executionError.code === "number" ? executionError.code : 1,
        stdout: truncate(executionError.stdout ?? ""),
        stderr: truncate(executionError.stderr ?? executionError.message),
        timedOut: Boolean(executionError.killed)
      };
    }
  }
}

export function formatListFilesResult(result: { path: string; entries: string[] }): string {
  return [`Directory: ${result.path}`, formatDirectoryEntries(result.entries)].join("\n");
}
