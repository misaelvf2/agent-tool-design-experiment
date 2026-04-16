import { Type } from "@sinclair/typebox";
import type { AgentTool } from "@mariozechner/pi-agent-core";
import {
  AlgorithmShapedMazeEnvironment,
  formatPoint,
  formatPointList
} from "../environments/algorithm-shaped-interface.js";

const positionParameters = Type.Object({
  x: Type.Integer({ description: "The x-coordinate in maze grid space." }),
  y: Type.Integer({ description: "The y-coordinate in maze grid space." })
});

export function buildAlgorithmShapedMazeTools(environment: AlgorithmShapedMazeEnvironment): AgentTool<any>[] {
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
            text: `Current position: ${formatPoint(position)}`
          }
        ],
        details: {
          position
        }
      };
    }
  };

  const getReachableNeighborsParameters = Type.Object({
    position: positionParameters
  });

  const getReachableNeighbors: AgentTool<typeof getReachableNeighborsParameters> = {
    name: "get_reachable_neighbors",
    label: "Get Reachable Neighbors",
    description:
      "Return the walkable neighboring positions that can be reached from the queried coordinate in one cardinal step.",
    parameters: getReachableNeighborsParameters,
    execute: async (_toolCallId, params) => {
      const result = environment.getReachableNeighbors(params.position);

      return {
        content: [
          {
            type: "text",
            text: result.walkable
              ? [
                  `Reachable neighbors from ${formatPoint(result.position)}:`,
                  formatPointList(result.neighbors)
                ].join("\n")
              : `Position ${formatPoint(result.position)} is not walkable.`
          }
        ],
        details: {
          result
        }
      };
    }
  };

  const estimateDistanceToGoalParameters = Type.Object({
    position: positionParameters
  });

  const estimateDistanceToGoal: AgentTool<typeof estimateDistanceToGoalParameters> = {
    name: "estimate_distance_to_goal",
    label: "Estimate Distance To Goal",
    description:
      "Return an informative estimate of the remaining distance from the queried position to the goal.",
    parameters: estimateDistanceToGoalParameters,
    execute: async (_toolCallId, params) => {
      const estimate = environment.estimateDistanceToGoal(params.position);

      return {
        content: [
          {
            type: "text",
            text:
              estimate === null
                ? `No estimate is available for ${formatPoint(params.position)} because it is not walkable.`
                : `Estimated remaining distance from ${formatPoint(params.position)} to the goal: ${estimate}`
          }
        ],
        details: {
          position: params.position,
          estimate
        }
      };
    }
  };

  const moveToParameters = Type.Object({
    position: positionParameters
  });

  const moveTo: AgentTool<typeof moveToParameters> = {
    name: "move_to",
    label: "Move To",
    description:
      "Attempt to move from your current position to the specified adjacent reachable coordinate. Fails if the target is not a walkable neighbor.",
    parameters: moveToParameters,
    execute: async (_toolCallId, params) => {
      const outcome = environment.moveTo(params.position);

      return {
        content: [
          {
            type: "text",
            text: [
              outcome.moved
                ? `Move succeeded to ${formatPoint(outcome.currentPosition)}.`
                : `Move failed to ${formatPoint(outcome.targetPosition)}.`,
              `Goal reached: ${outcome.goalReached ? "yes" : "no"}.`,
              `Moves used: ${environment.getMoveCount()} of ${environment.maxMoveCount}.`
            ].join("\n")
          }
        ],
        details: {
          ...outcome,
          moveCount: environment.getMoveCount(),
          maxMoveCount: environment.maxMoveCount
        }
      };
    }
  };

  return [getCurrentPosition, getReachableNeighbors, estimateDistanceToGoal, moveTo];
}
