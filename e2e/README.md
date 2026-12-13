# E2E harness for xq-octopus MCP

Two layers:

## Layer 0 — MCP client (`e2e/mcp-client/`)

Deterministic stdio tests using `@modelcontextprotocol/sdk`. No Cursor CLI.

```bash
bun run test:e2e
```

Spawns `src/bin/main.ts` with `XQ_TOOL_FILTER=all` so tools without the `smoke`
tag (e.g. `ping`) are registered.

## Layer 1 — Cursor CLI (`e2e/cursor-cli/`)

Uses project [`.cursor/mcp.json`](../.cursor/mcp.json) and the `agent` CLI.

Prerequisites: [Cursor CLI](https://cursor.com/docs/cli) installed (`agent` on PATH), logged in.

```bash
chmod +x e2e/cursor-cli/launch.sh e2e/cursor-cli/run-discovery.sh e2e/cursor-cli/run-headless.sh
bun run test:e2e:cursor
```

Discovery only (no model call):

```bash
./e2e/cursor-cli/run-discovery.sh
```

Optional headless agent prompt (uses API; slower):

```bash
./e2e/cursor-cli/run-headless.sh "$(cat e2e/cursor-cli/prompts/list-tools.txt)"
```

First run may require `agent mcp enable xq-octopus` or approving the server in the UI.

## Tool filter env

| `XQ_TOOL_FILTER` | Behavior |
| --- | --- |
| unset / `smoke` | Only tools with `smoke` tag (default production) |
| `all` / `*` / `none` | Every discovered tool |
| `tag1,tag2` | Tools matching every listed tag |

`.cursor/mcp.json` sets `XQ_TOOL_FILTER=all` for editor/CLI harness use.