import { afterEach, describe, expect, it } from "vitest";
import { resolveModel } from "./model.js";

const originalPortkeyBaseUrl = process.env.PORTKEY_BASE_URL;

describe("resolveModel", () => {
  afterEach(() => {
    if (originalPortkeyBaseUrl === undefined) {
      delete process.env.PORTKEY_BASE_URL;
      return;
    }

    process.env.PORTKEY_BASE_URL = originalPortkeyBaseUrl;
  });

  it("builds a Portkey-backed OpenAI-compatible model", () => {
    process.env.PORTKEY_BASE_URL = "https://example-portkey.test/v1";

    const model = resolveModel("portkey", "@openai-avra/gpt-5.2");

    expect(model.provider).toBe("portkey");
    expect(model.api).toBe("openai-completions");
    expect(model.baseUrl).toBe("https://example-portkey.test/v1");
    expect(model.id).toBe("@openai-avra/gpt-5.2");
    expect(model.compat).toMatchObject({
      maxTokensField: "max_completion_tokens",
      supportsReasoningEffort: false
    });
  });
});
