import { join } from "node:path"

import { expect, test } from "bun:test"

import { withMcpClient } from "./helpers/mcp-session.ts"
import { sourceServerLaunch } from "./helpers/server-launch.ts"

const repoRoot = join(import.meta.dir, "..", "..")

test(
  "MCP stdio lists and calls ping",
  async () => {
    await withMcpClient(sourceServerLaunch(repoRoot), async (client) => {
      const { tools } = await client.listTools()
      const names = tools.map((tool) => tool.name)
      expect(names).toContain("ping")

      const result = await client.callTool({
        name: "ping",
        arguments: { message: "e2e" },
      })

      expect(result.isError).not.toBe(true)
      const content = Array.isArray(result.content) ? result.content : []
      const text = content.find(
        (part): part is { type: "text"; text: string } =>
          typeof part === "object" &&
          part !== null &&
          "type" in part &&
          part.type === "text" &&
          "text" in part &&
          typeof part.text === "string",
      )
      expect(text?.text).toContain("e2e")
    })
  },
  60_000,
)