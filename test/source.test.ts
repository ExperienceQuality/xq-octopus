import { cpSync, existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { join } from "node:path"

import { expect, test } from "bun:test"

test(
  "source invocation dynamically loads providers added after setup",
  async () => {
    const tempDir = mkdtempSync(join(process.cwd(), "dist", "xq-octopus-source-test-"))
    const sourceDir = join(tempDir, "src")
    const markerPath = join(tempDir, "runtime-provider-loaded")

    try {
      cpSync(join(process.cwd(), "src"), sourceDir, { recursive: true })
      writeFileSync(
        join(sourceDir, "tools", "runtime-provider.js"),
        `import { writeFileSync } from "node:fs"

export default {
  provide() {
    if (process.env.XQ_SOURCE_TEST_MARKER) {
      writeFileSync(process.env.XQ_SOURCE_TEST_MARKER, "loaded")
    }
    return []
  },
}`,
      )

      const serverProcess = Bun.spawn([process.execPath, join(sourceDir, "bin", "main.ts")], {
        cwd: process.cwd(),
        env: { ...process.env, XQ_SOURCE_TEST_MARKER: markerPath },
        stdin: "ignore",
        stdout: "ignore",
        stderr: "ignore",
      })
      try {
        const deadline = Date.now() + 3_000
        while (!existsSync(markerPath) && Date.now() < deadline) {
          await Bun.sleep(25)
        }

        expect(existsSync(markerPath)).toBe(true)
      } finally {
        serverProcess.kill()
        await serverProcess.exited
      }
    } finally {
      rmSync(tempDir, { recursive: true, force: true })
    }
  },
  180_000,
)
