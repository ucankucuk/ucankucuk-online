# 0006 — GitHub Pages with a custom domain

- Status: Accepted (2026-12-06)

## Decision

Build and deploy with GitHub Actions to GitHub Pages, served at `ucankucuk.com` with enforced HTTPS.
The domain is verified on the owner's GitHub account.

## Consequences (accepted trade-offs)

- No custom HTTP response headers; a partial Content Security Policy can only be set with `<meta>`.
- No per-PR preview URLs; CI screenshots replace them.
- Analytics cannot be proxied through the site's own domain, so some ad-blocked visits will not be counted.

## Alternatives considered

Cloudflare Pages (headers, previews), Netlify (credit-based free tier pauses sites when credits run out).
