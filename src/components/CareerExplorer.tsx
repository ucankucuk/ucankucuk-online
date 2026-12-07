import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import career from "../data/career.json";
import { type Locale, t as tr, type UiKey } from "../i18n/ui";

type Text = { en: string; tr: string };
type TextList = { en: string[]; tr: string[] };
type Work = { n: Text; s?: Text; b?: TextList };
type Role = { t: Text; from: string; to: string | null; promo?: boolean; sub?: Text };
type Employer = {
  id: string;
  name: string;
  mono: string;
  from: string;
  to: string | null;
  ind: string;
  place: Text;
  team?: Text;
  clients: string[];
  roles: Role[];
  work?: Work[];
  tech: string[];
};
type Project = {
  id: string;
  emp: string;
  client?: string;
  from: number;
  to: number | null;
  ind: string;
  w: number[];
  nw?: number;
  tech: string[];
};

const employers = career.employers as Employer[];
const projects = career.projects as Project[];
const industries = career.industries as Record<string, Text>;
const empById = (id: string) => employers.find((e) => e.id === id) as Employer;
const noFilters = { company: "", tech: "", industry: "" };
type Filters = typeof noFilters;

const reduced = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function projectWork(p: Project): Work[] {
  const work = empById(p.emp).work ?? [];
  return p.w.map((i) => work[i]);
}

export default function CareerExplorer({ locale }: { locale: Locale }) {
  const t = useCallback((k: UiKey) => tr(locale, k), [locale]);
  const L = useCallback(<T,>(o: { en: T; tr: T }) => o[locale], [locale]);
  const months = t("months").split(" ");
  const ym = (v: string | null) => {
    if (!v) return t("now");
    const [y, m] = v.split("-");
    return `${months[Number(m) - 1]} ${y}`;
  };
  const years = (e: { from: string; to: string | null }) => `${ym(e.from)} — ${ym(e.to)}`;
  const pYears = (p: Project) =>
    p.to === p.from ? `${p.from}` : `${p.from} — ${p.to ?? t("now")}`;
  const pName = (p: Project) =>
    projectWork(p)
      .slice(0, p.nw ?? 9)
      .map((w) => L(w.n))
      .join(" / ");

  const [order, setOrder] = useState<"desc" | "asc">("desc");
  const [view, setView] = useState<"map" | "list">("map");
  const [f, setF] = useState<Filters>(noFilters);
  const [open, setOpen] = useState<Set<string>>(() => new Set());
  const [emp, setEmp] = useState<Employer | null>(null);
  const [flash, setFlash] = useState<string | null>(null);
  const dlg = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const pendingGoto = useRef<string | null>(null);

  const list = useMemo(() => {
    const l = employers.slice().sort((a, b) => b.from.localeCompare(a.from));
    return order === "desc" ? l : l.reverse();
  }, [order]);

  const matches = useCallback(
    (p: Project, fl: Filters = f) =>
      (!fl.company ||
        empById(p.emp).name === fl.company ||
        (p.client ?? "").split(" · ").includes(fl.company)) &&
      (!fl.tech || p.tech.includes(fl.tech)) &&
      (!fl.industry || p.ind === fl.industry),
    [f],
  );
  const shown = projects.filter((p) => matches(p));

  const companies = useMemo(() => [...new Set(employers.map((e) => e.name))], []);
  const clients = useMemo(
    () => [...new Set(projects.flatMap((p) => (p.client ? p.client.split(" · ") : [])))].sort(),
    [],
  );
  const techs = useMemo(() => [...new Set(projects.flatMap((p) => p.tech))].sort(), []);

  function openEmployer(e: Employer, el: HTMLElement) {
    trigger.current = el;
    setEmp(e);
  }
  useEffect(() => {
    const d = dlg.current;
    if (emp && d && !d.open) {
      d.showModal();
      d.querySelector<HTMLElement>("[data-close]")?.focus();
    }
  }, [emp]);

  const closeDialog = useCallback((then?: () => void) => {
    const d = dlg.current;
    if (!d?.open) return;
    const finish = () => {
      d.classList.remove("closing");
      d.close();
      setEmp(null);
      if (then) then();
      else trigger.current?.focus();
    };
    if (reduced()) return finish();
    d.classList.add("closing");
    setTimeout(finish, 160);
  }, []);

  function gotoProject(id: string) {
    const p = projects.find((x) => x.id === id);
    if (!p) return;
    if (!matches(p)) setF(noFilters);
    setOpen((s) => new Set(s).add(id));
    pendingGoto.current = id;
    setFlash(id);
    setTimeout(() => setFlash(null), 1200);
  }
  useEffect(() => {
    const id = pendingGoto.current;
    if (!id) return;
    pendingGoto.current = null;
    const el = document.getElementById(`proj-${id}`);
    if (!el) return;
    el.scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "center" });
    el.querySelector<HTMLElement>(".proj-toggle")?.focus({ preventScroll: true });
  });

  function toggle(id: string) {
    setOpen((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  }

  return (
    <>
      <section className="sec" id="career">
        <div className="wrap">
          <div className="sec-head">
            <div>
              <h2>{t("career.title")}</h2>
              <p className="sec-lede">{t("career.lede")}</p>
            </div>
            <div className="controls">
              <fieldset className="seg" aria-label={t("order.label")}>
                <button
                  type="button"
                  aria-pressed={order === "desc"}
                  onClick={() => setOrder("desc")}
                >
                  {t("sort.latest")}
                </button>
                <button
                  type="button"
                  aria-pressed={order === "asc"}
                  onClick={() => setOrder("asc")}
                >
                  {t("sort.oldest")}
                </button>
              </fieldset>
              <fieldset className="seg" aria-label={t("view.label")}>
                <button type="button" aria-pressed={view === "map"} onClick={() => setView("map")}>
                  {t("view.map")}
                </button>
                <button
                  type="button"
                  aria-pressed={view === "list"}
                  onClick={() => setView("list")}
                >
                  {t("view.list")}
                </button>
              </fieldset>
            </div>
          </div>
          <div data-career data-mode={view}>
            {view === "map" ? (
              <CoreMap
                list={list}
                label={t("core.emp")}
                sub={
                  order === "asc"
                    ? `${list[0].from.slice(0, 4)} → ${t("now")}`
                    : `${t("now")} → ${list[list.length - 1].from.slice(0, 4)}`
                }
                render={(e) => (
                  <>
                    <span className="mono-badge" aria-hidden="true">
                      {e.mono}
                    </span>
                    <span className="mod-txt">
                      <span className="emp-name">{e.name}</span>
                      <span className="mod-yrs">
                        {years(e)} · {L(industries[e.ind])}
                      </span>
                    </span>
                    <span className="mod-roles">{e.roles.map((r) => L(r.t)).join(" → ")}</span>
                  </>
                )}
                onOpen={openEmployer}
              />
            ) : (
              <ol data-career-list>
                {list.map((e) => (
                  <li key={e.id}>
                    <button
                      type="button"
                      className="emp-row"
                      onClick={(ev) => openEmployer(e, ev.currentTarget)}
                    >
                      <span className="mono-badge" aria-hidden="true">
                        {e.mono}
                      </span>
                      <span className="emp-row-main">
                        <span className="emp-name">{e.name}</span>
                        <span className="emp-meta">
                          {years(e)} · {L(industries[e.ind])}
                        </span>
                      </span>
                      <span className="emp-roles">{e.roles.map((r) => L(r.t)).join(" → ")}</span>
                    </button>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>
      </section>

      <section className="sec" id="projects" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="sec-head">
            <h2>{t("projects.title")}</h2>
          </div>
          <search className="filters" aria-label={t("filters.label")}>
            <label>
              <span>{t("f.company")}</span>
              <select
                value={f.company}
                onChange={(e) => setF({ ...f, company: e.currentTarget.value })}
              >
                <option value="">{t("f.all")}</option>
                <optgroup label={t("employers")}>
                  {companies.map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </optgroup>
                <optgroup label={t("clients")}>
                  {clients.map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </optgroup>
              </select>
            </label>
            <label>
              <span>{t("f.tech")}</span>
              <select value={f.tech} onChange={(e) => setF({ ...f, tech: e.currentTarget.value })}>
                <option value="">{t("f.all")}</option>
                {techs.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>{t("f.industry")}</span>
              <select
                value={f.industry}
                onChange={(e) => setF({ ...f, industry: e.currentTarget.value })}
              >
                <option value="">{t("f.all")}</option>
                {Object.entries(industries).map(([k, v]) => (
                  <option key={k} value={k}>
                    {L(v)}
                  </option>
                ))}
              </select>
            </label>
            <div className="meta">
              <output aria-live="polite">
                {t("count")
                  .replace("{n}", String(shown.length))
                  .replace("{m}", String(projects.length))}
              </output>
              <button type="button" className="btn btn-ghost" onClick={() => setF(noFilters)}>
                {t("reset")}
              </button>
            </div>
          </search>
          <div data-projects>
            {shown.length === 0 ? (
              <p className="empty" role="status">
                {t("empty")}
              </p>
            ) : (
              shown.map((p) => {
                const isOpen = open.has(p.id);
                const ws = projectWork(p);
                const multi = ws.length > 1;
                const sum = ws[0]?.s ? L(ws[0].s) : "";
                return (
                  <article
                    key={p.id}
                    id={`proj-${p.id}`}
                    className={`proj${isOpen ? " is-open" : ""}${flash === p.id ? " flash" : ""}`}
                  >
                    <p className="proj-meta">
                      {pYears(p)} · {empById(p.emp).name}
                      {p.client ? ` · ${p.client}` : ""}
                    </p>
                    <h3 className="proj-name">{pName(p)}</h3>
                    {sum && <p className="proj-sum">{sum}</p>}
                    <div className="proj-more" id={`more-${p.id}`} inert={!isOpen}>
                      <div className="proj-more-in">
                        <div className="proj-work">
                          {ws.map((w, k) => (
                            <div key={L(w.n)}>
                              {multi && <h4>{L(w.n)}</h4>}
                              {multi && k > 0 && w.s && <p>{L(w.s)}</p>}
                              {w.b && (
                                <ul className="role-x">
                                  {L(w.b).map((x) => (
                                    <li key={x}>{x}</li>
                                  ))}
                                </ul>
                              )}
                            </div>
                          ))}
                        </div>
                        <div>
                          <h4>{t("stackind")}</h4>
                          <ul className="chips">
                            {p.tech.map((x) => (
                              <li key={x}>{x}</li>
                            ))}
                            <li className="chip-ind">{L(industries[p.ind])}</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="proj-toggle"
                      aria-expanded={isOpen}
                      aria-controls={`more-${p.id}`}
                      onClick={() => toggle(p.id)}
                    >
                      {isOpen ? t("collapse") : t("details")}
                    </button>
                  </article>
                );
              })
            )}
          </div>
        </div>
      </section>

      {/* biome-ignore lint/a11y/useKeyWithClickEvents: backdrop click only; Escape is handled by onCancel. */}
      <dialog
        id="emp-dialog"
        ref={dlg}
        aria-labelledby="dlg-title"
        onCancel={(e) => {
          e.preventDefault();
          closeDialog();
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) closeDialog();
        }}
      >
        {emp && (
          <div>
            <header className="dlg-head">
              <span className="mono-badge lg" aria-hidden="true">
                {emp.mono}
              </span>
              <div>
                <h3 id="dlg-title">{emp.name}</h3>
                <p className="dlg-meta">
                  {years(emp)} · {L(industries[emp.ind])} · {L(emp.place)}
                </p>
                {emp.team && (
                  <p className="dlg-meta">
                    {t("m.team")}: {L(emp.team)}
                  </p>
                )}
              </div>
              <button
                type="button"
                className="dlg-close"
                data-close
                aria-label={t("m.close")}
                onClick={() => closeDialog()}
              >
                <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                  <path
                    d="M6 6l12 12M18 6L6 18"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    fill="none"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </header>
            <div className="dlg-grid">
              <section>
                <h4>{t("m.roles")}</h4>
                <ol className="roles">
                  {emp.roles.map((r) => (
                    <li key={r.from}>
                      <span className="role-t">{L(r.t)}</span>
                      <span className="role-d">
                        {ym(r.from)} — {ym(r.to)}
                        {r.promo && (
                          <>
                            {" · "}
                            <strong>{t("promoted")}</strong>
                          </>
                        )}
                        {r.sub && ` · ${L(r.sub)}`}
                      </span>
                    </li>
                  ))}
                </ol>
                {emp.work?.map((w) => (
                  <div className="work" key={L(w.n)}>
                    <h4>{L(w.n)}</h4>
                    {w.s && <p className="work-s">{L(w.s)}</p>}
                    {w.b && (
                      <ul className="role-x">
                        {L(w.b).map((x) => (
                          <li key={x}>{x}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </section>
              <div className="dlg-side">
                {emp.clients.length > 0 && (
                  <section>
                    <h4>{t("m.clients")}</h4>
                    <ul className="chips">
                      {emp.clients.map((c) => (
                        <li key={c}>{c}</li>
                      ))}
                    </ul>
                  </section>
                )}
                <section>
                  <h4>{t("m.projects")}</h4>
                  <ul className="plinks">
                    {projects
                      .filter((p) => p.emp === emp.id)
                      .map((p) => (
                        <li key={p.id}>
                          <a
                            href={`#proj-${p.id}`}
                            onClick={(ev) => {
                              ev.preventDefault();
                              closeDialog(() => gotoProject(p.id));
                            }}
                          >
                            {pName(p)}
                          </a>
                        </li>
                      ))}
                  </ul>
                </section>
                {emp.tech.length > 0 && (
                  <section>
                    <h4>{t("m.tech")}</h4>
                    <ul className="chips">
                      {emp.tech.map((c) => (
                        <li key={c}>{c}</li>
                      ))}
                    </ul>
                  </section>
                )}
              </div>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}

/** Career map: a core chip with traces to each employer module, drawn from DOM positions. */
function CoreMap({
  list,
  label,
  sub,
  render,
  onOpen,
}: {
  list: Employer[];
  label: string;
  sub: string;
  render: (e: Employer) => React.ReactNode;
  onOpen: (e: Employer, el: HTMLElement) => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [drawn, setDrawn] = useState(false);
  const [paths, setPaths] = useState<
    { id: string; d: string; len: number; cx: number; cy: number }[]
  >([]);
  const [box, setBox] = useState("0 0 0 0");
  const [hot, setHot] = useState<string | null>(null);

  const draw = useCallback(() => {
    const el = host.current;
    if (!el) return;
    const core = el.querySelector(".core-chip");
    const mods = Array.from(el.querySelectorAll<HTMLElement>(".mod"));
    if (!core || !mods.length) return;
    const b = el.getBoundingClientRect();
    const c = core.getBoundingClientRect();
    const horizontal = mods[0].getBoundingClientRect().left > c.right - 4;
    const n = mods.length;
    const next = mods.map((m, i) => {
      const r = m.getBoundingClientRect();
      const y1 = r.top - b.top + r.height / 2;
      const x1 = r.left - b.left;
      let d: string;
      if (horizontal) {
        const pinY = c.top - b.top + c.height * (0.2 + 0.6 * (n === 1 ? 0.5 : i / (n - 1)));
        const x0 = c.right - b.left;
        const mid = x0 + 28 + i * 10;
        const dy = y1 - pinY;
        const k = Math.min(Math.abs(dy), 40) * Math.sign(dy);
        d =
          Math.abs(dy) < 2
            ? `M${x0},${pinY} H${x1}`
            : `M${x0},${pinY} H${mid} L${mid + Math.abs(k)},${pinY + k} V${y1} H${x1}`;
      } else {
        const x0 = c.left - b.left + 22;
        const y0 = c.bottom - b.top;
        d = `M${x0},${y0} V${y1 - 10} L${x0 + 10},${y1} H${x1}`;
      }
      const tmp = document.createElementNS("http://www.w3.org/2000/svg", "path");
      tmp.setAttribute("d", d);
      return {
        id: m.dataset.emp ?? String(i),
        d,
        len: tmp.getTotalLength?.() ?? 0,
        cx: x1,
        cy: y1,
      };
    });
    setBox(`0 0 ${b.width} ${b.height}`);
    setPaths(next);
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: redraw when the order of modules changes.
  useLayoutEffect(() => {
    draw();
    const el = host.current;
    if (!el) return;
    const ro = new ResizeObserver(draw);
    ro.observe(el);
    document.fonts?.ready.then(draw);
    return () => ro.disconnect();
  }, [draw, list]);

  useEffect(() => {
    const el = host.current;
    if (!el || drawn) return;
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((x) => x.isIntersecting)) {
          setDrawn(true);
          io.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [drawn]);

  return (
    <div data-career-map className={drawn ? "drawn" : undefined}>
      <div className="core-map" ref={host}>
        <svg className="core-svg" viewBox={box} aria-hidden="true">
          {paths.map((p, i) => {
            const style = { "--len": p.len, "--i": i } as React.CSSProperties;
            const h = hot === p.id ? " hot" : "";
            return (
              <g key={p.id}>
                <path className={`trace${h}`} data-for={p.id} d={p.d} style={style} />
                <path className={`sig${h}`} data-for={p.id} d={p.d} style={style} />
                <circle className="via" cx={p.cx} cy={p.cy} r={3.5} />
              </g>
            );
          })}
        </svg>
        <div className="core-chip" aria-hidden="true">
          <span className="core-pins" />
          <span className="core-die">
            <span className="core-lbl">{label}</span>
            <span className="core-n">{list.length}</span>
            <span className="core-sub">{sub}</span>
          </span>
        </div>
        <ol className="mods">
          {list.map((e) => (
            <li key={e.id}>
              <button
                type="button"
                className="mod"
                data-emp={e.id}
                onClick={(ev) => onOpen(e, ev.currentTarget)}
                onPointerEnter={() => setHot(e.id)}
                onPointerLeave={() => setHot(null)}
                onFocus={() => setHot(e.id)}
                onBlur={() => setHot(null)}
              >
                {render(e)}
              </button>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
