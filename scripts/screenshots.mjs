#!/usr/bin/env node
/** Captures review screenshots of the built site (replaces per-PR preview URLs on GitHub Pages). */
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";

const routes = [
  ["en", "/"],
  ["tr", "/tr/"],
];
const viewports = [
  ["desktop", { width: 1440, height: 900 }],
  ["mobile", { width: 390, height: 844 }],
];

mkdirSync("screenshots", { recursive: true });
const server = spawn("pnpm", ["preview", "--port", "4322", "--ignore-lock"], { stdio: "ignore" });
await new Promise((r) => setTimeout(r, 2500));
const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH || undefined,
});
try {
  for (const [vpName, viewport] of viewports) {
    const page = await browser.newPage({ viewport, deviceScaleFactor: 2 });
    // Keep the consent banner out of review screenshots.
    await page.addInitScript(() => localStorage.setItem("cc-consent", "no"));
    for (const [name, path] of routes) {
      await page.goto(`http://localhost:4322${path}`);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.screenshot({ path: `screenshots/${name}-${vpName}.png`, fullPage: true });
    }
    await page.close();
  }
  console.log("✔ screenshots written to screenshots/");
} finally {
  await browser.close();
  server.kill();
}
