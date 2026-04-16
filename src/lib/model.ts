import { getModel, getProviders, type Model } from "@mariozechner/pi-ai";
import { getPortkeyBaseUrl } from "./env.js";

function buildPortkeyModel(modelId: string): Model<"openai-completions"> {
  return {
    id: modelId,
    name: modelId,
    api: "openai-completions",
    provider: "portkey",
    baseUrl: getPortkeyBaseUrl(),
    reasoning: false,
    input: ["text"],
    cost: {
      input: 0,
      output: 0,
      cacheRead: 0,
      cacheWrite: 0
    },
    contextWindow: 200000,
    maxTokens: 4096,
    compat: {
      maxTokensField: "max_completion_tokens",
      supportsDeveloperRole: false,
      supportsReasoningEffort: false,
      supportsUsageInStreaming: false,
      supportsStrictMode: false
    }
  };
}

export function resolveModel(provider: string, modelId: string): Model<any> {
  if (provider === "portkey") {
    return buildPortkeyModel(modelId);
  }

  if (!getProviders().includes(provider as never)) {
    throw new Error(
      `Unsupported provider: ${provider}. Use one of ${getProviders().join(", ")} or "portkey".`
    );
  }

  return getModel(provider as never, modelId as never);
}
