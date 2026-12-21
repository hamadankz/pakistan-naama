import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ALL_ARTICLES, articleRoute } from "../lib/articles.js";
import { related } from "../lib/archive.js";
import { imageUrl } from "../lib/images.js";
import { plain, readTime, toast } from "../lib/text.js";
import { ArticleBody } from "./ArticleBody.jsx";
import { Badge, Fmt, Photo, ScoreList } from "./common.jsx";

const lockScroll = on => { document.body.style.overflow = on ? "hidden" : ""; };

/* Full-screen article reader (same controls as the original pages). */
export function Reader({ a, edition, notes = false, onClose }) {
  const ov = useRef(null), closeBtn = useRef(null);
  const [progress, setProgress] = useState(0);
  const T = ({ t }) => (notes ? <Fmt text={t} /> : t);

  useEffect(() => {
    lockScroll(true);
    closeBtn.current?.focus();
    if (ov.current) {
      ov.current.scrollTop = 0;
      setProgress(ov.current.scrollHeight > ov.current.clientHeight ? 0 : 100);
    }
    const key = e => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", key);
    return () => { lockScroll(false); document.removeEventListener("keydown", key); };
  }, [a.id, onClose]);

  const onScroll = () => {
    const el = ov.current; const max = el.scrollHeight - el.clientHeight;
    setProgress(max > 0 ? (el.scrollTop / max) * 100 : 100);
  };
  const size = d => {
    const root = document.documentElement;
    const cur = parseFloat(getComputedStyle(root).getPropertyValue("--reader-size")) || 18;
    root.style.setProperty("--reader-size", Math.min(26, Math.max(14, cur + d * 2)) + "px");
  };
  const copy = () => navigator.clipboard?.writeText(location.href).then(() => toast("Link copied"), () => toast("Copy this link from the address bar"));

  return (
    <>
      <div className="progress" style={{ width: progress + "%" }} />
      <div className="overlay" ref={ov} onScroll={onScroll} onClick={e => { if (e.target === ov.current) onClose(); }}>
        <article className="reader" role="dialog" aria-modal="true" aria-label={a.title}>
          <div className="bar">
            <div>
              <button className="icon-btn" aria-label="Smaller text" onClick={() => size(-1)}>A−</button>
              <button className="icon-btn" aria-label="Larger text" onClick={() => size(1)}>A+</button>
              <button className="icon-btn" onClick={copy}>Copy link</button>
            </div>
            <button className="btn ghost" ref={closeBtn} onClick={onClose}>Close ✕</button>
          </div>
          <Badge a={a} /><span className="label">{a.section}</span>
          <h2><T t={a.title} /></h2>
          <p className="dek"><T t={a.dek} /></p>
          <span className="byline">{a.author ? <>By <T t={a.author} /> · </> : null}{edition} · {readTime(a)}</span>
          {a.image ? <Photo src={a.image} cap={a.imageCap || undefined} /> : null}
          <ScoreList scores={a.scores} />
          <ArticleBody body={a.body} notes={notes} />
          <KeepReading id={a.id} />
          <button className="btn ghost" style={{ alignSelf: "flex-start" }} onClick={onClose}>Back to the paper</button>
        </article>
      </div>
    </>
  );
}

/* "Keep reading": three stories to read next, from any of the three issues. */
function KeepReading({ id }) {
  const navigate = useNavigate();
  const list = related(id);
  if (!list.length) return null;
  return (
    <aside className="keep-reading" aria-label="Keep reading">
      <span className="label">Keep reading · from all three issues</span>
      <ul>
        {list.map(({ issue, a }) => (
          <li key={a.id}>
            <a href={`#${articleRoute(issue, a.id)}`} onClick={e => { e.preventDefault(); navigate(articleRoute(issue, a.id), { state: { fromList: true } }); }}>
              {imageUrl(a.image) ? <img src={imageUrl(a.image)} alt="" loading="lazy" /> : <span className="kr-blank" aria-hidden="true">{issue}</span>}
              <span className="kr-t"><small>Issue {issue} · {a.section}</small><b>{plain(a.title)}</b>{a.author ? <em>{plain(a.author)}</em> : null}</span>
            </a>
          </li>
        ))}
      </ul>
    </aside>
  );
}

/* Search box for one issue. Opens with the Search button, "/" or Ctrl+K. */
export function SearchOverlay({ articles, placeholder, notes = false, onPick, onClose }) {
  const [q, setQ] = useState("");
  const input = useRef(null), ov = useRef(null);
  useEffect(() => {
    input.current?.focus();
    const key = e => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [onClose]);
  const s = q.trim().toLowerCase();
  const match = a => !s || [a.title, a.dek, a.author, a.section, ...(a.body || [])].join(" ").toLowerCase().includes(s);
  const hits = articles.filter(match);
  // Matches in the other issues, shown under this issue's results.
  const navigate = useNavigate();
  const here = useLocation().pathname.match(/^\/issue-(\d\d)/)?.[1];
  const mine = new Set(articles.map(a => a.id));
  const others = s.length > 1 ? ALL_ARTICLES.filter(x => x.issue !== here && !mine.has(x.a.id) && match(x.a)).slice(0, 8) : [];
  const T = ({ t }) => (notes ? <Fmt text={t} /> : t);
  return (
    <div className="overlay" ref={ov} onClick={e => { if (e.target === ov.current) onClose(); }}>
      <div className="search" role="dialog" aria-modal="true" aria-label="Search the issue">
        <label className="label" htmlFor="q">Search the issue</label>
        <input id="q" ref={input} type="search" placeholder={placeholder} autoComplete="off" value={q} onChange={e => setQ(e.target.value)} />
        <ul>
          {hits.length ? hits.map(a => (
            <li key={a.id}>
              <button onClick={() => onPick(a.id)}>
                <span className="label">{a.section}</span><strong><T t={a.title} /></strong><span className="byline"><T t={a.dek} /></span>
              </button>
            </li>
          )) : <li className="byline">Nothing in this issue matches "{q.trim()}".</li>}
        </ul>
        {others.length ? <>
          <span className="label search-other">In the other issues</span>
          <ul>{others.map(({ issue, a }) => (
            <li key={a.id}>
              <button onClick={() => { onClose(); navigate(articleRoute(issue, a.id), { state: { fromList: true } }); }}>
                <span className="label">Issue {issue} · {a.section}</span><strong>{plain(a.title)}</strong><span className="byline">{plain(a.dek)}</span>
              </button>
            </li>
          ))}</ul>
        </> : null}
      </div>
    </div>
  );
}

/* Keyboard shortcut: "/" or Ctrl/Cmd+K opens search (when not typing). */
export function useSearchShortcut(open) {
  useEffect(() => {
    const key = e => {
      const typing = /INPUT|TEXTAREA/.test(document.activeElement?.tagName);
      if (!typing && (e.key === "/" || (e.key.toLowerCase() === "k" && (e.ctrlKey || e.metaKey)))) { e.preventDefault(); open(); }
    };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [open]);
}
