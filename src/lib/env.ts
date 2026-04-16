import dotenv from "dotenv";

dotenv.config();

const providerEnvVars: Record<string, string> = {
  anthropic: "ANTHROPIC_API_KEY",
  openai: "OPENAI_API_KEY"
};

export function getProvider(): string {
  return process.env.AGENT_PROVIDER ?? "openai";
}

export function getModelId(): string {
  return process.env.AGENT_MODEL ?? "gpt-5-mini";
}

export function ensureProviderEnv(provider: string): void {
  const envVar = providerEnvVars[provider];

  if (envVar && !process.env[envVar]) {
    throw new Error(
      `Missing ${envVar}. Add it to your environment or .env before running the experiment.`
    );
  }
}
