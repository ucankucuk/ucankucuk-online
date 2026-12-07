/**
 * Privacy dialog, consent banner and PostHog (EU). Analytics loads only after the visitor
 * accepts; declining or resetting opts out. No session recording. Form contents are never sent.
 */
type PostHog = {
  init: (key: string, opts: Record<string, unknown>) => void;
  capture: (event: string, props?: Record<string, unknown>) => void;
  opt_out_capturing: () => void;
  opt_in_capturing: () => void;
};
declare global {
  interface Window {
    posthog?: PostHog;
  }
}

const KEY = "cc-consent";
const banner = document.querySelector<HTMLElement>(".consent");
const privacy = document.querySelector<HTMLDialogElement>("#priv-dialog");
const phKey = banner?.dataset.phKey ?? "";
let memory: string | null = null;
let analyticsOn = false;

const read = () => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return memory;
  }
};
const write = (v: string | null) => {
  try {
    if (v === null) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, v);
  } catch {
    memory = v;
  }
};

function startAnalytics() {
  analyticsOn = true;
  if (!phKey) return;
  if (window.posthog) return window.posthog.opt_in_capturing();
  const s = document.createElement("script");
  s.async = true;
  s.src = "https://eu-assets.i.posthog.com/static/array.js";
  s.onload = () =>
    window.posthog?.init(phKey, {
      api_host: "https://eu.i.posthog.com",
      person_profiles: "identified_only",
      autocapture: true,
      capture_pageview: true,
      capture_pageleave: true,
      enable_heatmaps: true,
      disable_session_recording: true,
    });
  document.head.appendChild(s);
}
function stopAnalytics() {
  analyticsOn = false;
  window.posthog?.opt_out_capturing();
}
const capture = (event: string, props?: Record<string, unknown>) => {
  if (analyticsOn) window.posthog?.capture(event, props);
};

const choice = read();
if (choice === "yes") startAnalytics();
else if (!choice && banner) banner.hidden = false;

document.addEventListener("click", (ev) => {
  const el = (ev.target as Element).closest<HTMLElement>(
    "[data-consent],[data-consent-reset],[data-open-priv],[data-close-priv],a[data-cv]",
  );
  if (!el) return;
  if (el.dataset.consent) {
    write(el.dataset.consent);
    if (banner) banner.hidden = true;
    if (el.dataset.consent === "yes") startAnalytics();
    else stopAnalytics();
  } else if (el.hasAttribute("data-consent-reset")) {
    ev.preventDefault();
    write(null);
    stopAnalytics();
    if (banner) banner.hidden = false;
  } else if (el.hasAttribute("data-open-priv")) {
    ev.preventDefault();
    privacy?.showModal();
  } else if (el.hasAttribute("data-close-priv")) {
    privacy?.close();
  } else if (el.dataset.cv) {
    capture("cv_download", { lang: el.dataset.cv });
  }
});
privacy?.addEventListener("click", (ev) => {
  if (ev.target === privacy) privacy.close();
});
document.addEventListener("cc:contact-sent", () => capture("contact_submit"));

export {};
