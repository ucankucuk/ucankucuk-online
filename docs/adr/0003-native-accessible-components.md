# 0003 — Native HTML elements instead of a component library

- Status: Accepted (2026-12-06)

## Decision

Use `<dialog>` with `showModal()`, `<select>`, and buttons with `aria-expanded` / `aria-pressed`, plus
small helpers for focus return and scroll locking. Verify with Playwright and axe-core. If a serious
accessibility gap appears, only that component may move to React Aria Components.

## Alternatives considered

React Aria Components, Base UI, Radix Primitives.
