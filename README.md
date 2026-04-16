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
   ```

4. Run the initial toy experiment:

   ```bash
   npm run eval -- --task atlas-manager --toolset low-level
   npm run eval -- --task atlas-manager --toolset high-level
   ```

Each run writes a JSON artifact to `results/runs/`.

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

Implementation detail: Portkey is wired in as a custom `pi-ai` model object using the existing `openai-completions` adapter, not as a separate transport stack. That keeps the `pi-agent-core` loop unchanged while letting this repo target your gateway URL and API key.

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
