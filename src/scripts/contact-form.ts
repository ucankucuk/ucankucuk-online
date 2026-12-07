/**
 * Contact form via Web3Forms. Invisible bot protection: a honeypot checkbox and a
 * 3-second time trap (plus Web3Forms' own server-side filter). No captcha.
 */
const startedAt = Date.now();
const form = document.querySelector<HTMLFormElement>("form.contact");

if (form) {
  const msg = JSON.parse(form.dataset.msg ?? "{}") as Record<
    "invalid" | "sending" | "ok" | "err",
    string
  >;
  const status = form.querySelector<HTMLElement>("[data-form-status]");
  const button = form.querySelector<HTMLButtonElement>("button[type=submit]");
  const say = (text: string) => {
    if (status) status.textContent = text;
  };
  const field = (name: string) =>
    (form.elements.namedItem(name) as HTMLInputElement | HTMLTextAreaElement).value.trim();

  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    if (!form.checkValidity()) return say(msg.invalid);
    if ((form.elements.namedItem("botcheck") as HTMLInputElement).checked) return;
    // Faster than a person can type: drop silently, but look successful.
    if (Date.now() - startedAt < 3000) return say(msg.ok);
    if (button) button.disabled = true;
    say(msg.sending);
    try {
      const r = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: form.dataset.key,
          subject: "ucankucuk.com: yeni mesaj",
          from_name: "ucankucuk.com",
          name: field("name"),
          email: field("email"),
          message: field("message"),
        }),
      });
      const j = (await r.json().catch(() => ({}))) as { success?: boolean };
      if (r.ok && j.success) {
        form.reset();
        say(msg.ok);
        document.dispatchEvent(new CustomEvent("cc:contact-sent"));
      } else say(msg.err);
    } catch {
      say(msg.err);
    } finally {
      if (button) button.disabled = false;
    }
  });
}
