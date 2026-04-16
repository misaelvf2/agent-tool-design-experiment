import { Type } from "@sinclair/typebox";
import type { AgentTool } from "@mariozechner/pi-agent-core";
import {
  formatLocalMap,
  StructuredPlanningAidsMazeEnvironment
} from "../environments/structured-planning-aids.js";
import { formatObservation } from "../environments/structured-primitives.js";
import type { Direction } from "../types.js";

export function buildStructuredPlanningAidsMazeTools(
  environment: StructuredPlanningAidsMazeEnvironment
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

  const getCurrentPositionParameters = Type.Object({});

  const getCurrentPosition: AgentTool<typeof getCurrentPositionParameters> = {
    name: "get_current_position",
    label: "Get Current Position",
    description: "Return your current absolute grid coordinates in the maze.",
    parameters: getCurrentPositionParameters,
    execute: async () => {
      const position = environment.getCurrentPosition();

      return {
        content: [
          {
            type: "text",
            text: `Current position: (${position.x}, ${position.y})`
          }
        ],
        details: {
          position
        }
      };
    }
  };

  const getLocalMapParameters = Type.Object({
    radius: Type.Integer({
      minimum: 1,
      maximum: 4,
      description: "The local-map radius. The returned patch is (2 * radius + 1) cells wide and tall."
    })
  });

  const getLocalMap: AgentTool<typeof getLocalMapParameters> = {
    name: "get_local_map",
    label: "Get Local Map",
    description:
      "Return a square local map patch centered on your current position. The current cell is marked as A; other cells use maze symbols #, ., S, and G.",
    parameters: getLocalMapParameters,
    execute: async (_toolCallId, params) => {
      const localMap = environment.getLocalMap(params.radius);

      return {
        content: [
          {
            type: "text",
            text: `Local map:\n${formatLocalMap(localMap)}`
          }
        ],
        details: {
          localMap
        }
      };
    }
  };

  return [lookAround, move, getCurrentPosition, getLocalMap];
}
