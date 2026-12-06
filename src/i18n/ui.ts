export const locales = ["en", "tr"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

export const ui = {
  en: {
    "meta.title": "Utku Can Küçük — portfolio under construction",
    "meta.description":
      "The career portfolio of Utku Can Küçük, backend software engineer, is being built.",
    "soon.title": "Circuits are still being soldered.",
    "soon.body": "Please don't touch the board, it's hot. Check back soon.",
    "soon.art":
      "A soldering iron draws a circuit trace on a board, sparks fly from its tip, and a hot surface warning sign stands nearby.",
    "soon.warning": "do not touch",
    "lang.switch": "Türkçe",
    "lang.label": "Bu sayfayı Türkçe oku",
    "links.label": "Profiles",
  },
  tr: {
    "meta.title": "Utku Can Küçük — portföy yapım aşamasında",
    "meta.description":
      "Backend yazılım mühendisi Utku Can Küçük'ün kariyer portföyü hazırlanıyor.",
    "soon.title": "Devreler hâlâ lehimleniyor.",
    "soon.body": "Lütfen karta dokunmayın, sıcak. Yakında tekrar uğrayın.",
    "soon.art":
      "Bir havya devre kartı üzerinde iz lehimliyor, ucundan kıvılcımlar çıkıyor, yanda sıcak yüzey uyarı levhası duruyor.",
    "soon.warning": "sıcak yüzey, dokunmayın",
    "lang.switch": "English",
    "lang.label": "Read this page in English",
    "links.label": "Profiller",
  },
} as const satisfies Record<Locale, Record<string, string>>;

export type UiKey = keyof (typeof ui)["en"];

export function t(locale: Locale, key: UiKey): string {
  return ui[locale][key] ?? ui[defaultLocale][key];
}

/** Path of the same page in the other language (ADR-0004: "/" ↔ "/tr/"). */
export function alternatePath(locale: Locale): string {
  return locale === "en" ? "/tr/" : "/";
}

export function pathFor(locale: Locale): string {
  return locale === "en" ? "/" : "/tr/";
}
