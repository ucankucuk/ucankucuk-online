import { describe, expect, it } from "vitest";
import { checkPath, checkText } from "../../scripts/check-forbidden.mjs";

describe("checkPath", () => {
  it.each([
    "CLAUDE.md",
    "private-docs/PRD.md",
    ".claude/skills/x.md",
    ".mcp.json",
    ".env",
    ".env.local",
  ])("rejects %s", (p) => expect(checkPath(p)).not.toBeNull());
  it.each(["README.md", "src/pages/index.astro", ".env.example", "docs/adr/0001-x.md"])(
    "allows %s",
    (p) => expect(checkPath(p)).toBeNull(),
  );
});

describe("checkText", () => {
  it.each(["Call +90 532 123 45 67", "0532 123 45 67", '<a href="tel:+905321234567">'])(
    "flags phone number in %s",
    (s) => expect(checkText(s).length).toBeGreaterThan(0),
  );
  it.each(["2022 — 2024", "version 7.4.14", "IBM Plex Sans 400", "#070A12"])(
    "does not flag %s",
    (s) => expect(checkText(s)).toEqual([]),
  );
  it("ignores SVG path data but still checks the text around it", () => {
    expect(checkText('<path d="M14.557.753 12.94 0c-1.804 1.0 0532 123 45 67"/>')).toEqual([]);
    expect(checkText('<path d="M0 0"/> 0532 123 45 67').length).toBeGreaterThan(0);
    expect(checkText('{"Java": "M14.557.753 12.94 0c-1.804 1.0 0532 123 45 67"}')).toEqual([]);
    expect(checkText('{"phone": "0532 123 45 67"}').length).toBeGreaterThan(0);
  });
  it("flags secret-looking tokens", () => {
    expect(checkText(`ghp_${"a".repeat(36)}`).length).toBeGreaterThan(0);
    expect(checkText("-----BEGIN RSA PRIVATE KEY-----").length).toBeGreaterThan(0);
  });
});
