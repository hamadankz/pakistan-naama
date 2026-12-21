import { useState } from "react";
import { Link } from "react-router-dom";
import { ALL_ARTICLES, articleRoute } from "../lib/articles.js";
import { TOPICS, topicOf } from "../lib/archive.js";
import { imageUrl } from "../lib/images.js";
import { plain } from "../lib/text.js";

/* Home page: every story from all three issues in one list, newest issue first. Filter by issue, topic or words. */
export function Archive() {
  const [issue, setIssue] = useState("All");
  const [topic, setTopic] = useState("All");
  const [q, setQ] = useState("");
  const s = q.trim().toLowerCase();
  const list = [...ALL_ARTICLES].sort((x, y) => y.issue.localeCompare(x.issue))
    .filter(({ issue: i, a }) => (issue === "All" || i === issue) && (topic === "All" || topicOf(a) === topic)
      && (!s || [a.title, a.dek, a.author, a.section, ...(a.body || [])].join(" ").toLowerCase().includes(s)));
  const chips = (vals, cur, set, label) => (
    <div className="arch-chips" role="group" aria-label={label}>
      {vals.map(v => <button key={v} aria-pressed={cur === v} onClick={() => set(v)}>{v === "All" ? `All ${label.toLowerCase()}` : label === "Issues" ? `Issue ${v}` : v}</button>)}
    </div>
  );
  return (
    <section className="archive" aria-labelledby="arch-h">
      <div className="sec-head"><h2 id="arch-h">Every story</h2><p>All three issues in one place. Filter by issue or topic, or type a word.</p></div>
      <div className="arch-tools">
        {chips(["All", "03", "02", "01"], issue, setIssue, "Issues")}
        {chips(["All", ...TOPICS], topic, setTopic, "Topics")}
        <input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Search all three issues: Lahore, cricket, chai…" aria-label="Search all three issues" />
        <span className="arch-count" aria-live="polite">{list.length} {list.length === 1 ? "story" : "stories"}</span>
      </div>
      <ul className="arch-list">
        {list.map(({ issue: i, a }) => (
          <li key={a.id}>
            <Link to={articleRoute(i, a.id)} className={`i${Number(i)}`}>
              {imageUrl(a.image) ? <img src={imageUrl(a.image)} alt="" loading="lazy" /> : <span className="arch-no" aria-hidden="true">{i}</span>}
              <span className="t"><small>Issue {i} · {a.section}{a.sample ? " · sample text" : ""}</small><b>{plain(a.title)}</b>{a.author ? <em>{plain(a.author)}</em> : null}</span>
            </Link>
          </li>
        ))}
        {!list.length ? <li className="arch-count">Nothing matches. Try another word or clear the filters.</li> : null}
      </ul>
    </section>
  );
}
