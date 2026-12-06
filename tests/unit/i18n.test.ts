import { describe, expect, it } from "vitest";
import { alternatePath, locales, pathFor, ui } from "../../src/i18n/ui";

describe("i18n", () => {
  it("has the same keys in every locale", () => {
    const en = Object.keys(ui.en).sort();
    for (const l of locales) expect(Object.keys(ui[l]).sort()).toEqual(en);
  });
  it("has no empty strings", () => {
    for (const l of locales) for (const v of Object.values(ui[l])) expect(v.trim()).not.toBe("");
  });
  it("maps English to / and Turkish to /tr/ (ADR-0004)", () => {
    expect(pathFor("en")).toBe("/");
    expect(pathFor("tr")).toBe("/tr/");
    expect(alternatePath("en")).toBe("/tr/");
    expect(alternatePath("tr")).toBe("/");
  });
});
