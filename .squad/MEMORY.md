# Squad Memory

This file holds canonical, human-readable knowledge for the repository. Update it during memory maintenance when durable conventions, architecture, or decisions are discovered.

## Repository map

*Add a concise map of the repository structure and important entry points.*

## Conventions

*Document repository-specific conventions: style, naming, build/test commands, etc.*

## Architecture

- `src/bin/main.ts` is the stdio entry point. It calls `createTools()`, filters
  definitions to the `smoke` tag, and passes the selected tools to
  `createMcpServer()`.
- Source-mode discovery scans `.ts` and `.js` files in `tools/` next to the
  running module (`src/tools` or `dist/src/tools`). `bun run build` is `tsc`;
  rebuild after adding publishable tools. Use `bun run start` for local iteration.
- `Ping` currently has no tags, so the `smoke` filter excludes it.

## Testing strategy

*Document how the repository is tested and which checks matter.*

## Lessons

*Summarize reusable lessons. Detailed structured records go in `.squad/memory/` as NDJSON.*
