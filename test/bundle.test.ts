import { existsSync } from "node:fs"
import { join } from "node:path"

import { beforeAll, expect, test } from "bun:test"

beforeAll(() => {
  const result = Bun.spawnSync(["bun", "run", "build"], {
    cwd: process.cwd(),
    stdout: "inherit",
    stderr: "inherit",
  })
  expect(result.success).toBe(true)
  expect(existsSync(join(process.cwd(), "dist", "src", "bin", "main.js"))).toBe(true)
})

test(
  "compiled output starts without provider load errors",
  async () => {
    const entryPath = join(process.cwd(), "dist", "src", "bin", "main.js")

    const serverProcess = Bun.spawn([process.execPath, entryPath], {
      cwd: process.cwd(),
      stdin: "ignore",
      stdout: "ignore",
      stderr: "pipe",
    })

    try {
      const decoder = new TextDecoder()
      let stderr = ""
      const reader = serverProcess.stderr.getReader()

      const deadline = Date.now() + 3_000
      while (Date.now() < deadline) {
        const { done, value } = await reader.read()
        if (value) {
          stderr += decoder.decode(value)
        }
        if (stderr.includes("Failed to load providers")) {
          break
        }
        if (done) {
          break
        }
        if (stderr.includes("args:::")) {
          await Bun.sleep(250)
          break
        }
      }

      expect(stderr).toContain("args::: []")
      expect(stderr).not.toContain("Failed to load providers")
    } finally {
      serverProcess.kill()
      await serverProcess.exited
    }
  },
  180_000,
)