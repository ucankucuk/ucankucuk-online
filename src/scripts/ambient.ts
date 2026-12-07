/** Hero ambient signal: a calm pulse along the lit traces. Pauses off-screen and in hidden tabs. */
const svg = document.querySelector<SVGSVGElement>(".pkg-svg");
const hero = document.querySelector(".hero");
if (svg && hero) {
  svg.querySelectorAll("path.lit").forEach((p, k) => {
    const a = p.cloneNode() as SVGPathElement;
    a.setAttribute("class", "amb");
    a.style.setProperty("--k", String(k));
    p.after(a);
  });
  let visible = true;
  const apply = () =>
    svg.style.setProperty("--amb-ps", visible && !document.hidden ? "running" : "paused");
  new IntersectionObserver((es) => {
    visible = es[0].isIntersecting;
    apply();
  }).observe(hero);
  document.addEventListener("visibilitychange", apply);
}
requestAnimationFrame(() => document.documentElement.classList.add("is-ready"));
