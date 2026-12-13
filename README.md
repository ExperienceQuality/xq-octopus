# xq-octopus

`xq-octopus` is an MCP server that communicates with MCP hosts over stdio.

## Setup

```bash
bun install
```

## Run

```bash
bun run start
```

Configure your MCP host to launch `bun run start` from the repository root.
This source invocation scans `src/tools` when the server starts, so use it when
providers need to be added or updated without rebuilding.

## Checks

```bash
bun run test
bun run typecheck
bun run build
```

The build compiles JavaScript into `dist/`.

## Local macOS executable

On an Intel Mac, run `bun run build:native` to create `dist/xq-octopus`. The
script applies a local ad-hoc code signature and removes the quarantine flag
inherited from the Bun installer so this locally built MCP server can run. This
is not a distribution signature; binaries shared with other Macs must be signed
with a Developer ID Application certificate and notarized.

The compiled executable is not verified for loading provider files added after
the build. Use `bun run start` for dynamic provider discovery. The executable is
an stdio server, not a GUI application.

## Architecture

See [ARCHITECTURE.md](./ARCHITECTURE.md) for the runtime flow and tool-provider contract.
