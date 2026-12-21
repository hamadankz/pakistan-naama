import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ALL_ARTICLES, ISSUE_01, ISSUE_02, ISSUE_03, articleRoute, findArticle } from "../lib/articles.js";

/* "Ask Naama": a reader guide for all three issues.
   AI mode: questions go to /api/ask (Claude, via the Netlify function) when the site has an ANTHROPIC_API_KEY.
   Offline mode: answers by searching every issue right here in the browser. */

const STOP = new Set("the and for are was were with what who whom which when where why how does did this that from into about your you can could would should tell me any all of in on at to is it an a be by or as do i we they them their there".split(" "));
const SUGGEST = ["What's in the Winter Edition?", "Is Apple Pay in Pakistan now?", "Who won Home Fixtures 2026?", "Show me the food stories"];

function offlineAnswer(q) {
  const s = q.toLowerCase();
  const terms = s.split(/[^a-z0-9']+/).filter(w => w.length > 2 && !STOP.has(w));
  const scored = ALL_ARTICLES.map(({ issue, a }) => {
    const t = `${a.title}`.toLowerCase(), meta = `${a.section} ${a.author}`.toLowerCase(), dek = `${a.dek}`.toLowerCase(), body = (a.body || []).join(" ").toLowerCase();
    let score = 0;
    for (const w of terms) score += (t.includes(w) ? 6 : 0) + (meta.includes(w) ? 4 : 0) + (dek.includes(w) ? 2 : 0) + Math.min(3, body.split(w).length - 1);
    return { issue, a, score };
  }).filter(x => x.score > 0).sort((x, y) => y.score - x.score).slice(0, 3);

  const facts = [];
  const S = ISSUE_02.sports;
  if (/home fixtures|won|winner|points|delegation|lse|giki|lums/.test(s)) facts.push(`Home Fixtures 2026 final points: ${S.standings.map(x => `${x.team} ${x.points}`).join(", ")}. LSE won the Best Delegation award. ${S.stats.map(x => `${x.n} ${x.l}`).join("; ")}.`);
  const E3 = ISSUE_03.entertainment;
  if (/winter|issue 0?3|third issue|latest|december|new issue/.test(s)) facts.push(`Issue 03, the ${ISSUE_03.issue.edition} (${ISSUE_03.issue.month}), leads with “${ISSUE_03.cover.title}” by ${ISSUE_03.cover.author}. It also has Apple Pay in Pakistan, Lahore's winter fests, a hostel goodbye, two columns, two sports columns with Bite-Size Headlines, Karachi Roads, a book review, and a Winter Break page with a playlist, crossword, emoji quiz and Desi Bingo.`);
  if (/playlist|song|music/.test(s)) facts.push(`Issue 03's playlist “${E3.playlist.title}” is by ${E3.by}: ${E3.playlist.songs.map(x => x.title).join(", ")}.`);
  if (/playlist|song|music/.test(s)) facts.push(`Issue 02's playlist “${ISSUE_02.entertainment.playlist.title}” is by ${ISSUE_02.entertainment.by}: ${ISSUE_02.entertainment.playlist.songs.map(x => x.title).join(", ")}. Issue 01 has “The Autumnal Playlist” (${ISSUE_01.playlist.length} songs).`);
  const T = ISSUE_03.team;
  if (/team|editor|who made|writers|reporter|website|credit/.test(s)) facts.push(`Editor-in-Chief: ${T["Editor-in-Chief"].join(", ")}. Deputy Editor: ${T["Deputy Editor"].join(", ")}. Issue 03 writers: ${T.Writers.join(", ")}. Reporters: ${T.Reporters.join(", ")}. The full credits are in the Team section of each issue.`);
  if (/military|aid/.test(s)) facts.push("Subhan Ali's column on foreign military aid, first planned for Issue 02, is in Issue 03 as “The Blue Wave Reaches Islamabad”, edited by Amna Billoo.");
  if (/smog/.test(s)) facts.push("Issue 01 also has a short sample piece, “Autumn, or Smog Season?”. Issue 02's main story, “The Unwelcome Guest: Smog” by Subhan Ali, is the full report.");
  if (/puzzle|sudoku|crossword|word search|maze|game|bingo|emoji|quiz/.test(s)) facts.push("Puzzles: Issue 01 has a crossword (Archaeological Sites of Pakistan) and a sudoku; Issue 02 has a word search (Pakistani Street Food), a sudoku, a maze and a political cartoon; Issue 03 has a Christmas and New Year crossword with clues, a guess-the-movie emoji quiz, Desi Bingo and a political cartoon, “Escaping the tax net”, all by Alesha Mushtaq.");
  if (/book|review|yesteryear|tradwife/.test(s)) facts.push(`Issue 03 reviews ${ISSUE_03.review.book.title} by ${ISSUE_03.review.book.by}: ${ISSUE_03.review.author} gives it ${ISSUE_03.review.rating} stars out of 5.`);

  if (!scored.length && !facts.length) return { text: "I couldn't find that in any issue. Try asking about running in Lahore, Apple Pay, Kartarpur, Home Fixtures, Lahore's food, the playlists, the puzzles or the team.", links: [] };
  const text = [facts.join("\n\n"), scored.length ? "These stories look closest to your question:" : ""].filter(Boolean).join("\n\n");
  const clean = s => String(s || "").replace(/\[|\]/g, "");
  return { text, links: scored.map(({ issue, a }) => ({ issue, id: a.id, title: clean(a.title), sub: `Issue ${issue} · ${a.section}${a.author ? " · " + clean(a.author) : ""}` })) };
}

// Turn "[[article-id]]" citations in AI answers into links.
function withCitations(text, go) {
  const parts = text.split(/\[\[([a-z0-9-]+)\]\]/g);
  return parts.map((p, i) => {
    if (i % 2 === 0) return p;
    const hit = findArticle(p);
    return hit ? <button key={i} className="na-cite" onClick={() => go(hit.issue, p)}>{hit.a.title} →</button> : null;
  });
}

export function AskNaama() {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState("checking"); // "ai" | "offline" | "checking"
  const [msgs, setMsgs] = useState([{ role: "assistant", text: "Salaam! I'm Naama. Ask me anything about Issues 01, 02 or 03: the stories, the writers, the sports results, the playlists, the puzzles or the team." }]);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const list = useRef(null), input = useRef(null), checked = useRef(false);
  const navigate = useNavigate();

  useEffect(() => {
    const on = () => setOpen(true);
    window.addEventListener("naama-ask-open", on);
    return () => window.removeEventListener("naama-ask-open", on);
  }, []);
  useEffect(() => {
    if (!open || checked.current) return;
    checked.current = true;
    fetch("/api/ask", { headers: { Accept: "application/json" } })
      .then(r => (r.ok && (r.headers.get("content-type") || "").includes("json") ? r.json() : null))
      .then(d => setMode(d && d.ai ? "ai" : "offline"))
      .catch(() => setMode("offline"));
  }, [open]);
  useEffect(() => { if (open) input.current?.focus(); }, [open]);
  useEffect(() => { list.current?.scrollTo({ top: list.current.scrollHeight }); }, [msgs]);
  useEffect(() => {
    if (!open) return;
    const key = e => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [open]);

  const go = (issue, id) => { navigate(articleRoute(issue, id), { state: { fromList: true } }); if (matchMedia("(max-width: 600px)").matches) setOpen(false); };

  const answerOffline = question => setMsgs(m => [...m, { role: "assistant", ...offlineAnswer(question) }]);

  async function ask(question) {
    const text = question.trim();
    if (!text || busy) return;
    setQ("");
    const history = msgs.filter(m => m.text && !m.intro).slice(1).map(m => ({ role: m.role, text: m.text }));
    setMsgs(m => [...m, { role: "user", text }]);
    if (mode !== "ai") return answerOffline(text);
    setBusy(true);
    try {
      const res = await fetch("/api/ask", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question: text, history }) });
      const type = res.headers.get("content-type") || "";
      if (!res.ok) {
        const err = type.includes("json") ? (await res.json()).error : null;
        if (res.status === 503 || res.status === 404 || !err) { setMode("offline"); answerOffline(text); }
        else setMsgs(m => [...m, { role: "assistant", text: err }]);
        return;
      }
      setMsgs(m => [...m, { role: "assistant", text: "" }]);
      const reader = res.body.getReader(), dec = new TextDecoder();
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        const chunk = dec.decode(value, { stream: true });
        setMsgs(m => { const c = [...m]; c[c.length - 1] = { ...c[c.length - 1], text: c[c.length - 1].text + chunk }; return c; });
      }
    } catch {
      setMode("offline");
      answerOffline(text);
    } finally { setBusy(false); }
  }

  if (!open) return <button className="na-launch" onClick={() => setOpen(true)} aria-label="Ask Naama, the reader guide">✦ <span>Ask Naama</span></button>;

  return (
    <section className="na-panel" role="dialog" aria-label="Ask Naama">
      <header className="na-head">
        <div><b>✦ Ask Naama</b><span>Your guide to all three issues</span></div>
        <button className="na-x" onClick={() => setOpen(false)} aria-label="Close Ask Naama">✕</button>
      </header>
      <div className="na-list" ref={list} aria-live="polite">
        {msgs.map((m, i) => (
          <div key={i} className={`na-msg ${m.role}`}>
            {m.text ? <p>{m.role === "assistant" ? withCitations(m.text, go) : m.text}</p> : <p className="na-typing">Naama is writing…</p>}
            {m.links?.length ? (
              <ul className="na-links">{m.links.map(l => <li key={l.id}><button onClick={() => go(l.issue, l.id)}><b>{l.title}</b><span>{l.sub}</span></button></li>)}</ul>
            ) : null}
          </div>
        ))}
        {msgs.length === 1 && <div className="na-suggest">{SUGGEST.map(s => <button key={s} onClick={() => ask(s)}>{s}</button>)}</div>}
      </div>
      <form className="na-form" onSubmit={e => { e.preventDefault(); ask(q); }}>
        <input ref={input} value={q} onChange={e => setQ(e.target.value)} placeholder="Ask about a story, writer or result…" maxLength={600} aria-label="Your question" />
        <button className="btn" disabled={busy || !q.trim()}>{busy ? "…" : "Ask"}</button>
      </form>
      <p className="na-note">
        {mode === "ai" ? "Answers are written by Claude (AI) from the three issues and can be wrong. Your questions are sent to Anthropic to be answered."
          : mode === "offline" ? "Offline mode: answers come from searching the three issues on this site."
          : "Connecting…"}
      </p>
    </section>
  );
}
