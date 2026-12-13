# MCP Architecture

This document describes the current implementation in this repository. It is an
architecture overview, not an ADR or a statement that every scaffolded path is
used by the running server.

## Runtime flow

The MCP host starts either `bun run start` (`src/bin/main.ts`) or the compiled
`dist/src/bin/main.js` from `bun run build`. Both paths load the stdio adapter.
The entry point discovers providers, applies its `smoke` tag filter, creates an
`McpServer` with the selected tools, and serves requests over stdio.

```text
MCP host
  -> bun run start OR dist/src/bin/main.js
    -> src/factory.ts (`createTools`)
      -> src/discovery.ts (`loadProviders`)
        -> provider modules in `src/tools/` or `dist/src/tools/`
    -> smoke tag filter
    -> src/server.ts (`createMcpServer`)
      -> McpServer.registerTool(...)
        -> tool handler
          -> MCP text content + structured content
```

`src/bin/main.ts` writes startup diagnostics to stderr, keeping stdout available
for the stdio protocol.

## Server and tool contract

`src/server.ts` creates an `McpServer` using the name and version in
`src/variables.ts` (`xq-mcp`, `1.0.6`). For each supplied definition, it
registers the definition's name, description, and Zod input schema, along with
the shared output schema from `src/type.ts`.

A provider implements `XQToolProvider.provide()` and returns one or more
`ToolDefinition` values. A definition contains a name, description, Zod object
input schema, asynchronous handler, and `tags` array. The handler output is
shaped as `{ instruction: string, response?: Record<string, any> }` according
to `HANDLER_OUTPUT_SCHEMA`.

The registered handler wraps that value in the MCP result as both a text content
item (JSON-serialized) and `structuredContent`. The `ping` tool is the current
example provider and returns a message in each field of the output contract.

## Provider discovery and current wiring

`src/discovery.ts` scans the sibling `tools/` directory for `.ts` and `.js`
modules (relative to the running module), imports them, and treats each
module's default export as an `XQToolProvider` when it implements `provide()`.
`src/factory.ts` calls discovery and flattens each provider's definitions into a
`ToolDefinition[]`; discovery errors are wrapped with a `Failed to load providers`
message.

In **development**, add files under `src/tools/` and restart `bun run start`.

In **shipping**, `tsc` emits the same tree under `dist/src/`; discovery scans
`dist/src/tools/` when running `dist/src/bin/main.js`. Rebuild after adding or
changing providers, then restart the MCP host.

The `smoke` filter in `src/bin/main.ts` currently excludes `Ping`, whose `tags`
array is empty.

The package declares exercise- and routine-service client dependencies, but no
MCP source file currently imports them. Their use is outside the runtime flow
described here.

## Build output

`bun run build` runs `tsc -p tsconfig.build.json`, writing JavaScript under
`dist/` while preserving paths under `src/`. The npm `bin` points at
`dist/src/bin/main.js`.

## Verification coverage

`test/server.test.ts` checks that `createMcpServer()` returns an `McpServer`,
that `createTools()` discovers the `ping` definition, and that the ping handler
returns the expected value. `test/source.test.ts` starts the source entry point
with an added provider and confirms its `provide()` method runs.
`test/bundle.test.ts` runs `tsc` and asserts the compiled entry starts without
provider load errors. `e2e/mcp-client/smoke.test.ts` drives a real MCP client
over stdio (`listTools`, `callTool`). `e2e/cursor-cli/` documents Cursor CLI
discovery via `agent mcp list-tools`. See `e2e/README.md`.