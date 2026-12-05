import fs from "node:fs"
import path from "node:path"
import { defineConfig } from "@playwright/test"

const PORT = Number(process.env.SMOKE_PORT || 3100)
const BASE_URL = process.env.BASE_URL || `http://127.0.0.1:${PORT}`
const hasBuild = fs.existsSync(path.join(process.cwd(), ".next", "BUILD_ID"))

export default defineConfig({
  testDir: "./tests",
  timeout: 30_000,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["github"]] : [["list"]],
  use: {
    baseURL: BASE_URL,
    trace: "retain-on-failure",
  },
  webServer: process.env.BASE_URL
    ? undefined
    : {
        command: hasBuild
          ? `npx next start -p ${PORT}`
          : `npm run build && npx next start -p ${PORT}`,
        url: BASE_URL,
        reuseExistingServer: false,
        timeout: 180_000,
      },
})
