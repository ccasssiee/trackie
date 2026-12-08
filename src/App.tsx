import { useEffect, useMemo, useRef, useState } from "react";
import { CATEGORIES, type Category, type Entry, type Status } from "./types";
import { search, type Hit } from "./search";
import { useEntries } from "./storage";

const cats = Object.keys(CATEGORIES) as Category[];

function Rating({ value, max, onChange }: { value?: number; max: number; onChange: (n: number) => void }) {
  return (
    <div className="rating">
      {Array.from({ length: max }, (_, i) => i + 1).map((n) => (
        <button key={n} className={value && n <= value ? "on" : ""} onClick={() => onChange(value === n ? 0 : n)} aria-label={`${n}`}>
          {max <= 5 ? "★" : n}
        </button>
      ))}
    </div>
  );
}

function AddBox({ cat, onAdd }: { cat: Category; onAdd: (h: Hit, status: Status) => void }) {
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<Hit[]>([]);
  const [busy, setBusy] = useState(false);
  const ctl = useRef<AbortController>();

  useEffect(() => { setQ(""); setHits([]); }, [cat]);
  useEffect(() => {
    ctl.current?.abort();
    if (q.trim().length < 2) { setHits([]); return; }
    const c = new AbortController(); ctl.current = c;
    const t = setTimeout(async () => {
      setBusy(true);
      try { setHits(await search(cat, q.trim(), c.signal)); } catch { /* aborted or offline */ }
      if (!c.signal.aborted) setBusy(false);
    }, 400);
    return () => { clearTimeout(t); c.abort(); };
  }, [q, cat]);

  const meta = CATEGORIES[cat];
  const pick = (h: Hit, s: Status) => { onAdd(h, s); setQ(""); setHits([]); };
  return (
    <div className="add">
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search or add ${meta.label.toLowerCase()}…`} />
      {(hits.length > 0 || q.trim().length >= 2) && (
        <ul className="hits">
          {busy && <li className="muted">Searching…</li>}
          {hits.map((h, i) => (
            <li key={i}>
              {h.image ? <img src={h.image} alt="" /> : <span className="ph">{meta.icon}</span>}
              <div className="grow"><b>{h.title}</b><small>{h.subtitle}</small></div>
              <button onClick={() => pick(h, "backlog")}>{meta.backlogLabel}</button>
              <button className="primary" onClick={() => pick(h, "done")}>{meta.doneLabel}</button>
            </li>
          ))}
          <li className="custom">
            <div className="grow"><b>“{q.trim()}”</b><small>Add exactly as typed</small></div>
            <button onClick={() => pick({ title: q.trim(), subtitle: "" }, "backlog")}>{meta.backlogLabel}</button>
            <button className="primary" onClick={() => pick({ title: q.trim(), subtitle: "" }, "done")}>{meta.doneLabel}</button>
          </li>
        </ul>
      )}
    </div>
  );
}

function Card({ e, onChange, onDelete }: { e: Entry; onChange: (e: Entry) => void; onDelete: () => void }) {
  const meta = CATEGORIES[e.category];
  return (
    <article className="card">
      {e.image ? <img src={e.image} alt="" /> : <span className="ph big">{meta.icon}</span>}
      <div className="grow">
        <h3>{e.title}</h3>
        {e.subtitle && <small>{e.subtitle}</small>}
        {e.status === "done" && meta.criteria.map((c) => (
          <div className="row" key={c.key}>
            <span>{c.label}</span>
            <Rating value={e.ratings[c.key]} max={c.max} onChange={(n) => onChange({ ...e, ratings: { ...e.ratings, [c.key]: n } })} />
          </div>
        ))}
        <textarea value={e.notes} placeholder="Notes" rows={1} onChange={(ev) => onChange({ ...e, notes: ev.target.value })} />
        <div className="actions">
          <button onClick={() => onChange({ ...e, status: e.status === "done" ? "backlog" : "done" })}>
            {e.status === "done" ? `Move to ${meta.backlogLabel.toLowerCase()}` : `Mark ${meta.doneLabel.toLowerCase()}`}
          </button>
          <button className="danger" onClick={onDelete}>Delete</button>
        </div>
      </div>
    </article>
  );
}

export default function App() {
  const [entries, setEntries] = useEntries();
  const [cat, setCat] = useState<Category>("food");
  const [tab, setTab] = useState<Status>("backlog");
  const meta = CATEGORIES[cat];

  const shown = useMemo(() => entries.filter((e) => e.category === cat && e.status === tab).sort((a, b) => b.createdAt - a.createdAt), [entries, cat, tab]);
  const add = (h: Hit, status: Status) => {
    setTab(status);
    setEntries((p) => [{ id: crypto.randomUUID(), category: cat, title: h.title, subtitle: h.subtitle, image: h.image, status, ratings: {}, notes: "", createdAt: Date.now() }, ...p]);
  };

  return (
    <>
      <nav className="nav"><span>Trackie</span></nav>
      <main>
        <h1>{meta.icon} {meta.label}</h1>
        <div className="seg">
          {cats.map((c) => <button key={c} className={c === cat ? "sel" : ""} onClick={() => setCat(c)}>{CATEGORIES[c].icon} {CATEGORIES[c].label}</button>)}
        </div>
        <AddBox cat={cat} onAdd={add} />
        <div className="seg small">
          {(["backlog", "done"] as Status[]).map((s) => (
            <button key={s} className={s === tab ? "sel" : ""} onClick={() => setTab(s)}>
              {s === "done" ? meta.doneLabel : meta.backlogLabel} · {entries.filter((e) => e.category === cat && e.status === s).length}
            </button>
          ))}
        </div>
        <section className="list">
          {shown.length === 0 && <p className="muted center">Nothing here yet. Search above to add something.</p>}
          {shown.map((e) => (
            <Card key={e.id} e={e} onChange={(n) => setEntries((p) => p.map((x) => (x.id === n.id ? n : x)))} onDelete={() => setEntries((p) => p.filter((x) => x.id !== e.id))} />
          ))}
        </section>
      </main>
    </>
  );
}
