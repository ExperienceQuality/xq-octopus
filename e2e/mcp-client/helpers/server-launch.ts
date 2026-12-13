import { join } from "node:path"

export type ServerLaunchSpec = {
  command: string
  args: string[]
  cwd: string
  env: Record<string, string>
}

/** Spawns the source MCP entry (same as `bun run start`). */
export function sourceServerLaunch(repoRoot: string): ServerLaunchSpec {
  return {
    command: process.execPath,
    args: [join(repoRoot, "src/bin/main.ts")],
    cwd: repoRoot,
    env: {
      ...process.env,
      XQ_TOOL_FILTER: "all",
    },
  }
}