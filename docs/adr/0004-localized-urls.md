# 0004 — English at `/`, Turkish at `/tr/`

- Status: Accepted (2026-12-06)

## Decision

English is the default at `/`; Turkish lives at `/tr/`. Each page has its own canonical URL and
`hreflang` links for `en`, `tr` and `x-default`. There is no automatic redirect based on browser
language; visitors switch explicitly, and the switch keeps the current section anchor.

## Alternatives considered

`/en/` + `/tr/` with a root redirect; a single URL with client-side translation (not indexable).
