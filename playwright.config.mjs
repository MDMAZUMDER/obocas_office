import { defineConfig, devices } from "@playwright/test";
export default defineConfig({
  testDir: "mobile",
  timeout: 30000,
  workers: 3,
  fullyParallel: true,
  use: {
    baseURL: "https://obocas.test",
    actionTimeout: 20000,
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "Android",
      use: {
        ...devices["Pixel 7"],
        browserName: "chromium",
        viewport: { width: 360, height: 740 },
        launchOptions: { executablePath: process.env.CHROMIUM_PATH },
      },
    },
    {
      name: "iPhone",
      use: {
        ...devices["iPhone 13"],
        browserName: "webkit",
        viewport: { width: 390, height: 844 },
        launchOptions: { executablePath: process.env.WEBKIT_PATH },
      },
    },
  ],
});
