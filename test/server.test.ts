import { expect, test } from "bun:test"
import { McpServer } from "@modelcontextprotocol/server"

import { createTools } from "../src/factory.ts"
import { createMcpServer } from "../src/server.ts"

test("createMcpServer returns an McpServer with the ping tool", async () => {
  const server = await createMcpServer()
  expect(server).toBeInstanceOf(McpServer)

  const tools = await createTools()
  expect(tools.map((tool) => tool.name)).toEqual(["ping"])

  const ping = tools[0]
  expect(ping).toBeDefined()
  expect(await ping!.handler({ message: "ai" })).toEqual({
    instruction: "server received your message: ai",
    response: { message: "ping ai" },
  })
})