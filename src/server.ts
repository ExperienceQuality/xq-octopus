import { McpServer } from "@modelcontextprotocol/server"

import { HANDLER_OUTPUT_SCHEMA } from "./type.ts"
import Ping from "./tools/ping.ts"
import { serverInfo } from "./variables.ts"

export function createMcpServer(): McpServer {
  const server = new McpServer({
    name: serverInfo.name,
    version: serverInfo.version,
  })

  const tools = Ping.provide()
  tools.forEach((tool) => {
    server.registerTool(
      tool.name,
      {
        title: tool.name,
        description: tool.description,
        inputSchema: tool.inputSchema,
        outputSchema: HANDLER_OUTPUT_SCHEMA,
      },
      async (input: any) => {
        const result = await tool.handler(input)
        return {
          content: [{ type: "text" as const, text: JSON.stringify(result) }],
          structuredContent: result,
        }
      },
    )
  })

  return server
}