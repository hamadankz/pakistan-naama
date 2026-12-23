import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { ISSUE_03 as C, ARTICLES_03 as ALL } from "../lib/articles.js";
import { imageUrl, thumbUrl } from "../lib/images.js";
import { readTime, today } from "../lib/text.js";
import { usePage, useTheme } from "../lib/theme.js";
import { SectionLink, useSections } from "../lib/sections.jsx";
import { Footer, teamPhotoPath } from "../components/common.jsx";
import { TEAM } from "../content/team.js";
import { Reader, SearchOverlay, useSearchShortcut } from "../components/Overlays.jsx";
import { Book } from "../components/Book.jsx";
import { Gallery, useLightbox } from "../components/Gallery.jsx";
import { openAskNaama } from "../components/FtHeader.jsx";
import { ClueCrossword, DesiBingo, EmojiQuiz, SongList } from "../components/WinterBreak.jsx";
import "../styles/issue3.css";

const BASE = "/issue-03";
// Cards on the page use the small previews (fast); the reader and the photo viewer load the full photos.
const Img = ({ src, alt = "", eager = false, className }) => {
  const u = thumbUrl(src);
  return u ? <img src={u} alt={alt} loading={eager ? "eager" : "lazy"} decoding="async" className={className} /> : null;
};

// Opening lines of a piece, for cards where the writer gave no standfirst.
const lede = (a, max = 210) => {
  if (a.dek) return a.dek;
  const p = (a.body || []).find(x => !/^(## |!img |~ |> |- |\+ )/.test(x)) || "";
  if (p.length <= max) return p;
  const cut = p.slice(0, max);
  return cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:]$/, "") + "…";
};
const by = a => (a.author ? `By ${a.author}` : "Writer to be confirmed");

const TEAM_PEOPLE = TEAM.flatMap(d => d.people);
const TEAM_COUNT = TEAM_PEOPLE.length;
const TEAM_FACES = TEAM_PEOPLE.map(p => imageUrl(teamPhotoPath(p.name))).filter(Boolean).slice(0, 8);

const NAV = [
  ["cover", "Cover"], ["contents", "Contents"], ["features", "Features"], ["opinion", "Opinion"], ["sports", "Sports"],
  ["karachi", "Karachi"], ["books", "Books"], ["photos", "Photos"], ["winter", "Winter Break"], ["issue", "Read the Issue"], ["team", "Credits"],
];

/* ISSUE 03 · WINTER EDITION · DECEMBER 2026 */
export default function Issue03() {
  usePage("w3", "The Pakistan Naama · Issue 03 · Winter Edition");
  const theme = useTheme();
  const { articleId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const active = useSections();
  const lightbox = useLightbox();
  const [searching, setSearching] = useState(false);
  const openSearch = useCallback(() => setSearching(true), []);
  useSearchShortcut(openSearch);

  const open = id => { setSearching(false); navigate(`${BASE}/${id}`, { state: { fromList: true } }); };
  const close = useCallback(() => (location.state?.fromList ? navigate(-1) : navigate(BASE, { replace: true })), [location.state, navigate]);
  const reading = articleId ? ALL.find(a => a.id === articleId) : null;
  useEffect(() => { if (articleId && !reading) navigate(BASE, { replace: true }); }, [articleId, reading, navigate]);

  // No empty photo boxes and no waiting: after the page has loaded, fetch the small previews for the rest of the page,
  // then the full photos inside the articles, two at a time in the background. Any tap pauses this for a few seconds
  // so whatever the reader just opened gets the whole connection.
  useEffect(() => {
    let stop = false, pausedUntil = 0, timer = 0;
    const pause = () => { pausedUntil = Date.now() + 3000; };
    const start = () => {
      if (stop) return;
      document.querySelectorAll("body.w3 main img[loading='lazy']").forEach(i => { i.loading = "eager"; });
      const urls = [...new Set(ALL.flatMap(a => [a.image, ...(a.body || []).filter(p => p.startsWith("!img ")).map(p => p.slice(5).split("|")[0])]).map(imageUrl).filter(Boolean))];
      const next = () => {
        if (stop || !urls.length) return;
        const wait = pausedUntil - Date.now();
        if (wait > 0) { timer = setTimeout(next, wait); return; }
        const im = new Image(); im.decoding = "async"; im.onload = im.onerror = next; im.src = urls.shift();
      };
      timer = setTimeout(() => { next(); next(); }, 1500);   // let the page's own previews go first
    };
    const begin = () => { timer = setTimeout(() => ("requestIdleCallback" in window ? requestIdleCallback(start, { timeout: 2000 }) : start()), 300); };
    document.addEventListener("pointerdown", pause, true);
    if (document.readyState === "complete") begin(); else window.addEventListener("load", begin, { once: true });
    return () => { stop = true; clearTimeout(timer); document.removeEventListener("pointerdown", pause, true); window.removeEventListener("load", begin); };
  }, []);

  const cover = C.cover, [apple, fest, four] = C.features, K = C.karachi, R = C.review, E = C.entertainment, TV = C.screen, GL = ALL.find(a => a.id === "unwritten-dictionary");
  const S = C.sports, H = S.headlines;
  const [sport, setSport] = useState("All");
  const sportsList = ["All", ...new Set(H.sports)];
  const shownHeads = H.items.map((h, i) => ({ h, s: H.sports[i], n: i + 1 })).filter(x => sport === "All" || x.s === sport);

  const go = (e, id) => { e.preventDefault(); open(id); };
  const card = a => ({ role: "button", tabIndex: 0, "aria-label": a.title, onClick: () => open(a.id), onKeyDown: e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(a.id); } } });

  const renderPage = (p, n) => {
    if (p.kind === "cover") return <div className="pg w3-pg-cover"><span className="label">{C.issue.edition}</span><div className="big">The Pakistan Naama</div><p>{cover.title}</p><span className="pno">{C.issue.month}</span></div>;
    if (p.kind === "end") return <div className="pg w3-pg-end"><div className="big">Shukriya</div><p>Thanks for reading the Winter Edition. See you in the new year.</p><SectionLink base={BASE} id="winter" className="w3-btn">Play Winter Break</SectionLink></div>;
    let inner;
    if (p.kind === "contents") inner = <><span className="label">Contents</span><h3>In this issue</h3><ol>{ALL.map(a => <li key={a.id}><button className="linky" onClick={() => open(a.id)}>{a.title}</button></li>)}</ol></>;
    else if (p.kind === "credits") inner = <><span className="label">Credits</span><h3>Made by</h3>{Object.entries(C.credits).map(([r, ns]) => <p key={r} style={{ fontSize: ".88rem" }}><strong>{r}:</strong> {ns.map(x => x.split(":")[0]).join(", ")}</p>)}</>;
    else if (p.kind === "photo") inner = <><Img src="images/issue3/run/run-04.jpg" alt="" className="pg-photo" /><span className="label">Photos of the Issue</span><p>{C.photos.dek}</p></>;
    else { const a = p.a; inner = <>{a.image ? <Img src={a.image} alt="" className="pg-photo" /> : null}<span className="label">{a.section}</span><h3>{a.title}</h3><p>{lede(a, 160)}</p><span className="byline">{by(a)} · {readTime(a)}</span><button className="w3-btn ghost small" style={{ alignSelf: "flex-start" }} onClick={() => open(a.id)}>Read in full</button></>; }
    return <div className="pg">{inner}<span className="pno">Page {n}</span></div>;
  };

  return (
    <>
      <div className="w3-top"><div className="wrap">
        <span className="w3-issues"><Link to="/" className="w3-home">← All issues</Link><Link to="/issue-02">Issue 02</Link><Link to="/issue-01">Issue 01</Link></span>
        <span className="w3-date">{today()}</span>
        <div className="w3-tools">
          <button onClick={openSearch}>Search</button>
          <button onClick={openAskNaama}>Ask Naama</button>
          <button aria-label="Switch light or dark" onClick={theme.toggle}>{theme.label}</button>
        </div>
      </div></div>

      <header className="w3-mast">
        <div className="w3-snow" aria-hidden="true" />
        <div className="wrap w3-mast-in">
          <span className="w3-stamp">Winter<br />Edition</span>
          <p className="w3-kick">Issue 03 · {C.issue.month} · POL 268 · LUMS</p>
          <h1>The Pakistan Naama</h1>
          <div className="w3-urdu" lang="ur">پاکستان نامہ</div>
          <p className="w3-tag">{C.issue.tagline}</p>
        </div>
      </header>

      <nav className="w3-nav" aria-label="Sections"><div className="wrap">
        {NAV.map(([id, label]) => <SectionLink key={id} base={BASE} id={id} active={active}>{label}</SectionLink>)}
        <Link className="w3-nav-team" to="/team">The Team</Link>
        <Link className="w3-nav-issue first" to="/issue-02">Issue 02 →</Link>
        <Link className="w3-nav-issue" to="/issue-01">Issue 01 →</Link>
      </div></nav>

      <main>
        {/* ---------- COVER ---------- */}
        <section className="block w3-cover" id="cover">
          <div className="wrap w3-cover-in">
            <div className="w3-cover-text">
              <span className="w3-kicker">{cover.section}</span>
              <h2><a href={`#${BASE}/${cover.id}`} onClick={e => go(e, cover.id)}><span>Run,</span> <span>Lahore,</span> <em>Run</em></a></h2>
              <p className="w3-dek">{cover.dek}</p>
              <p className="w3-by">By <b>{cover.author}</b> · Interviews by Alizay Khanzada · Photos by Mymnah Faraz · {readTime(cover)}</p>
              <button className="w3-btn big" onClick={() => open(cover.id)}>Read the cover story →</button>
            </div>
            <div className="w3-polaroids" {...card(cover)}>
              <figure className="p1"><Img src="images/issue3/run/run-04.jpg" alt="Runners at the start line" eager /></figure>
              <figure className="p2"><Img src={cover.image} alt={cover.imageCap} eager /></figure>
              <figure className="p3"><Img src="images/issue3/run/run-05.jpg" alt="Finisher medals" eager /></figure>
            </div>
          </div>
          <div className="wrap"><ul className="w3-stats">{cover.stats.map(s => <li key={s.n}><b>{s.n}</b><span>{s.l}</span></li>)}</ul></div>
        </section>

        {/* ---------- CONTENTS ---------- */}
        <section className="block wrap w3-contents" id="contents">
          <div className="w3-head"><span className="w3-num">00</span><h2>In this issue</h2><p>{ALL.length} pieces, three puzzles and a playlist. Press <kbd>/</kbd> to search.</p></div>
          <ol className="w3-toc">
            {ALL.map((a, i) => (
              <li key={a.id}><a href={`#${BASE}/${a.id}`} onClick={e => go(e, a.id)}>
                <span className="n">{String(i + 1).padStart(2, "0")}</span>
                <span className="t"><small>{a.section}</small><b>{a.title}</b><em>{a.author || "Column"}</em></span>
                <span className="arrow" aria-hidden="true">→</span>
              </a></li>
            ))}
            <li><SectionLink base={BASE} id="winter"><span className="n">{String(ALL.length + 1).padStart(2, "0")}</span><span className="t"><small>Winter Break</small><b>Playlist, cartoon, crossword, emoji quiz and Desi Bingo</b><em>{E.by}</em></span><span className="arrow" aria-hidden="true">→</span></SectionLink></li>
          </ol>
        </section>

        {/* ---------- FEATURES ---------- */}
        <section className="block wrap" id="features">
          <div className="w3-head"><span className="w3-num">01</span><h2>Features</h2><p>Phones, fests and the last week of term.</p></div>

          <article className="w3-feature" {...card(apple)}>
            <div className="w3-feature-img"><Img src={apple.image} alt="Paying with a phone at a card machine" /><span className="w3-chip">{apple.section}</span></div>
            <div className="w3-feature-text">
              <h3>{apple.title}</h3>
              <p className="w3-dek">{apple.dek}</p>
              <blockquote className="w3-quote">{apple.quote}</blockquote>
              <p className="w3-by">{by(apple)} · Edited by {apple.editor} · {readTime(apple)}</p>
            </div>
          </article>

          <div className="w3-fest">
            <article className="w3-fest-main" {...card(fest)}>
              <Img src={fest.image} alt="Food stalls and the crowd at a winter fest" />
              <div className="w3-fest-over">
                <span className="w3-chip">{fest.section}</span>
                <h3>{fest.title}</h3>
                <p>{lede(fest, 190)}</p>
                <p className="w3-by">{by(fest)} · Photos by Javeria Tariq and Fatima Zahid · {readTime(fest)}</p>
              </div>
            </article>
            <div className="w3-rated">
              <h4>Rated at the DHA Farmers’ Market</h4>
              {fest.rated.map(r => (
                <button key={r.name} className="w3-rated-item" onClick={() => open(fest.id)}>
                  <Img src={r.image} alt={r.name} />
                  <span><b>{r.name}</b>{r.what}</span>
                </button>
              ))}
              <p className="w3-quote small">{fest.quote}</p>
            </div>
          </div>

          <article className="w3-letter" {...card(four)}>
            <figure className="w3-letter-photo"><Img src={four.image} alt="Packed suitcases in a hostel room" /><figcaption>{four.imageCap}</figcaption></figure>
            <div className="w3-letter-text">
              <span className="w3-chip">{four.section}</span>
              <h3>{four.title}</h3>
              <p className="w3-first">{lede(four, 260)}</p>
              <blockquote className="w3-quote">{four.quote}</blockquote>
              <p className="w3-by">{by(four)} · {readTime(four)}</p>
            </div>
          </article>
        </section>

        {/* ---------- OPINION ---------- */}
        <section className="block w3-dark" id="opinion">
          <div className="wrap">
            <div className="w3-head"><span className="w3-num">02</span><h2>Opinion</h2><p>Two columns: aid, and what Punjab puts first.</p></div>
            <div className="w3-ops">
              {C.opinion.map(a => (
                <article key={a.id} className="w3-op" {...card(a)}>
                  <div className="w3-op-img"><Img src={a.image} alt="" /></div>
                  <span className="w3-chip">{a.section}</span>
                  <h3>{a.title}</h3>
                  <blockquote>{a.quote}</blockquote>
                  <p>{lede(a, 180)}</p>
                  <p className="w3-by">{by(a)}{a.editor ? ` · Edited by ${a.editor}` : ""} · {readTime(a)}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- SPORTS ---------- */}
        <section className="block wrap" id="sports">
          <div className="w3-head"><span className="w3-num">03</span><h2>Sports</h2><p>By {S.by}: two columns and a fortnight of headlines.</p></div>
          <div className="w3-sports">
            {S.columns.map(a => (
              <article key={a.id} className="w3-col" {...card(a)}>
                <div className="w3-col-img"><Img src={a.image} alt="" /></div>
                <span className="w3-chip">{a.section}</span>
                <h3>{a.title}</h3>
                <p>{lede(a, 200)}</p>
                <blockquote className="w3-quote small">{a.quote}</blockquote>
                <p className="w3-by">{by(a)} · {readTime(a)}</p>
              </article>
            ))}
            <aside className="w3-board" aria-label={H.title}>
              <div className="w3-board-top"><h3>Bite-Size Headlines</h3><span>7th – 21st Dec</span></div>
              <div className="w3-filter" role="group" aria-label="Filter by sport">
                {sportsList.map(s => <button key={s} aria-pressed={sport === s} onClick={() => setSport(s)}>{s}</button>)}
              </div>
              <ol>{shownHeads.map(x => <li key={x.n}><span className="n">{String(x.n).padStart(2, "0")}</span><span><small>{x.s}</small>{x.h}</span></li>)}</ol>
            </aside>
          </div>
        </section>

        {/* ---------- KARACHI ROADS ---------- */}
        <section className="block w3-karachi" id="karachi">
          <div className="wrap">
            <div className="w3-head"><span className="w3-num">04</span><h2>{K.title}</h2><p>{by(K)}: what Karachi’s road names remember.</p></div>
            <div className="w3-k-intro" {...card(K)}>
              <Img src={K.image} alt="Karachi skyline" />
              <div><p className="w3-dek">{lede(K, 240)}</p><span className="w3-btn">Read the whole road trip →</span></div>
            </div>
            <ol className="w3-signs">
              {K.stops.map((s, i) => (
                <li key={s.name}>
                  <button className="w3-sign" onClick={() => open(K.id)} aria-label={`${s.name}: ${s.meaning}. Read Karachi Roads`}>
                    {s.image ? <Img src={s.image} alt="" /> : <span className="w3-sign-blank" aria-hidden="true">{i % 2 ? "↰" : "↱"}</span>}
                    <span className="plate"><b>{s.name}</b><small>{s.where}</small></span>
                    <span className="mean">{s.meaning}</span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ---------- BOOKS ---------- */}
        <section className="block wrap" id="books">
          <div className="w3-head"><span className="w3-num">05</span><h2>Books</h2><p>A spoiler-free review.</p></div>
          <article className="w3-bookrev" {...card(R)}>
            <div className="w3-bookcover" aria-hidden="true"><span className="spine" /><b>{R.book.title}</b><span>{R.book.by}</span><i>A novel</i></div>
            <div>
              <span className="w3-chip">{R.section}</span>
              <h3>{R.title}</h3>
              <div className="w3-stars" role="img" aria-label={`${R.rating} out of 5 stars`}><span style={{ width: `${(R.rating / 5) * 100}%` }}>★★★★★</span>★★★★★</div>
              <p>{lede(R, 300)}</p>
              <p className="w3-by">{by(R)} · Edited by {R.editor} · {readTime(R)}</p>
            </div>
          </article>
        </section>

        {/* ---------- PHOTOS ---------- */}
        <section className="block wrap" id="photos">
          <div className="w3-head"><span className="w3-num">06</span><h2>{C.photos.title}</h2><p>{C.photos.dek} Tap a photo to enlarge.</p></div>
          <Gallery photos={C.photos.list} onOpen={lightbox.open} className="gallery w3-gallery" />
        </section>

        {/* ---------- WINTER BREAK ---------- */}
        <section className="block w3-winter" id="winter">
          <div className="wrap">
            <div className="w3-head"><span className="w3-num">07</span><h2>Winter Break</h2><p>On screen: {TV.author} on the drama everyone is watching. {C.glossary.author}’s dictionary of the phrases we grew up with. Then a playlist, a cartoon and three games by {E.by}, edited by {E.editor}.</p></div>
            <article className="w3-screen" {...card(TV)}>
              <Img src={TV.image} alt={TV.imageCap} />
              <div>
                <span className="w3-chip">On Screen · {TV.show.title}</span>
                <h3>{TV.title}</h3>
                <p className="w3-dek">{lede(TV, 260)}</p>
                <p className="w3-by">{by(TV)} · {readTime(TV)}</p>
                <span className="w3-btn">Read the essay →</span>
              </div>
            </article>
            {GL && (
              <article className="w3-gloss" {...card(GL)}>
                <div className="w3-gloss-text">
                  <span className="w3-chip">Glossary · {C.glossary.entries.length} entries</span>
                  <h3>The Unwritten Dictionary</h3>
                  <p className="w3-gloss-sub">A Brief Glossary of Pakistani Common Sense</p>
                  <p className="w3-dek">{GL.dek}</p>
                  <p className="w3-by">{by(GL)} · Edited by {GL.editor} · {readTime(GL)}</p>
                  <span className="w3-btn">Open the dictionary →</span>
                </div>
                <ul className="w3-gloss-words" aria-label="Words in the glossary">
                  {C.glossary.entries.map(e => (
                    <li key={e.word}><b lang="ur" dir="rtl">{e.urdu}</b><span>{e.word}</span><small>{e.gloss}</small></li>
                  ))}
                </ul>
              </article>
            )}
            <div className="w3-fun">
              <div className="w3-fun-card songs-card"><SongList playlist={E.playlist} by={E.by} /></div>
              <figure className="w3-fun-card cartoon">
                <span className="w3-chip">Political Cartoon</span>
                <Img src={E.cartoon.image} alt={E.cartoon.alt} />
                <figcaption>“{E.cartoon.caption}”</figcaption><span className="byline">By {E.by}</span>
              </figure>
              <div className="w3-fun-card wide">
                <h3>{E.crossword.title}</h3>
                <p className="hint">Tap a square or a clue and type. Tap the same square again to switch between Across and Down.</p>
                <ClueCrossword data={E.crossword} />
              </div>
              <div className="w3-fun-card">
                <h3>{E.emoji.title}</h3>
                <p className="hint">Type a guess for each one, or tap Show.</p>
                <EmojiQuiz items={E.emoji.items} />
              </div>
              <div className="w3-fun-card bingo-card">
                <h3>{E.bingo.title}</h3>
                <p className="hint">{E.bingo.dek} Tap the ones that happened to you. <a href={E.bingo.link} target="_blank" rel="noopener noreferrer">See the original card</a>.</p>
                <DesiBingo squares={E.bingo.squares} free={E.bingo.free} />
              </div>
              {(C.pending || []).filter(p => p.where === "entertainment").map(p => (
                <div key={p.what} className="w3-fun-card w3-soon">
                  <span className="w3-chip">Coming soon</span>
                  <h3>{p.what}</h3>
                  <p className="hint">By {p.who.split(" (")[0]}. On its way to this page. Check back soon.</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- READ THE ISSUE ---------- */}
        <section className="block issue w3-bookwrap" id="issue">
          <div className="wrap">
            <div className="w3-head"><span className="w3-num">08</span><h2>Read the Issue</h2><p>Turn the pages of the Winter Edition. Arrow keys work too.</p></div>
            <Book pages={[{ kind: "cover" }, { kind: "contents" }, ...ALL.map(a => ({ a })), { kind: "credits" }, { kind: "end" }]} padPage={{ kind: "photo" }} renderPage={renderPage} />
          </div>
        </section>

        {/* ---------- TEAM ---------- */}
        <section className="block wrap" id="team" style={{ borderBottom: 0 }}>
          <div className="w3-head"><span className="w3-num">09</span><h2>Credits</h2><p>Who did what in this issue.</p></div>
          <Link className="w3-teamlink" to="/team">
            <span className="w3-teamlink-faces" aria-hidden="true">{TEAM_FACES.map(u => <img key={u} src={u} alt="" loading="lazy" decoding="async" />)}</span>
            <span><b>Meet the team</b><small>All {TEAM_COUNT} of us, with photos and what each person did, on a page of its own.</small></span>
            <span className="w3-btn">Open the team page →</span>
          </Link>
          <div className="credits w3-credits">
            {Object.entries(C.credits).map(([role, names]) => (
              <div key={role}><h3>Issue 03 {role}</h3><ul>{names.map(n => <li key={n}>{n}</li>)}</ul></div>
            ))}
            <div><h3>Photos from outside the team</h3><ul>{C.webPhotos.map(p => <li key={p.src}>{p.for}: <a href={p.page} target="_blank" rel="noopener noreferrer">{p.author}</a>, {p.license}</li>)}</ul></div>
          </div>
        </section>
      </main>

      <Footer />
      {reading && <Reader a={reading} edition={`${C.issue.edition} · ${C.issue.month}`} onClose={close} />}
      {searching && <SearchOverlay articles={ALL} placeholder="Try: Apple Pay, Strava, Karachi, PSL" onPick={open} onClose={() => setSearching(false)} />}
      {lightbox.element}
    </>
  );
}
