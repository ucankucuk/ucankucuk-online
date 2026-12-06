# 0002 — Astro with React islands

- Status: Accepted (2026-12-06)

## Context

A mostly static, bilingual, SEO-sensitive single page with three interactive areas: the career map with
employer dialog and project filters, the contact form, and the consent banner. Lighthouse 95+ is a target.

## Decision

Astro generates static HTML. React runs only in islands. The career map, employer dialog and projects
form one island ("Career Explorer") because the dialog must reveal a project even when filters hide it.

## Alternatives considered

- Next.js static export: hydrates the whole page; i18n routing must be built by hand.
- React + Vite SPA: needs a separate pre-rendering, hreflang and sitemap layer for SEO.
