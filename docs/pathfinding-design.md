# Pathfinding Experiment Design

In this repo, the core tradeoff is:

- **expressiveness**: how much the agent can directly do, build, or delegate
- **tractability**: how constrained and search-friendly the interface is

These are often in tension:

- more expressive tool surfaces give the agent more freedom, but also a larger and noisier search space
- more tractable tool surfaces restrict what the agent can do, but make good action selection easier

## Pathfinding Framing

The maze environment is useful because the underlying problem is fixed:

- there is a start
- there is a goal
- there is a 2D world with obstacles
- there is a known deterministic optimal-search baseline: A*

That lets the experiment vary the agent's interface to the problem without changing the problem itself.

The key research question is not just:

- "do higher-level tools help?"

It is:

- "how does performance change as we trade expressive freedom for structured solvability?"

## Initial Conditions

The first version of the pathfinding experiment will define four interface conditions.

### 1. Structured Primitives

This is the low-expressiveness, high-tractability condition.

Initial tool surface:

- `move(direction)`
- `look_around()`

`look_around()` semantics in the initial condition:

- it returns only the four immediately adjacent cells
- each direction is labeled as one of `wall`, `open`, or `goal`
- directions are reported in fixed compass order: `north`, `east`, `south`, `west`

Example:

```json
{
  "north": "wall",
  "east": "open",
  "south": "open",
  "west": "wall"
}
```

Properties:

- the agent must explore
- the agent must accumulate state over time
- the agent must perform its own planning
- the action space is narrow and well-shaped
- the agent does not get absolute coordinates for free

This is the cleanest analogue of a classic low-level control setting.

### 2. Structured Planning Aids

This is the middle condition.

Initial tool surface:

- `move(direction)`
- `look_around()`
- `get_current_position()`
- `get_local_map(radius)`

`get_current_position()` semantics in the initial condition:

- it returns the agent's absolute grid coordinates as `{ "x": number, "y": number }`
- this removes the need for the agent to maintain its own dead-reckoned position estimate

`get_local_map(radius)` semantics in the initial condition:

- it returns a square local patch centered on the agent's current position
- the patch includes all cells within the requested Manhattan-independent radius in both axes
- out-of-bounds cells are rendered as walls
- the agent's current cell is marked as `A`
- other cells use the underlying maze symbols: `#`, `.`, `S`, `G`

Example for `radius = 1`:

```json
{
  "radius": 1,
  "topLeft": { "x": 4, "y": 6 },
  "rows": [
    "###",
    "#A.",
    "..G"
  ]
}
```

Properties:

- the agent still performs planning
- the environment interface is more informative and compresses bookkeeping and local search burden
- the tool surface remains structured rather than open-ended
- the agent is not given a full-maze solver or a complete global map

This condition is important because it avoids the false binary of:

- primitive tools
- full solver oracle

Instead, it tests whether partial abstraction helps without collapsing the task into a single delegated computation.

### 3. Algorithm-Shaped Interface

This condition exposes a tool surface whose structure resembles heuristic graph search without explicitly naming A*.

Initial tool surface:

- `get_current_position()`
- `get_reachable_neighbors(position)`
- `estimate_distance_to_goal(position)`
- `move_to(position)`

`get_reachable_neighbors(position)` semantics in the initial condition:

- it returns the walkable neighboring positions of the queried coordinate
- neighbors are limited to one cardinal step away
- the result is expressed in absolute coordinates

`estimate_distance_to_goal(position)` semantics in the initial condition:

- it returns an estimate of the remaining distance from the queried position to the goal
- the estimate is informative but not described to the agent as an exact shortest-path computation
- in the initial implementation it can simply be Manhattan distance

`move_to(position)` semantics in the initial condition:

- it attempts to move the agent from its current position to the specified adjacent coordinate
- the move succeeds only if the target is a reachable neighbor of the current position
- the result reports whether the move succeeded and whether the goal has been reached

Properties:

- the agent still performs search itself
- the tool surface strongly shapes the search into nodes, neighbors, and heuristic evaluation
- the interface is much closer to deterministic graph search than to embodied local navigation
- this condition tests whether supplying algorithm-shaped structure improves performance without handing over a full solver

### 4. Open-Ended Expressive Access

This is the high-expressiveness, low-tractability condition.

Initial tool surface:

- `list_files(path?)`
- `read_file(path)`
- `write_file(path, content)`
- `run_bash(command)`

Initial workspace contents:

- `maze.json`
- `maze.txt`
- `README.txt`

Properties of the initial implementation:

- the agent can inspect task files
- the agent can write scripts or intermediate artifacts
- the agent can run arbitrary shell commands inside a per-run workspace
- the agent is not given any maze-specific planning primitive or heuristic API
- for long solutions, the agent may write the final path JSON to a workspace file and answer with `PATH_FILE:<relative path>`

Properties:

- the agent can invent its own solver
- the agent can externalize planning into deterministic code
- the action space becomes much larger
- success depends partly on meta-reasoning, not just pathfinding

This condition is interesting because it tests whether the agent recognizes that the right move is to delegate the search problem to a deterministic procedure such as A*.

## Solver Baseline

The deterministic A* solver should be framed separately as a **solver baseline**, not as one of the agent tool conditions.

Why:

- it is not an agent interface condition
- it is the known-good reference procedure for the maze
- it provides an upper-bound style baseline for path quality and reliability

So the working taxonomy is:

- `structured primitives`
- `structured planning aids`
- `algorithm-shaped interface`
- `open-ended expressive access`
- separate `solver baseline`

## What This Enables

This framing supports at least four distinct questions:

- How well does the agent plan when given only narrow environment primitives?
- How much does partial structure improve performance?
- How much does an algorithm-shaped interface help when the agent still has to manage the search itself?
- When given very expressive access, does the agent discover and build deterministic solvers?
- How much worse are the agent conditions than the deterministic solver baseline?
