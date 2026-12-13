# MCP Architecture

This document describes the current implementation in this repository. It is an
architecture overview, not an ADR or a statement that every scaffolded path is
used by the running server.

## Runtime flow

The MCP host starts `bun run start`, which runs `src/bin/main.ts` through Bun and
loads the stdio adapter. The entry point discovers providers, applies its
`smoke` tag filter, creates an `McpServer` with the selected tools, and serves
requests over stdio.

```text
MCP host
  -> bun run start (`src/bin/main.ts`)
    -> src/factory.ts (`createTools`)
      -> src/discovery.ts (`loadProviders`)
        -> provider modules in `src/tools/`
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

`src/discovery.ts` scans the sibling `src/tools/` directory for `.ts` and `.js`
modules, imports them, and treats each module's default export as an
`XQToolProvider`. `src/factory.ts` calls discovery and flattens each provider's
definitions into a `ToolDefinition[]`; discovery errors are wrapped with a
`Failed to load providers` message.

The source entry point wires this discovery/factory path into the live server:
it scans the source `src/tools/` directory for `.ts` and `.js` providers at
startup. The `smoke` filter in `src/bin/main.ts` currently excludes `Ping`,
whose `tags` array is empty.

Use `bun run start` when provider files should be discovered dynamically. The
standalone executable created by `bun run build:native` has not been verified
for providers added after the build; the source invocation remains the supported
path for that workflow.

The package declares exercise- and routine-service client dependencies, but no
MCP source file currently imports them. Their use is outside the runtime flow
described here.

## Build output

`bun run build` compiles the TypeScript sources into JavaScript under `dist/`.
`bun run build:native` creates a standalone executable for macOS x64. For
runtime-added providers, use the source entry point with `bun run start`.

## Verification coverage

`test/server.test.ts` checks that `createMcpServer()` returns an `McpServer`,
that `createTools()` discovers the `ping` definition, and that the ping handler
returns the expected value. `test/source.test.ts` starts the source entry point
with an added provider and confirms its `provide()` method runs. The tests do not
exercise a client/server stdio session or assert that discovered tools are
registered on the server.