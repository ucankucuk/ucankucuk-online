#!/usr/bin/env node
/**
 * Guard against publishing private or sensitive material.
 *
 *   node scripts/check-forbidden.mjs            # all files tracked by git
 *   node scripts/check-forbidden.mjs --staged   # files staged for commit (pre-commit hook)
 *   node scripts/check-forbidden.mjs --dist     # every text file in the build output
 *
 * Fails when it finds: private document paths, phone numbers, or secret-looking tokens.
 */
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

export const FORBIDDEN_PATHS = [
  /^CLAUDE(\.local)?\.md$/i,
  /(^|\/)private-docs\//i,
  /^\.claude\//,
  /^\.mcp\.json$/,
  /(^|\/)\.env(\..+)?$/,
];

/** Paths allowed despite matching above (e.g. documented examples). */
const ALLOWED_PATHS = [/(^|\/)\.env\.example$/];

/**
 * Phone numbers are not allowed anywhere (FR-11). Patterns aim at real numbers,
 * not at years, versions or IDs: international "+<country> ..." numbers and
 * Turkish mobile/landline formats.
 */
export const PHONE_PATTERNS = [
  /\+\d{1,3}[\s.-]?\(?\d{2,4}\)?[\s.-]?\d{3}[\s.-]?\d{2}[\s.-]?\d{2,4}\b/,
  /\b0?5\d{2}[\s.-]\d{3}[\s.-]\d{2}[\s.-]\d{2}\b/,
  /\btel:\+?\d/i,
];

export const SECRET_PATTERNS = [
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  /\bgh[pousr]_[A-Za-z0-9]{30,}\b/,
  /\bgithub_pat_[A-Za-z0-9_]{40,}\b/,
  /\bAKIA[0-9A-Z]{16}\b/,
  /\bsk-[A-Za-z0-9_-]{32,}\b/,
  /\bxox[abprs]-[A-Za-z0-9-]{10,}\b/,
];

const TEXT_EXT = /\.(astro|[cm]?[jt]sx?|json|md|mdx|ya?ml|html|css|svg|txt|xml|webmanifest|toml)$/i;
const SKIP = [
  /^pnpm-lock\.yaml$/,
  /^node_modules\//,
  /^scripts\/check-forbidden\.mjs$/,
  /^tests\/unit\/check-forbidden\.test\.ts$/,
];

export function checkPath(path) {
  if (ALLOWED_PATHS.some((re) => re.test(path))) return null;
  return FORBIDDEN_PATHS.some((re) => re.test(path)) ? "private or secret file path" : null;
}

/**
 * SVG path data (d="M..." in markup, or a JSON string value that is only path data) is long runs
 * of numbers that can look like phone numbers.
 */
const SVG_PATH_DATA = /(\sd=|:\s*)"[Mm][MmLlHhVvCcSsQqTtAaZz0-9\s.,-]*"/g;

export function checkText(text) {
  const problems = [];
  const scrubbed = text.replace(SVG_PATH_DATA, '$1""');
  for (const re of PHONE_PATTERNS)
    if (re.test(scrubbed)) problems.push(`phone-like number (${re})`);
  for (const re of SECRET_PATTERNS) if (re.test(text)) problems.push(`secret-like token (${re})`);
  return problems;
}

function git(args) {
  return execFileSync("git", args, { encoding: "utf8" }).split("\n").filter(Boolean);
}

function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

function main() {
  const mode = process.argv[2] ?? "--tracked";
  let files;
  if (mode === "--staged") files = git(["diff", "--cached", "--name-only", "--diff-filter=ACMR"]);
  else if (mode === "--dist") files = walk("dist").map((f) => relative(".", f));
  else files = git(["ls-files"]);

  const failures = [];
  for (const file of files) {
    if (mode !== "--dist") {
      const reason = checkPath(file);
      if (reason) failures.push(`${file}: ${reason}`);
    }
    if (SKIP.some((re) => re.test(file)) || !TEXT_EXT.test(file)) continue;
    let text;
    try {
      text = readFileSync(file, "utf8");
    } catch {
      continue;
    }
    for (const problem of checkText(text)) failures.push(`${file}: ${problem}`);
  }

  if (failures.length) {
    console.error(
      `✖ check-forbidden found problems:\n${failures.map((f) => `  - ${f}`).join("\n")}`,
    );
    process.exit(1);
  }
  console.log(`✔ check-forbidden: ${files.length} file(s) clean (${mode})`);
}

if (import.meta.url === `file://${process.argv[1]}`) main();
