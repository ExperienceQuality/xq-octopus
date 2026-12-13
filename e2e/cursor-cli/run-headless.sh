#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$ROOT"

if ! command -v agent >/dev/null 2>&1; then
  echo "error: Cursor CLI (agent) not on PATH" >&2
  exit 127
fi

PROMPT="${1:-Use the xq-octopus MCP server: list available tools and report their names only.}"

agent -p "$PROMPT" --approve-mcps --force