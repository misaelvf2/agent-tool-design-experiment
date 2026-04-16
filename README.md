# Agent Tool Abstraction Experiments

Experiment harness for studying how agent performance changes as tool access moves along an `expressiveness` vs `tractability` tradeoff.

This repo uses [`@mariozechner/pi-agent-core`](https://github.com/badlogic/pi-mono/tree/main/packages/agent) as the agent runtime. It is a private application repo for running experiments and sharing methodology and results, not a publishable npm package.

## Status

This repo is currently a `work in progress`.

The pathfinding track is already producing interesting preliminary results, but the setup still has important limitations:

- no real sandboxing for the expressive condition
- possible workspace / environment leakage
- single-model, single-provider, mostly single-run comparisons
- remaining confounders around timeout budgets and tool-surface asymmetry

So the current results are useful as early evidence, not as a definitive write-up.

The most up-to-date benchmark note is:

- [docs/pathfinding-benchmark-2026-04-16.md](docs/pathfinding-benchmark-2026-04-16.md)

The current design note is:

- [docs/pathfinding-design.md](docs/pathfinding-design.md)

## Thesis

The working thesis is that agent performance is shaped by a tradeoff between:

- `expressiveness`: how much the agent can directly do, build, or delegate
- `tractability`: how constrained and search-friendly the interface is

The current pathfinding conditions are organized around that tradeoff:

- `structured-primitives`
  - low expressiveness, high tractability
  - `look_around()`, `move(direction)`
- `structured-planning-aids`
  - slightly more expressive, still highly tractable
  - adds `get_current_position()` and `get_local_map(radius)`
- `algorithm-shaped-interface`
  - medium expressiveness, medium tractability
  - exposes neighbors, heuristic distance estimates, and adjacent moves
- `open-ended-expressive-access`
  - high expressiveness, low tractability
  - lets the agent inspect files, write code, and execute commands in a workspace
- separate `a-star` solver baseline
  - deterministic non-agent reference point

The question is not just “do higher-level tools help?” It is whether performance improves or degrades as expressive freedom and interface structure are traded against each other.

## Current Results

On the current medium and large branching mazes:

- `structured-primitives`, `structured-planning-aids`, and `algorithm-shaped-interface` all timed out at `60s`
- `open-ended-expressive-access` succeeded on both mazes
- in the successful expressive runs, the agent externalized search into deterministic code
- those expressive runs matched the A* baseline path length on both mazes

See the benchmark note for the table, SVGs, and caveats:

- [docs/pathfinding-benchmark-2026-04-16.md](docs/pathfinding-benchmark-2026-04-16.md)

## Quick Start

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and set your provider key.

3. List the available tasks:

   ```bash
   npm run list:tasks
   npm run list:mazes
   ```

## Pathfinding

Maze symbols:

- `#` wall
- `.` open cell
- `S` start
- `G` goal

Available maze tasks right now:

- `simple-maze`
- `branching-maze`
- `branching-maze-large`
- `heuristic-maze`

Run the deterministic baseline:

```bash
npm run maze:run -- --task branching-maze
npm run maze:run -- --task branching-maze-large
```

Run the agent conditions:

```bash
npm run maze:eval:primitives -- --task branching-maze --timeout-ms 60000
npm run maze:eval:planning-aids -- --task branching-maze --timeout-ms 60000
npm run maze:eval:algorithm-shaped -- --task branching-maze --timeout-ms 60000
npm run maze:eval:expressive -- --task branching-maze --timeout-ms 60000
```

Each run writes artifacts under `results/pathfinding/`, including:

- JSON run artifacts
- ASCII path overlays in the run JSON
- SVG visualizations

### Condition Summary

`structured-primitives`

- `look_around()`
- `move(direction)`

`structured-planning-aids`

- `look_around()`
- `move(direction)`
- `get_current_position()`
- `get_local_map(radius)`

`algorithm-shaped-interface`

- `get_current_position()`
- `get_reachable_neighbors(position)`
- `estimate_distance_to_goal(position)`
- `move_to(position)`

`open-ended-expressive-access`

- `list_files(path?)`
- `read_file(path)`
- `write_file(path, content)`
- `run_bash(command)`

The expressive runner currently seeds a per-run workspace with:

- `maze.json`
- `maze.txt`
- `README.txt`

For long solutions, the expressive runner accepts either:

- inline JSON: `{"path":[{"x":1,"y":1}, ...]}`
- file reference: `PATH_FILE:path.json`

## Portkey

The current agent runs have been using Portkey with the OpenAI Responses-compatible path.

Set:

```bash
PORTKEY_API_KEY=your-portkey-key
PORTKEY_BASE_URL=https://aigateway.jhuapl.edu/v1
AGENT_PROVIDER=portkey
AGENT_MODEL=@openai-avra/gpt-5.2
```

Then run one of the maze eval commands above.

Implementation detail: Portkey is wired in as a custom `pi-ai` model object using the existing `openai-responses` adapter, so the `pi-agent-core` loop itself stays unchanged.

## Other Track

The repo still contains the earlier toy document-retrieval task:

- `atlas-manager`

Run it with:

```bash
npm run eval -- --task atlas-manager --toolset low-level
npm run eval -- --task atlas-manager --toolset high-level
```

This track is mainly useful as a small vertical slice for the harness. The pathfinding experiments are currently the more interesting part of the repo.

## Repo Shape

- `src/agents/` pi-agent-core setup and orchestration
- `src/cli/` command-line entrypoints
- `src/pathfinding/` mazes, solvers, tool regimes, renderers, and runners
- `src/tasks/` non-maze benchmark tasks
- `docs/` design notes and benchmark writeups
- `results/` generated artifacts

## Current Limitations

- The expressive condition is not properly sandboxed yet.
- The expressive workspace still contains auxiliary files, which can introduce confounders.
- The current benchmark note should be read as preliminary.
- The current maze suite is still small.

That is also why the benchmark note is explicit about limitations and remaining confounders instead of pretending the experiment is already clean.
