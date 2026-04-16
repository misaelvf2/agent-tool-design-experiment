import { normalizeAnswer } from "../lib/text.js";

export function isExactMatch(expected: string, actual: string): boolean {
  return normalizeAnswer(expected) === normalizeAnswer(actual);
}
