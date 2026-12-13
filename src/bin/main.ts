import { serveStdio } from '@modelcontextprotocol/server/stdio'

import { createMcpServer } from '../server.ts'
import { createTools } from '../factory.ts'
import type { ToolFilter } from '../type.ts'

const args = Bun.argv.slice(2)
console.error(`args::: ${JSON.stringify(args)}`)

const tools = [...(await createTools())]

function hasTag(tag: string): ToolFilter {
  return (item) => item.tags.includes(tag)
}

const filters: readonly ToolFilter[] = [hasTag('smoke')]
const eligibleTools = tools.filter((item) => filters.every((fn) => fn(item)))

serveStdio(() => {
  console.error('xq-mcp listening on stdio')
  return createMcpServer(eligibleTools)
})
