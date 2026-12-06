# 0001 — Repository, tooling and review workflow

- Status: Accepted (2026-12-06)

## Context

The source is public. Product documents and personal working notes must never be published, and the
owner reviews every change.

## Decision

- Every increment lands through a pull request from a feature branch; the owner reviews and merges.
- pnpm, TypeScript strict, Biome (lint + format), Vitest (unit), Playwright + axe-core (browser and
  accessibility, desktop and mobile).
- Three layers keep private material out: `.gitignore`, a pre-commit hook and a CI scan
  (`scripts/check-forbidden.mjs`) that also rejects phone numbers and secret-like tokens, in both the
  repository and the build output.
- CI uploads screenshots for review because GitHub Pages has no per-PR preview URLs.

## Alternatives considered

npm; ESLint + Prettier; keeping the repository in a separate folder from local documents.
