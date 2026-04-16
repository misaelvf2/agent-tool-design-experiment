import { describe, expect, it } from "vitest";
import { isExactMatch } from "./score.js";

describe("isExactMatch", () => {
  it("normalizes case and whitespace", () => {
    expect(isExactMatch("Priya Nair", "  priya   nair ")).toBe(true);
  });
});
