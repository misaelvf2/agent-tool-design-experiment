# Pathfinding Benchmark Results

Date: `2026-04-16`

Status: `work in progress`

This note is intentionally preliminary. The current harness is already producing interesting behavior differences across tool regimes, but the setup still has meaningful limitations and confounders. The results below are useful as early evidence, not as a definitive write-up.

Provider/model for agent conditions:

- `portkey`
- `@openai-avra/gpt-5.2`

Timeout for agent conditions:

- `60000 ms`

## Thesis

The working thesis is that agent performance is shaped by a tradeoff between:

- `expressiveness`: how much the agent is allowed to construct, compute, and delegate for itself
- `tractability`: how constrained and search-friendly the interface is

The pathfinding conditions are intended to probe that tradeoff:

- `structured-primitives`
  - low expressiveness, high tractability
  - the agent can only act locally through `look_around()` and `move(direction)`
  - this minimizes side channels but forces the model to do sequential search under partial observability
- `structured-planning-aids`
  - slightly more expressive, still highly tractable
  - the agent gets bookkeeping help such as coordinates and local map patches
  - this reduces memory burden without directly solving the search problem
- `algorithm-shaped-interface`
  - medium expressiveness, medium tractability
  - the tool surface is shaped like graph search: neighbors, distance estimate, and adjacent movement
  - the hope is that the interface nudges the model toward search-like behavior without handing it a solver
- `open-ended-expressive-access`
  - high expressiveness, low tractability
  - the agent can inspect files, write code, and execute programs
  - this massively enlarges the action space, but it also allows the model to discover the meta-strategy of externalizing search into deterministic code
- `a-star` baseline
  - not an agent condition
  - deterministic solver baseline for path quality and search efficiency

The most interesting question is not simply “do higher-level tools help?”, but whether performance improves or degrades as we move along the expressiveness/tractability axis.

## Preliminary Takeaway

On these two mazes, the most constrained and most structured agent-facing interfaces both failed, while the most expressive condition succeeded quickly by writing and executing its own deterministic solver.

That is already a meaningful result, even though the experiment is not yet clean enough to support stronger causal claims.

Medium maze: `branching-maze`

| Condition | Success | Timed out | Duration (s) | Goal reached | Path / moves | Path length vs A* | Nodes expanded | Tool calls | Tokens |
| --- | --- | --- | ---: | --- | ---: | ---: | ---: | ---: | ---: |
| `a-star` baseline | yes | no | 0.00 | yes | 28 | 1.00x | 57 | - | - |
| `structured-primitives` | no | yes | 60.02 | no | 43 | - | - | 44 | 68195 |
| `structured-planning-aids` | no | yes | 60.01 | no | 53 | - | - | 54 | 106424 |
| `algorithm-shaped-interface` | no | yes | 60.01 | no | 20 | - | - | 48 | 77654 |
| `open-ended-expressive-access` | yes | no | 15.87 | yes | 28 | 1.00x | - | 6 | 7172 |

Large maze: `branching-maze-large`

| Condition | Success | Timed out | Duration (s) | Goal reached | Path / moves | Path length vs A* | Nodes expanded | Tool calls | Tokens |
| --- | --- | --- | ---: | --- | ---: | ---: | ---: | ---: | ---: |
| `a-star` baseline | yes | no | 0.00 | yes | 520 | 1.00x | 2792 | - | - |
| `structured-primitives` | no | yes | 60.02 | no | 56 | - | - | 57 | 112536 |
| `structured-planning-aids` | no | yes | 60.02 | no | 53 | - | - | 55 | 110010 |
| `algorithm-shaped-interface` | no | yes | 60.01 | no | 25 | - | - | 72 | 125421 |
| `open-ended-expressive-access` | yes | no | 11.27 | yes | 520 | 1.00x | - | 5 | 26833 |

Metric notes:

- `Path length vs A*` is just `agent moveCount / A* baseline pathLength`.
- For failed runs, that column is left blank because there is no completed path to compare.
- A* should be optimal on these unit-cost 4-neighbor mazes, but the table is reporting a ratio against the baseline run, not a separate proof of optimality.

## Representative Visuals

These SVGs are local generated artifacts under `results/pathfinding/`. They are useful for understanding behavior, but they are not currently committed as repo assets.

### Medium Maze

`A* baseline`

![Medium A* Baseline](../results/pathfinding/visualizations/branching-maze-a-star-1776376528320.svg)

`Structured primitives`

![Medium Structured Primitives](../results/pathfinding/agent-visualizations/branching-maze-structured-primitives-1776376558950.svg)

`Algorithm-shaped interface`

![Medium Algorithm-Shaped Interface](../results/pathfinding/agent-visualizations/branching-maze-algorithm-shaped-interface-1776376680101.svg)

`Open-ended expressive access`

![Medium Open-Ended Expressive Access](../results/pathfinding/agent-visualizations/branching-maze-open-ended-expressive-access-1776376740699.svg)

### Large Maze

`A* baseline`

![Large A* Baseline](../results/pathfinding/visualizations/branching-maze-large-a-star-1776376528320.svg)

`Structured primitives`

![Large Structured Primitives](../results/pathfinding/agent-visualizations/branching-maze-large-structured-primitives-1776376757053.svg)

`Open-ended expressive access`

![Large Open-Ended Expressive Access](../results/pathfinding/agent-visualizations/branching-maze-large-open-ended-expressive-access-1776376938720.svg)

## What The Runs Suggest

- `structured-primitives`
  - remained locally reactive
  - explored nontrivial portions of the maze, but did not terminate successfully within the timeout
- `structured-planning-aids`
  - did not obviously convert the task into effective global planning
  - extra bookkeeping support increased token use without producing a successful completion here
- `algorithm-shaped-interface`
  - induced more coherent, search-like behavior than the primitive interface
  - but it still did not reconstruct full frontier-based search reliably enough to finish either maze
- `open-ended-expressive-access`
  - succeeded by externalizing search into deterministic code rather than solving the maze in-chain
  - on these runs, that code path matched the A* baseline's path length

## Current Limitations

- `No real sandboxing for the expressive condition`
  - `run_bash` is still too permissive
  - even though obvious prompt leakage was removed from maze metadata, the agent can still potentially inspect files outside the run workspace
- `Workspace pollution / environment leakage risk`
  - the expressive condition uses a writable per-run workspace and a general execution tool
  - that means there are still subtle ways for execution context to matter beyond the intended maze input
- `Single model, single provider, single run per condition`
  - these numbers may be sensitive to model choice, provider behavior, and run-to-run variance
- `Timeout sensitivity`
  - the failure mode for three conditions is currently “did not finish by 60s”
  - different timeout budgets could materially change the apparent ranking
- `Current mazes are still few in number`
  - two mazes are enough to show interesting behavior differences
  - they are not enough to characterize a general performance curve across the tool regimes
- `Expressive access changes more than one thing at once`
  - it increases expressiveness
  - it also changes the task into a meta-problem of whether the agent notices it should write a solver
- `Token and tool counts are only partial efficiency measures`
  - they are useful, but they are not a substitute for a fuller cost model or repeated-trial averages

## Remaining Confounders

- The expressive condition currently benefits from unrestricted program synthesis and execution, while the other conditions are locked into the task interface itself.
- The algorithm-shaped condition may still be too unnatural relative to how language models spontaneously reason about search.
- The constrained conditions are penalized by long, iterative tool loops; the expressive condition compresses work into a few high-leverage calls.
- Some of the observed gap may reflect model preferences about coding versus stepwise tool use, not just the expressiveness/tractability tradeoff in the abstract.

## Bottom Line

- This is still a `WIP`.
- The current setup is not clean enough to support a definitive claim about the true causal effect of each tool regime.
- Even so, the preliminary pattern is strong enough to be worth presenting:
  - constrained tool regimes timed out on both benchmark mazes
  - the expressive regime solved both by delegating search into deterministic code
  - the solver baseline remained the reference point for path quality and search efficiency
