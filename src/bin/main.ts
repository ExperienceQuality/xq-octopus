import { serveStdio } from "@modelcontextprotocol/server/stdio"

import { createMcpServer } from "../server.ts"

console.error("xq-mcp listening on stdio")
serveStdio(() => createMcpServer())