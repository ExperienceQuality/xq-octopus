import { loadProviders } from "./discovery.ts"
import type { ToolDefinition, XQToolProvider } from "./type.ts"

export async function createTools(): Promise<ToolDefinition[]> {
  let providers: XQToolProvider[] = []

  try {
    providers = await loadProviders()
  } catch (error: unknown) {
    throw new Error(
      `Failed to load providers: ${error instanceof Error ? error.message : String(error)}`,
    )
  }

  return providers.flatMap((provider) => provider.provide())
}