import { Link } from "react-router-dom";
import { ISSUE_02, ISSUE_03 } from "../lib/articles.js";
import { imageUrl } from "../lib/images.js";
import { initial, monoColors, today } from "../lib/text.js";
import { usePage, useTheme } from "../lib/theme.js";
import { Footer, teamPhotoPath } from "../components/common.jsx";
import { openAskNaama } from "../components/FtHeader.jsx";
import { TEAM, WEBSITE_STORY } from "../content/team.js";

/* #/team: everyone behind the paper, with photos and what each person did in each issue (read from the issues' credits). */

// "Name: what they did" / "Name (what they did)" / "Name (role): what they did" / "A and B: what they did"
function parseCredit(line) {
  const m = String(line).match(/^([^:(]+?)\s*(?:\(([^)]*)\))?\s*(?::\s*(.*))?$/);
  if (!m) return null;
  return { names: m[1].split(/\s+and\s+|,\s*/).map(s => s.trim()), text: (m[3] || m[2] || "").trim() };
}
const ISSUES = [["Issue 03", ISSUE_03.credits], ["Issue 02", ISSUE_02.credits]];
function workOf(person) {
  const names = [person.name, ...(person.as || [])];
  const out = [];
  for (const [issue, credits] of ISSUES) {
    for (const [area, lines] of Object.entries(credits || {})) {
      for (const line of lines) {
        const c = parseCredit(line);
        if (!c || !c.text || !c.names.some(n => names.includes(n))) continue;
        // Same work credited in two issues (e.g. the website): one line, "Issues 03 & 02".
        const same = out.find(w => w.area === area && w.text === c.text);
        if (same) same.issue = `Issues ${same.issue.replace(/^Issues? /, "")} & ${issue.replace("Issue ", "")}`;
        else out.push({ issue, area, text: c.text });
      }
    }
  }
  return out;
}

let colour = 0;
function Face({ name, big = false }) {
  const src = imageUrl(teamPhotoPath(name));
  return src
    ? <img className={`tp-face${big ? " big" : ""}`} src={src} alt={name} loading={big ? "eager" : "lazy"} decoding="async" />
    : <span className={`tp-face tp-initial${big ? " big" : ""}`} style={{ color: monoColors[colour++ % 3] }} aria-hidden="true">{initial(name)}</span>;
}

function Work({ items }) {
  if (!items.length) return null;
  return (
    <ul className="tp-work">
      {items.map((w, i) => <li key={i}><span className="label">{w.issue} · {w.area}</span>{w.text}</li>)}
    </ul>
  );
}

export default function TeamPage() {
  usePage("home", "The Team · The Pakistan Naama");
  const theme = useTheme();
  const leads = TEAM.flatMap(d => d.people.filter(p => p.lead));
  const total = TEAM.reduce((n, d) => n + d.people.length, 0);
  return (
    <>
      <div className="topbar"><div className="wrap">
        <span>{today()}</span>
        <div className="tools">
          <Link className="icon-btn" to="/">All issues</Link>
          <button className="icon-btn" onClick={openAskNaama}>Ask Naama</button>
          <button className="icon-btn" aria-label="Switch light or dark" onClick={theme.toggle}>{theme.label}</button>
        </div>
      </div></div>

      <header className="tp-head wrap">
        <Link to="/" className="tp-brand">The Pakistan Naama</Link>
        <h1>The Team</h1>
        <p>{total} students of POL 268 at LUMS, who wrote, reported, edited, photographed and published three issues between October and December 2026.</p>
      </header>

      <main className="wrap tp-main">
        <section className="tp-leads" aria-label="Editors">
          {leads.map(p => (
            <article key={p.name} className="tp-lead">
              <Face name={p.name} big />
              <div>
                <span className="label">{p.role}</span>
                <h2>{p.name}</h2>
                <Work items={p.work || workOf(p)} />
              </div>
            </article>
          ))}
        </section>

        {TEAM.map(d => {
          const people = d.people.filter(p => !p.lead);
          if (!people.length) return null;
          return (
            <section key={d.dept} className="tp-dept">
              <h2 className="tp-dept-title">{d.dept}<small>{people.length}</small></h2>
              <div className="tp-grid">
                {people.map(p => (
                  <article key={p.name} className="tp-card">
                    <Face name={p.name} />
                    <div>
                      <h3>{p.name}</h3>
                      <span className="label">{p.role}</span>
                      <Work items={p.work || workOf(p)} />
                    </div>
                  </article>
                ))}
              </div>
              {d.dept === "Website" && (
                <div className="tp-story">
                  <h3>{WEBSITE_STORY.title}</h3>
                  <ol>{WEBSITE_STORY.steps.map((s, i) => <li key={i}>{s}</li>)}</ol>
                </div>
              )}
            </section>
          );
        })}

        <div className="tp-back">
          <Link className="btn" to="/issue-03">Read Issue 03</Link>
          <Link className="btn ghost" to="/">All issues</Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
