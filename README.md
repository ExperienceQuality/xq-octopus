# xq-octopus

`xq-octopus` is an MCP server that communicates with MCP hosts over stdio.

## Setup

```bash
bun install
```

## Run

**Development:**

```bash
bun run start
```

Scans `src/tools` when the process starts. Add or change provider files under
`src/tools/`, then restart the process (no separate publish step).

**Compiled output** (after `bun run build`):

```bash
bun run start:built
```

Configure your MCP host to launch `bun run start` from the repository root for
local work, or `bun ./dist/src/bin/main.js` / the `xq-octopus` bin after build.

## Checks

```bash
bun run test
bun run test:e2e
bun run typecheck
bun run build
```

MCP wire-protocol e2e and Cursor CLI harness: see [e2e/README.md](./e2e/README.md).

`bun run build` compiles TypeScript into `dist/` with the same layout as `src/`.
Provider modules land under `dist/src/tools/` so runtime discovery still works.

## npm package

The package ships `dist/src/`. After adding tools under `src/tools/`, run
`bun run build` before publish or pack.

## Architecture

See [ARCHITECTURE.md](./ARCHITECTURE.md) for the runtime flow and tool-provider contract.