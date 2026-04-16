import { Type } from "@sinclair/typebox";
import type { AgentTool } from "@mariozechner/pi-agent-core";
import {
  formatListFilesResult,
  OpenEndedExpressiveMazeWorkspace
} from "../environments/open-ended-expressive-access.js";

export function buildOpenEndedExpressiveMazeTools(
  workspace: OpenEndedExpressiveMazeWorkspace
): AgentTool<any>[] {
  const listFilesParameters = Type.Object({
    path: Type.Optional(
      Type.String({
        description: "Optional relative directory path inside the workspace. Defaults to the workspace root."
      })
    )
  });

  const listFiles: AgentTool<typeof listFilesParameters> = {
    name: "list_files",
    label: "List Files",
    description: "List files and directories inside the run workspace.",
    parameters: listFilesParameters,
    execute: async (_toolCallId, params) => {
      const result = await workspace.listFiles(params.path);

      return {
        content: [
          {
            type: "text",
            text: formatListFilesResult(result)
          }
        ],
        details: {
          result
        }
      };
    }
  };

  const readFileParameters = Type.Object({
    path: Type.String({
      description: "Relative file path inside the workspace."
    })
  });

  const readFile: AgentTool<typeof readFileParameters> = {
    name: "read_file",
    label: "Read File",
    description: "Read a text file from the workspace.",
    parameters: readFileParameters,
    execute: async (_toolCallId, params) => {
      const result = await workspace.readFile(params.path);

      return {
        content: [
          {
            type: "text",
            text: `File: ${result.path}\n${result.content}`
          }
        ],
        details: {
          result
        }
      };
    }
  };

  const writeFileParameters = Type.Object({
    path: Type.String({
      description: "Relative file path inside the workspace."
    }),
    content: Type.String({
      description: "Full file contents to write."
    })
  });

  const writeFile: AgentTool<typeof writeFileParameters> = {
    name: "write_file",
    label: "Write File",
    description: "Create or overwrite a text file inside the workspace.",
    parameters: writeFileParameters,
    execute: async (_toolCallId, params) => {
      const result = await workspace.writeFile(params.path, params.content);

      return {
        content: [
          {
            type: "text",
            text: `Wrote ${result.bytesWritten} bytes to ${result.path}`
          }
        ],
        details: {
          result
        }
      };
    }
  };

  const runBashParameters = Type.Object({
    command: Type.String({
      description: "Shell command to run inside the workspace."
    })
  });

  const runBash: AgentTool<typeof runBashParameters> = {
    name: "run_bash",
    label: "Run Bash",
    description:
      "Run a shell command inside the workspace. Use this to execute scripts or other local tooling you create.",
    parameters: runBashParameters,
    execute: async (_toolCallId, params) => {
      const result = await workspace.runBash(params.command);

      return {
        content: [
          {
            type: "text",
            text: [
              `Exit code: ${result.exitCode}`,
              `Timed out: ${result.timedOut ? "yes" : "no"}`,
              "stdout:",
              result.stdout || "(empty)",
              "stderr:",
              result.stderr || "(empty)"
            ].join("\n")
          }
        ],
        details: {
          result
        }
      };
    }
  };

  return [listFiles, readFile, writeFile, runBash];
}
