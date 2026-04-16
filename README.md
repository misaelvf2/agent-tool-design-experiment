# Agent Tool Abstraction Experiments

Experiment harness for evaluating how the abstraction level of tools exposed to an agent affects task performance.

This repo uses [`@mariozechner/pi-agent-core`](https://github.com/badlogic/pi-mono/tree/main/packages/agent) as the agent runtime and is structured as an application repo for running reproducible experiments, not as a publishable npm package.

## Quick Start

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and set the provider key you want to use.

3. List the built-in starter tasks:

   ```bash
   npm run list:tasks
   npm run list:mazes
   ```

4. Run the initial toy experiment:

   ```bash
   npm run eval -- --task atlas-manager --toolset low-level
   npm run eval -- --task atlas-manager --toolset high-level
   ```

Each run writes a JSON artifact to `results/runs/`.

## Pathfinding Baseline

The repo also includes a parallel pathfinding track centered on 2D mazes. This is separate from the current agent harness and starts with a deterministic A* baseline plus visualization artifacts.

Run the starter maze baseline:

```bash
npm run maze:run -- --task simple-maze
```

That command writes:

- a JSON run artifact to `results/pathfinding/runs/`
- an SVG visualization to `results/pathfinding/visualizations/`

The starter maze uses:

- `#` for walls
- `.` for open cells
- `S` for the start
- `G` for the goal

The generated ASCII view overlays the solved path with `*`, and the SVG shows the same route visually.

The first agent-side maze condition is also scaffolded:

```bash
npm run maze:eval:primitives -- --task simple-maze
npm run maze:eval:planning-aids -- --task simple-maze
npm run maze:eval:algorithm-shaped -- --task simple-maze
npm run maze:eval:expressive -- --task simple-maze
```

The primitive condition exposes only:

- `look_around()`
- `move(direction)`

The planning-aids condition adds:

- `get_current_position()`
- `get_local_map(radius)`

The algorithm-shaped condition exposes:

- `get_current_position()`
- `get_reachable_neighbors(position)`
- `estimate_distance_to_goal(position)`
- `move_to(position)`

The expressive condition exposes:

- `list_files(path?)`
- `read_file(path)`
- `write_file(path, content)`
- `run_bash(command)`

For long maze solutions, the expressive runner also accepts a file reference in the final answer:

- inline JSON: `{"path":[{"x":1,"y":1}, ...]}`
- or `PATH_FILE:path.json` if the workspace file contains that JSON

The runner records the agent's traversal and writes both a JSON artifact and an SVG visualization under `results/pathfinding/`.
It uses a 10-second wall-clock timeout by default; override with `--timeout-ms` if needed.

## Portkey

The harness can use Portkey as an OpenAI-compatible backend.

Set these environment variables:

```bash
PORTKEY_API_KEY=your-portkey-key
PORTKEY_BASE_URL=https://aigateway.jhuapl.edu/v1
AGENT_PROVIDER=portkey
AGENT_MODEL=@openai-avra/gpt-5.2
```

Then run:

```bash
npm run eval -- --task atlas-manager --toolset low-level
```

Implementation detail: Portkey is wired in as a custom `pi-ai` model object using the existing `openai-responses` adapter. That keeps the `pi-agent-core` loop unchanged while aligning the repo with the newer Responses API that Portkey documents.

## Repo Shape

- `src/agents/`: pi-agent-core setup and run orchestration
- `src/cli/`: command-line entrypoints
- `src/eval/`: scoring and result serialization
- `src/tasks/`: benchmark task definitions
- `src/tools/`: tool variants with different abstraction levels
- `configs/`: experiment matrix configs
- `docs/`: methodology notes
- `results/`: generated run artifacts

## Starter Experiment

The initial vertical slice contains one deterministic benchmark task:

- `atlas-manager`: answer who manages Project Atlas

It exposes the same underlying information via two tool surfaces:

- `low-level`: `list_documents` and `read_document`
- `high-level`: `find_project_manager`

This is intentionally simple. The point is to establish the evaluation harness, logging, and task/toolset separation before you add richer environments and larger experiment matrices.

The maze baseline follows the same principle: start with a deterministic environment and a known-good solver before layering in agent-controlled tool abstractions.
