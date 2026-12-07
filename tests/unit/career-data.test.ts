import { describe, expect, it } from "vitest";
import career from "../../src/data/career.json";
import icons from "../../src/data/icons.json";
import stack from "../../src/data/stack.json";
import { ui } from "../../src/i18n/ui";

const ym = /^\d{4}-(0[1-9]|1[0-2])$/;

describe("career data", () => {
  it("has employers with valid dates and bilingual text", () => {
    for (const e of career.employers) {
      expect(e.from).toMatch(ym);
      if (e.to) expect(e.to >= e.from).toBe(true);
      expect(career.industries).toHaveProperty(e.ind);
      for (const r of e.roles) {
        expect(r.t.en && r.t.tr).toBeTruthy();
        expect(r.from).toMatch(ym);
      }
      for (const w of e.work ?? []) {
        expect(w.n.en && w.n.tr).toBeTruthy();
        if (w.b) expect(w.b.en.length).toBe(w.b.tr.length);
      }
    }
  });

  it("has projects that point at existing work sections", () => {
    const ids = new Set<string>();
    for (const p of career.projects) {
      expect(ids.has(p.id)).toBe(false);
      ids.add(p.id);
      const e = career.employers.find((x) => x.id === p.emp);
      expect(e, p.id).toBeDefined();
      expect(p.w.length).toBeGreaterThan(0);
      for (const i of p.w) expect(e?.work?.[i], `${p.id} w[${i}]`).toBeDefined();
      expect(career.industries).toHaveProperty(p.ind);
    }
  });

  it("labels every stack group in both languages", () => {
    for (const g of stack) {
      expect(ui.en).toHaveProperty(g.key);
      expect(ui.tr).toHaveProperty(g.key);
    }
  });

  it("has only icons for items on the page", () => {
    const items = new Set(stack.flatMap((g) => g.items));
    for (const name of Object.keys(icons)) expect(items.has(name), name).toBe(true);
  });
});
