import type { AgentMessage, AgentTool } from "@mariozechner/pi-agent-core";

export type ToolsetId = "low-level" | "high-level";

export interface CorpusDocument {
  id: string;
  title: string;
  body: string;
}

export interface ExperimentTask {
  id: string;
  title: string;
  prompt: string;
  expectedAnswer: string;
  documents: CorpusDocument[];
}

export interface ExperimentBatchConfig {
  provider: string;
  model: string;
  taskIds: string[];
  toolsetIds: ToolsetId[];
  outputDir?: string;
}

export interface ToolCallRecord {
  toolName: string;
  args: unknown;
}

export interface UsageTotals {
  input: number;
  output: number;
  cacheRead: number;
  cacheWrite: number;
  totalTokens: number;
  costTotal: number;
}

export interface ExperimentRunResult {
  runId: string;
  timestamp: string;
  provider: string;
  model: string;
  taskId: string;
  toolsetId: ToolsetId;
  prompt: string;
  expectedAnswer: string;
  actualAnswer: string;
  success: boolean;
  errorMessage?: string;
  durationMs: number;
  toolCalls: ToolCallRecord[];
  usage: UsageTotals;
  messages: AgentMessage[];
}

export interface RunTaskInput {
  provider: string;
  modelId: string;
  task: ExperimentTask;
  toolsetId: ToolsetId;
}

export interface ToolsetDefinition {
  id: ToolsetId;
  label: string;
  description: string;
  tools: AgentTool<any>[];
}
