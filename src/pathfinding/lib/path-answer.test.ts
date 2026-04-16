import { describe, expect, it } from "vitest";
import { extractPathAnswerFileReference, parsePathAnswer } from "./path-answer.js";

describe("path-answer", () => {
  it("parses inline JSON path answers", () => {
    expect(parsePathAnswer('{"path":[{"x":1,"y":2},{"x":1,"y":3}]}')).toEqual({
      path: [
        { x: 1, y: 2 },
        { x: 1, y: 3 }
      ]
    });
  });

  it("extracts workspace file references", () => {
    expect(extractPathAnswerFileReference("PATH_FILE:path.json")).toBe("path.json");
  });

  it("extracts workspace file references from fenced text", () => {
    expect(extractPathAnswerFileReference("```text\nPATH_FILE: outputs/path.json\n```")).toBe(
      "outputs/path.json"
    );
  });
});
