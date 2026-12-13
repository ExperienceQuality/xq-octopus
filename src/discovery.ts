import { readdir } from "node:fs/promises"
import type { XQToolProvider } from "./type.ts"

const PROVIDERS_URL = new URL("./tools/", import.meta.url)

async function discoverProviders(): Promise<string[]> {
  const files = await readdir(PROVIDERS_URL)
  return files
    .filter((file) => !file.endsWith(".d.ts") && (file.endsWith(".ts") || file.endsWith(".js")))
    .map((file) => new URL(file, PROVIDERS_URL).href)
}

export async function loadProviders(): Promise<XQToolProvider[]> {
  const paths = await discoverProviders()

  const loaded = await Promise.all(
    paths.map(async (path) => {
      const mod = await import(path)
      return mod.default
    }),
  )

  return loaded.filter(
    (provider): provider is XQToolProvider =>
      typeof provider === "object" &&
      provider !== null &&
      typeof provider.provide === "function",
  )
}