# 0005 — Motion with CSS + SVG, no animation library

- Status: Accepted (2026-12-06)

## Decision

Traces are drawn with SVG `stroke-dashoffset` (`pathLength="1"`). Only `stroke-dashoffset`, `opacity`
and `transform` animate. Ambient motion pauses off-screen and in hidden tabs, and every animation stops
under `prefers-reduced-motion: reduce`. Content and navigation never depend on animation.

## Alternatives considered

Motion (motion.dev), GSAP.
