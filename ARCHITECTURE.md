# MCP Architecture

This document describes the current implementation in this repository. It is an
architecture overview, not an ADR or a statement that every scaffolded path is
used by the running server.

## Runtime flow

The MCP host starts the package entry point, which loads the stdio adapter. The
adapter creates an `McpServer`, registers tools, and serves requests over stdio.

```text
MCP host
  -> src/bin/main.ts (`serveStdio`)
    -> src/server.ts (`createMcpServer`)
      -> Ping.provide()
        -> McpServer.registerTool(...)
          -> tool handler
            -> MCP text content + structured content
```

`index.ts` imports `src/bin/main.ts`. The adapter writes its startup message to
stderr, keeping stdout available for the stdio protocol.

## Server and tool contract

`src/server.ts` creates an `McpServer` using the name and version in
`src/variables.ts` (`xq-mcp`, `1.0.6`). For each definition returned by
`Ping.provide()`, it registers the definition's name, description, and Zod input
schema, along with the shared output schema from `src/type.ts`.

A provider implements `XQToolProvider.provide()` and returns one or more
`ToolDefinition` values. A definition contains a name, description, Zod object
input schema, and asynchronous handler; `tag` is optional. The handler output is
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

This discovery/factory path is **not wired into the live server**: `createMcpServer()`
imports and invokes `Ping` directly instead of calling `createTools()`. The
factory is exercised by the current test, but production registration is
hard-coded to `Ping`. Consequently, adding a provider file alone does not make
its tools available from the running MCP server; the server's registration path
would also need to use that provider or the factory.

The package declares exercise- and routine-service client dependencies, but no
MCP source file currently imports them. Their use is outside the runtime flow
described here.

## Build output

`bun run build` compiles the TypeScript sources into JavaScript under `dist/`.
It does not create a standalone executable; run the server with `bun run start`.

## Verification coverage

`test/server.test.ts` checks that `createMcpServer()` returns an `McpServer`,
that `createTools()` discovers the `ping` definition, and that the ping handler
returns the expected value. It does not exercise a client/server stdio session
or assert that tools discovered by `createTools()` are registered on the server.