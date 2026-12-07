#!/usr/bin/env node
/**
 * Generates the print CV (light "print" theme, A4) as PDF from the same data as the site.
 *
 *   node scripts/build-cv.mjs   ->  dist/cv/utku-can-kucuk-cv-en.pdf, dist/cv/utku-can-kucuk-cv-tr.pdf
 *
 * Contact details that must not live in the repository are read from the environment:
 *   CV_EMAIL  email address printed in the CV header
 *   CV_PHONE  phone number printed in the CV header (e.g. "+90 ...")
 * When they are missing the CV is still built, without those lines, and a warning is printed.
 * Fonts are the self-hosted IBM Plex Sans files, embedded; nothing is fetched from the network.
 */
import { mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import career from "../src/data/career.json" with { type: "json" };
import stack from "../src/data/stack.json" with { type: "json" };
import { ui } from "../src/i18n/ui.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "dist", "cv");

const PDF = {
  en: {
    exp: "Experience",
    skills: "Technology",
    edu: "Education",
    tech: "Technologies",
    now: "Present",
  },
  tr: {
    exp: "Deneyim",
    skills: "Teknolojiler",
    edu: "Eğitim",
    tech: "Teknolojiler",
    now: "Günümüz",
  },
};

const esc = (s) =>
  String(s).replace(
    /[&<>"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
  );

function fontFaces() {
  const dir = join(root, "node_modules", "@fontsource", "ibm-plex-sans");
  return ["latin", "latin-ext"]
    .flatMap((sub) => [400, 500, 600].map((w) => `${sub}-${w}.css`))
    .map((f) =>
      readFileSync(join(dir, f), "utf8")
        .replace(/,\s*url\([^)]+\.woff\) format\('woff'\)/g, "")
        .replace(/url\(\.\/files\/([^)]+\.woff2)\)/g, (_, file) => {
          const b64 = readFileSync(join(dir, "files", file)).toString("base64");
          return `url(data:font/woff2;base64,${b64})`;
        }),
    )
    .join("\n");
}

function contactLines() {
  const email = process.env.CV_EMAIL?.trim();
  const phone = process.env.CV_PHONE?.trim();
  if (!email || !phone) {
    console.warn("::warning::CV_EMAIL or CV_PHONE is not set; the PDF CV is built without them.");
  }
  return [
    email && `<a href="mailto:${esc(email)}">${esc(email)}</a>`,
    phone && `<a href="tel:${esc(phone.replace(/[^\d+]/g, ""))}">${esc(phone)}</a>`,
    `<a href="https://ucankucuk.com">ucankucuk.com</a>`,
    `<a href="https://www.linkedin.com/in/ucankucuk/">linkedin.com/in/ucankucuk</a>`,
    `<a href="https://github.com/ucankucuk">github.com/ucankucuk</a>`,
  ]
    .filter(Boolean)
    .join("<br>");
}

function html(lang, fonts, contact, photo) {
  const u = ui[lang];
  const p = PDF[lang];
  const tx = (o) => (o && typeof o === "object" ? o[lang] : o);
  const months = u.months.split(" ");
  const ym = (v) => {
    if (!v) return p.now;
    const [y, m] = v.split("-");
    return `${months[Number(m) - 1]} ${y}`;
  };
  const emps = career.employers.slice().sort((a, b) => b.from.localeCompare(a.from));
  const exp = emps
    .map(
      (e) => `
    <section class="job">
      <header><h3>${esc(e.name)}</h3><span class="when">${ym(e.from)} — ${ym(e.to)}</span></header>
      ${e.roles.map((r) => `<p class="role">${esc(tx(r.t))}${e.roles.length > 1 ? ` <span class="muted">· ${ym(r.from)} — ${ym(r.to)}${r.promo ? ` · ${u.promoted}` : ""}</span>` : ""}</p>`).join("")}
      <p class="meta">${[tx(e.place), e.roles[0].sub ? tx(e.roles[0].sub) : "", e.team ? `${u["m.team"]}: ${tx(e.team)}` : ""].filter(Boolean).map(esc).join(" · ")}</p>
      ${(e.work || [])
        .map(
          (w) =>
            `<div class="work"><p><b>${esc(tx(w.n))}</b>${w.s ? ` · ${esc(tx(w.s))}` : ""}</p>${
              w.b
                ? `<ul>${tx(w.b)
                    .map((x) => `<li>${esc(x)}</li>`)
                    .join("")}</ul>`
                : ""
            }</div>`,
        )
        .join("")}
      <p class="tech"><span class="muted">${p.tech}:</span> ${e.tech.map(esc).join(", ")}</p>
    </section>`,
    )
    .join("");
  const skills = stack
    .map((g) => `<div><dt>${esc(u[g.key])}</dt><dd>${esc(g.items.join(", "))}</dd></div>`)
    .join("");
  return `<!DOCTYPE html><html lang="${lang}"><head><meta charset="utf-8"><title>Utku Can Küçük · CV</title>
<style>
${fonts}
@page{size:A4;margin:14mm 15mm 14mm}
:root{--ink:#111418;--ink-2:#2E333A;--muted:#5A626D;--line:#E2E5E9;--trace:#1D3F8F}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:'IBM Plex Sans',sans-serif;color:var(--ink-2);font-size:9.3pt;line-height:1.42;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.top{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;padding-bottom:10px;border-bottom:2px solid var(--trace)}
h1{font-size:22pt;line-height:1.05;color:var(--ink);font-weight:600;letter-spacing:-.01em}
.top .role{color:var(--trace);font-weight:500;font-size:10.5pt;margin-top:4px}
.top .bio{margin-top:4px}
.who{display:flex;align-items:center;gap:14px}
.ph{width:22mm;height:22mm;border-radius:50%;object-fit:cover;border:1.5px solid var(--trace);flex:none}
.links{text-align:right;font-size:8.6pt;line-height:1.6;white-space:nowrap}
.links a{color:var(--ink-2);text-decoration:none}
h2{font-size:10pt;text-transform:uppercase;letter-spacing:.08em;color:var(--trace);font-weight:600;margin:14px 0 6px}
.job{padding:7px 0 8px;border-bottom:1px solid var(--line)}
.job header,.role,.meta{break-after:avoid}
.work{break-inside:avoid;margin-top:4px}
.job:last-child{border-bottom:0}
.job header{display:flex;justify-content:space-between;gap:12px;align-items:baseline}
h3{font-size:11pt;color:var(--ink);font-weight:600}
.when{font-size:8.6pt;color:var(--muted);white-space:nowrap}
.role{font-weight:500;color:var(--ink)}
.meta{color:var(--muted);font-size:8.6pt}
.work b{color:var(--ink);font-weight:600}
ul{margin:2px 0 0 14px}
li{margin:1px 0}
li::marker{color:var(--trace)}
.tech{margin-top:4px;font-size:8.6pt}
.muted{color:var(--muted)}
dl{display:grid;grid-template-columns:1fr 1fr;gap:3px 18px}
dl div{break-inside:avoid}
dt{display:inline;font-weight:600;color:var(--ink)}
dt::after{content:': '}
dd{display:inline}
</style></head><body>
<div class="top"><div class="who"><img class="ph" src="${photo}" alt=""><div><h1>Utku Can Küçük</h1><p class="role">${esc(u["h.role"])}</p><p class="bio">${esc(u["h.bio"])}</p></div></div>
<div class="links">${contact}</div></div>
<h2>${p.edu}</h2><p><b style="color:var(--ink)">${esc(u["edu.deg"])}</b> · ${esc(u["edu.where"])}</p>
<h2>${p.exp}</h2>${exp}
<h2>${p.skills}</h2><dl>${skills}</dl>
</body></html>`;
}

mkdirSync(out, { recursive: true });
const fonts = fontFaces();
const contact = contactLines();
const photo = `data:image/jpeg;base64,${readFileSync(join(root, "public", "img", "profile.jpg")).toString("base64")}`;
const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH || undefined,
});
try {
  for (const lang of ["en", "tr"]) {
    const page = await browser.newPage();
    await page.setContent(html(lang, fonts, contact, photo), { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    const file = join(out, `utku-can-kucuk-cv-${lang}.pdf`);
    await page.pdf({ path: file, format: "A4", printBackground: true, preferCSSPageSize: true });
    await page.close();
    console.log(`✔ ${file}`);
  }
} finally {
  await browser.close();
}
