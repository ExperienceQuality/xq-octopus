#!/usr/bin/env bun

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

function toolFiltersFromEnv(): readonly ToolFilter[] {
  const raw = process.env.XQ_TOOL_FILTER?.trim()
  if (!raw || raw === 'smoke') {
    return [hasTag('smoke')]
  }
  if (raw === 'all' || raw === '*' || raw.toLowerCase() === 'none') {
    return []
  }
  return raw
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean)
    .map(hasTag)
}

const filters = toolFiltersFromEnv()
const eligibleTools =
  filters.length === 0
    ? tools
    : tools.filter((item) => filters.every((fn) => fn(item)))

serveStdio(() => {
  console.error('xq-mcp listening on stdio')
  return createMcpServer(eligibleTools)
})
