# Career Circuit — ucankucuk.com

Bilingual (English / Turkish) career portfolio of **Utku Can Küçük**, a backend-first software engineer
working in banking, payments and fintech. The site presents the career as a processor: a central core,
circuit traces and connected modules.

> **Status:** under construction. Only a temporary "circuits are still being soldered" page is
> published at [ucankucuk.com](https://ucankucuk.com). The full site is built in small, reviewed
> increments.

## Stack

| Area         | Choice                                                                                     |
| ------------ | ------------------------------------------------------------------------------------------ |
| Framework    | [Astro](https://astro.build) static output, React islands only where interaction is needed |
| Language     | TypeScript (strict)                                                                        |
| Styling      | Plain CSS with design tokens, self-hosted IBM Plex Sans                                    |
| Languages    | English at `/`, Turkish at `/tr/`, no automatic redirect                                   |
| Hosting      | GitHub Pages + custom domain, deployed by GitHub Actions                                   |
| Contact form | Web3Forms (external, free tier)                                                            |
| Analytics    | PostHog EU Cloud, loaded only after consent                                                |
| Quality      | Biome, Vitest, Playwright + axe-core                                                       |

## Getting started

Requirements: Node.js (version in `.nvmrc`) and pnpm (version in `package.json`).

```bash
pnpm install          # also enables the pre-commit guard (.githooks)
pnpm dev              # http://localhost:4321
pnpm build && pnpm preview
```

## Quality checks

| Command           | What it does                                                                          |
| ----------------- | ------------------------------------------------------------------------------------- |
| `pnpm guard`      | Fails if tracked files contain private documents, phone numbers or secret-like tokens |
| `pnpm guard:dist` | Same scan over the build output                                                       |
| `pnpm lint`       | Biome lint and format check                                                           |
| `pnpm check`      | Astro and TypeScript type check                                                       |
| `pnpm test`       | Unit tests (Vitest)                                                                   |
| `pnpm test:e2e`   | Browser and accessibility tests (Playwright + axe-core, desktop and mobile)           |

CI runs all of them on every pull request and uploads review screenshots
(GitHub Pages has no per-PR preview URLs). Merges to `main` deploy to GitHub Pages.

## Privacy and content rules

- No phone number anywhere: site, PDF or repository.
- No private credentials, confidential client material or unapproved personal data.
- Career facts are never invented; placeholder data is clearly labelled and never published.
- Analytics stays off until the visitor consents; form contents never reach analytics.

## License

Source code: [Apache-2.0](LICENSE). Personal content, photos, the CV/portfolio PDF and third-party
logos are **not** covered by that license; see [CONTENT-NOTICE.md](CONTENT-NOTICE.md).
Fonts: IBM Plex, SIL Open Font License 1.1.
