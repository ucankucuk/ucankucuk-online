# Changelog

## Unreleased

### Fixed

- Contact form: an error under each empty or invalid field (EN/TR, `aria-invalid` and
  `aria-describedby`), a stricter email check, and a visible status box for sending, success and
  failure.

### Added

- Full bilingual site replacing the temporary page: hero with profile photo, career map
  (Career Explorer React island: map and list views, order toggle, employer dialog), project cards
  with filters, about, technology stack with monochrome icons, education, contact form, PDF section.
- Contact form via Web3Forms with invisible bot protection (honeypot and time trap).
- Privacy notice (EN/TR) and consent banner; PostHog EU loads only after consent, without session
  recording.
- PDF CV generated at build time from the site data (`pnpm build:cv`); contact details from
  repository variables.
- Unit tests for career data integrity; browser tests for the new page, dialog, filters, consent
  and form validation.

### Changed

- The forbidden-content guard ignores SVG path data, which can look like phone numbers.
- Removed the temporary "circuits are still being soldered" page and its noindex tag.

### Earlier

- Project skeleton: Astro + React + TypeScript, pnpm, Biome, Vitest, Playwright + axe-core.
- Forbidden-content guard (private documents, phone numbers, secrets) as pre-commit hook and CI step.
- CI workflow with review screenshots; GitHub Pages deploy workflow.
- Temporary bilingual "circuits are still being soldered" page at `/` and `/tr/` (noindex).
- README and content notice.
