import dotenv from "dotenv";

dotenv.config({ override: true });

const providerEnvVars: Record<string, string> = {
  anthropic: "ANTHROPIC_API_KEY",
  openai: "OPENAI_API_KEY",
  portkey: "PORTKEY_API_KEY"
};

export function getProvider(): string {
  return process.env.AGENT_PROVIDER ?? "openai";
}

export function getModelId(provider = getProvider()): string {
  if (provider === "portkey") {
    return process.env.AGENT_MODEL ?? "@openai-avra/gpt-5.2";
  }

  return process.env.AGENT_MODEL ?? "gpt-5-mini";
}

export function getPortkeyBaseUrl(): string {
  return process.env.PORTKEY_BASE_URL ?? "https://aigateway.jhuapl.edu/v1";
}

export function getApiKeyForProvider(provider: string): string | undefined {
  const envVar = providerEnvVars[provider];

  if (!envVar) {
    return undefined;
  }

  return process.env[envVar];
}

export function ensureProviderEnv(provider: string): void {
  const apiKey = getApiKeyForProvider(provider);
  const envVar = providerEnvVars[provider];

  if (envVar && !apiKey) {
    throw new Error(
      `Missing ${envVar}. Add it to your environment or .env before running the experiment.`
    );
  }
}
