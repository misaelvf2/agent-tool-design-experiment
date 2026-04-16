import { Type } from "@sinclair/typebox";
import type { AgentTool } from "@mariozechner/pi-agent-core";
import { formatObservation, StructuredPrimitiveMazeEnvironment } from "../environments/structured-primitives.js";
import type { Direction } from "../types.js";

export function buildStructuredPrimitiveMazeTools(
  environment: StructuredPrimitiveMazeEnvironment
): AgentTool<any>[] {
  const lookAroundParameters = Type.Object({});

  const lookAround: AgentTool<typeof lookAroundParameters> = {
    name: "look_around",
    label: "Look Around",
    description:
      "Inspect the four adjacent cells from your current position. Returns whether each adjacent direction is a wall, open space, or the goal.",
    parameters: lookAroundParameters,
    execute: async () => {
      const observation = environment.lookAround();

      return {
        content: [
          {
            type: "text",
            text: `Adjacent cells:\n${formatObservation(observation)}`
          }
        ],
        details: {
          observation,
          currentPosition: environment.getCurrentPosition(),
          goalReached: environment.hasReachedGoal()
        }
      };
    }
  };

  const moveParameters = Type.Object({
    direction: Type.Unsafe<Direction>({
      type: "string",
      enum: ["north", "east", "south", "west"],
      description: "The direction to move by one cell."
    })
  });

  const move: AgentTool<typeof moveParameters> = {
    name: "move",
    label: "Move",
    description:
      "Attempt to move one cell in the specified direction. If there is a wall, you stay in place. If you reach the goal, the result says so.",
    parameters: moveParameters,
    execute: async (_toolCallId, params) => {
      const outcome = environment.move(params.direction);
      const resultLine = outcome.moved
        ? `Move succeeded: ${params.direction}.`
        : `Move blocked: ${params.direction}.`;

      return {
        content: [
          {
            type: "text",
            text: [
              resultLine,
              `Goal reached: ${outcome.goalReached ? "yes" : "no"}.`,
              `Moves used: ${environment.getMoveCount()} of ${environment.maxMoveCount}.`,
              "Adjacent cells:",
              formatObservation(outcome.observation)
            ].join("\n")
          }
        ],
        details: {
          ...outcome,
          currentPosition: environment.getCurrentPosition(),
          moveCount: environment.getMoveCount(),
          maxMoveCount: environment.maxMoveCount
        }
      };
    }
  };

  return [lookAround, move];
}
