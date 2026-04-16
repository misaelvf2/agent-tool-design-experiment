import { describe, expect, it } from "vitest";
import { StructuredPrimitiveMazeEnvironment } from "./structured-primitives.js";
import { simpleMazeTask } from "../tasks/simple-maze.js";

describe("StructuredPrimitiveMazeEnvironment", () => {
  it("reports the local observation from the start cell", () => {
    const environment = new StructuredPrimitiveMazeEnvironment(simpleMazeTask);

    expect(environment.lookAround()).toEqual({
      north: "wall",
      east: "open",
      south: "open",
      west: "wall"
    });
  });

  it("moves through open cells and blocks wall collisions", () => {
    const environment = new StructuredPrimitiveMazeEnvironment(simpleMazeTask);

    expect(environment.move("east").moved).toBe(true);
    expect(environment.getMoveCount()).toBe(1);

    const blocked = environment.move("north");

    expect(blocked.moved).toBe(false);
    expect(environment.getMoveCount()).toBe(2);
  });
});
