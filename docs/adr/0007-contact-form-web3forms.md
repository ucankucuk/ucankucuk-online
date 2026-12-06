# 0007 — Web3Forms for the contact form

- Status: Accepted (2026-12-06)

## Decision

The static site posts the form directly to Web3Forms (free tier). Client-side validation, localized
states, a locked button while sending, success only after the provider confirms, and a `mailto:`
fallback on failure. hCaptcha protects against spam. Form fields never reach analytics or replay.

## Consequences

The free tier cannot restrict the access key to one domain; abuse can at worst cause spam e-mail, and the
key can be rotated.

## Alternatives considered

Formspree (lower free limit), Netlify Forms (ties hosting to Netlify).
