import { useEffect, useState } from "react";
import { imageUrl } from "../lib/images.js";
import { initial, monoColors, plain } from "../lib/text.js";
import { SOCIAL, GROUP } from "../content/site.js";

/* Text with draft notes: "[like this]" shows as a dotted "to do" note, exactly as on the original Issue 01 page. */
export function Fmt({ text }) {
  const s = String(text ?? "");
  const out = [];
  const re = /\[([^\]]+)\]/g;
  let last = 0, m;
  while ((m = re.exec(s))) {
    if (m.index > last) out.push(s.slice(last, m.index));
    out.push(<span className="todo" key={m.index}>{m[1]}</span>);
    last = re.lastIndex;
  }
  if (last < s.length) out.push(s.slice(last));
  return <>{out}</>;
}

/* Photo box. A missing file shows the soft circle pattern instead of a broken image. */
export function Photo({ src, cap = "Photo: media team" }) {
  const url = imageUrl(src);
  const [broken, setBroken] = useState(false);
  const ok = Boolean(url) && !broken;
  return (
    <div className={`photo${ok ? "" : " empty"}`}>
      {ok && <img src={url} alt="" onError={() => setBroken(true)} />}
      <span className="cap">{cap}</span>
    </div>
  );
}

export const Badge = ({ a }) => (a && a.sample ? <span className="badge">Sample text</span> : null);

/* Clickable story card wrapper (div with button role, like the original pages). */
export function Story({ as: Tag = "div", className = "story", onOpen, children, label }) {
  return (
    <Tag role="button" tabIndex={0} className={className} aria-label={label}
      onClick={onOpen}
      onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onOpen(); } }}>
      {children}
    </Tag>
  );
}

export function Ticker({ items }) {
  const row = items.map((a, i) => <span key={i}><b>{a.section}</b>{plain(a.title)}</span>);
  return (
    <div className="ticker" aria-label="In this issue">
      <div className="track">{row}{items.map((a, i) => <span key={"b" + i} aria-hidden="true"><b>{a.section}</b>{plain(a.title)}</span>)}</div>
    </div>
  );
}

// Team photos (only where a page passes `photos`): src/assets/images/team/<name-in-lowercase-with-dashes>.jpg,
// e.g. "Amna Billoo" -> team/amna-billoo.jpg. A name with no photo keeps its coloured initial.
export const teamPhotoPath = n => `images/team/${n.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}.jpg`;

export function Team({ team, photos = false, lead = [] }) {
  let k = 0;
  const face = (n, cls = "") => {
    const src = photos ? imageUrl(teamPhotoPath(n)) : null;
    return src
      ? <img className={`mono tface ${cls}`} src={src} alt={n} loading="lazy" decoding="async" width="96" height="96" />
      : <span className={`mono ${cls}`} style={{ background: monoColors[k++ % 3] }}>{initial(n)}</span>;
  };
  // `lead` roles (e.g. Editor-in-Chief) are shown first, larger, above the rest of the team.
  const heads = lead.filter(r => team[r]);
  return (
    <>
    {heads.length > 0 && (
      <div className="team-lead">
        {heads.map(role => team[role].map(n => (
          <div key={role + n} className="team-lead-card">{face(n, "big")}<div><small>{role}</small><b>{n}</b></div></div>
        )))}
      </div>
    )}
    <div className={photos ? "team team-photos" : "team"}>
      {Object.entries(team).filter(([role]) => !heads.includes(role)).map(([role, names]) => (
        <div key={role}>
          <h3>{role}</h3>
          <ul>
            {names.map(n => <li key={n}>{face(n)}{n}</li>)}
          </ul>
        </div>
      ))}
    </div>
    </>
  );
}

export function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div><div className="name">The Pakistan Naama</div><small>{GROUP}</small></div>
        <div className="links">
          {SOCIAL.map(s => <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer">{s.label}</a>)}
        </div>
        <small className="site-credit">Website designed and built by Muhammad Hamdan and M. Suleman Khan</small>
      </div>
    </footer>
  );
}

export function Toast() {
  const [msg, setMsg] = useState("");
  useEffect(() => {
    let t;
    const on = e => { setMsg(e.detail); clearTimeout(t); t = setTimeout(() => setMsg(""), 2200); };
    window.addEventListener("naama-toast", on);
    return () => { window.removeEventListener("naama-toast", on); clearTimeout(t); };
  }, []);
  return msg ? <div className="toast" role="status">{msg}</div> : null;
}

export function ScoreList({ scores }) {
  if (!scores?.length) return null;
  return (
    <ul className="scores">
      {scores.map(s => (
        <li key={s.dish}><span>{s.dish}</span>
          {s.score == null ? <b className="none">Rating to come</b> : <b>{s.score}/10</b>}
        </li>
      ))}
    </ul>
  );
}
