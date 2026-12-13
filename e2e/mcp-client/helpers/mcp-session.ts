import { Client } from "@modelcontextprotocol/sdk/client/index.js"
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js"

import type { ServerLaunchSpec } from "./server-launch.ts"

export async function withMcpClient<T>(
  spec: ServerLaunchSpec,
  run: (client: Client) => Promise<T>,
): Promise<T> {
  const transport = new StdioClientTransport({
    command: spec.command,
    args: spec.args,
    cwd: spec.cwd,
    env: spec.env,
    stderr: "pipe",
  })

  const client = new Client({ name: "xq-octopus-e2e", version: "1.0.0" })
  await client.connect(transport)

  try {
    return await run(client)
  } finally {
    await client.close()
    await transport.close()
  }
}