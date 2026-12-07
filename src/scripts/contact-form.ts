/**
 * Contact form via Web3Forms. Each field shows its own error under it (aria-invalid and
 * aria-describedby), and the result of sending appears in a status box above the button.
 * Invisible bot protection: a honeypot checkbox and a 3-second time trap (plus Web3Forms' own
 * server-side filter). No captcha.
 */
type Messages = Record<
  "invalid" | "sending" | "ok" | "err" | "nameEmpty" | "emailEmpty" | "emailBad" | "msgEmpty",
  string
>;

/** Stricter than type="email": needs a dot in the domain part and no spaces. */
export const EMAIL_RE = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[^\s@.]{2,}$/;

const startedAt = Date.now();
const form = document.querySelector<HTMLFormElement>("form.contact");

if (form) {
  const msg = JSON.parse(form.dataset.msg ?? "{}") as Messages;
  const box = form.querySelector<HTMLElement>("[data-form-status]");
  const button = form.querySelector<HTMLButtonElement>("button[type=submit]");
  const input = (name: string) =>
    form.elements.namedItem(name) as HTMLInputElement | HTMLTextAreaElement;
  const value = (name: string) => input(name).value.trim();
  let attempted = false;

  const show = (kind: "ok" | "err" | "sending" | "invalid", text: string, focus = false) => {
    if (!box) return;
    box.dataset.kind = kind === "invalid" ? "err" : kind;
    box.textContent = text;
    box.hidden = false;
    if (focus) {
      box.focus({ preventScroll: true });
      box.scrollIntoView({ block: "nearest" });
    }
  };
  const hideBox = () => {
    if (box) box.hidden = true;
  };

  function errorFor(name: string): string {
    const v = value(name);
    if (name === "name") return v ? "" : msg.nameEmpty;
    if (name === "email") return !v ? msg.emailEmpty : EMAIL_RE.test(v) ? "" : msg.emailBad;
    return v ? "" : msg.msgEmpty;
  }

  function check(name: string): boolean {
    const el = input(name);
    const err = errorFor(name);
    const out = document.getElementById(`${el.id}-err`);
    if (err) el.setAttribute("aria-invalid", "true");
    else el.removeAttribute("aria-invalid");
    if (out) {
      out.textContent = err;
      out.hidden = !err;
    }
    return !err;
  }

  const fields = ["name", "email", "message"];
  for (const name of fields) {
    const el = input(name);
    // Errors appear on submit, then update live. Validating on blur before that would move the
    // send button while it is being clicked.
    el.addEventListener("blur", () => {
      if (attempted) check(name);
    });
    el.addEventListener("input", () => {
      if (attempted || el.hasAttribute("aria-invalid")) check(name);
    });
  }

  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    attempted = true;
    const bad = fields.filter((name) => !check(name));
    if (bad.length) {
      show("invalid", msg.invalid);
      input(bad[0]).focus();
      return;
    }
    if ((form.elements.namedItem("botcheck") as HTMLInputElement).checked) return;
    // Faster than a person can type: drop silently, but look successful.
    if (Date.now() - startedAt < 3000) return show("ok", msg.ok, true);
    if (button) button.disabled = true;
    show("sending", msg.sending);
    try {
      const r = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: form.dataset.key,
          subject: "ucankucuk.com: yeni mesaj",
          from_name: "ucankucuk.com",
          name: value("name"),
          email: value("email"),
          message: value("message"),
        }),
      });
      const j = (await r.json().catch(() => ({}))) as { success?: boolean };
      if (r.ok && j.success) {
        form.reset();
        attempted = false;
        show("ok", msg.ok, true);
        document.dispatchEvent(new CustomEvent("cc:contact-sent"));
      } else show("err", msg.err, true);
    } catch {
      show("err", msg.err, true);
    } finally {
      if (button) button.disabled = false;
    }
  });
  form.addEventListener("input", () => {
    if (box?.dataset.kind === "ok") hideBox();
  });
}
