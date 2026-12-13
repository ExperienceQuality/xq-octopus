# Squad Memory

This file holds canonical, human-readable knowledge for the repository. Update it during memory maintenance when durable conventions, architecture, or decisions are discovered.

## Repository map

*Add a concise map of the repository structure and important entry points.*

## Conventions

*Document repository-specific conventions: style, naming, build/test commands, etc.*

## Architecture

- The MCP runtime flow and provider boundary are documented in
  `packages/mcp/ARCHITECTURE.md`. `createMcpServer()` currently registers `Ping`
  directly; the separate dynamic discovery/factory path is not wired into the
  live server.

## Testing strategy

*Document how the repository is tested and which checks matter.*

## Lessons

*Summarize reusable lessons. Detailed structured records go in `.squad/memory/` as NDJSON.*
