# 0008 — PostHog EU Cloud after consent

- Status: Accepted (2026-12-06); privacy notice text pending

## Decision

PostHog EU Cloud (free tier) provides heatmaps, session replay, custom events and the private dashboard.
The script is not loaded at all until the visitor consents; declining or withdrawing stops tracking
without affecting the site. Autocapture is off; only the documented events are sent. Inputs are masked
and the contact area is excluded from recordings. Development and preview traffic is excluded.

## Alternatives considered

Microsoft Clarity (no region choice, weaker custom events), Plausible / Umami / Cloudflare Web Analytics
(no heatmaps or replay).
