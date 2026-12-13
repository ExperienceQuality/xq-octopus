#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$ROOT"

if ! command -v agent >/dev/null 2>&1; then
  echo "error: Cursor CLI (agent) not on PATH" >&2
  exit 127
fi

echo "MCP servers (project .cursor/mcp.json):"
agent mcp list

echo ""
echo "Tools for xq-octopus:"
agent mcp list-tools xq-octopus