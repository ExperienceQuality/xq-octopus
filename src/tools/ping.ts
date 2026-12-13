import { z } from "zod"

import type { ToolDefinition, XQToolProvider } from "../type.ts"

class Ping implements XQToolProvider {
  provide(): ToolDefinition[] {
    return [
      {
        name: "ping",
        description: "Ping the server",
        inputSchema: z.object({
          message: z.string().describe("The message to ping the server"),
        }),
        handler: async (input: any) => ({
          instruction: `server received your message: ${input.message}`,
          response: { message: `ping ${input.message}` },
        }),
        tags: []
      },
    ]
  }
}

export default new Ping()