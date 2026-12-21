import { useCallback, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { ISSUE_01 as C, ARTICLES_01 as ALL } from "../lib/articles.js";
import { initial, monoColors, readTime, today } from "../lib/text.js";
import { usePage, useTheme } from "../lib/theme.js";
import { SectionLink, useSections } from "../lib/sections.jsx";
import { Badge, Fmt, Footer, Photo, Story, Team, Ticker } from "../components/common.jsx";
import { Reader, SearchOverlay, useSearchShortcut } from "../components/Overlays.jsx";
import { Book } from "../components/Book.jsx";
import { Crossword, Sudoku } from "../components/Puzzles.jsx";
import { Leaves } from "../components/Leaves.jsx";
import { Gallery, useLightbox } from "../components/Gallery.jsx";
import { mediaUrl } from "../lib/images.js";

const BASE = "/issue-01";
const By = ({ a, time = true }) => <span className="byline">{a.author ? <>By {a.author}{time ? " · " : ""}</> : null}{time ? readTime(a) : null}</span>;

/* ISSUE 01 · FALL EDITION — the page as first published (23 October 2026), rebuilt in React.
   Words, layout, colours, puzzles and the page-turning book are as they were; the draft notes in [brackets]
   are left out and the media team's café photos are added (see src/lib/articles.js). */
export default function Issue01() {
  usePage("", "The Pakistan Naama");
  const { articleId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const active = useSections();
  const lightbox = useLightbox();
  const [searching, setSearching] = useState(false);
  const openSearch = useCallback(() => setSearching(true), []);
  useSearchShortcut(openSearch);

  const open = id => { setSearching(false); navigate(`${BASE}/${id}`, { state: { fromList: true } }); };
  const close = useCallback(() => (location.state?.fromList ? navigate(-1) : navigate(BASE, { replace: true })), [location.state, navigate]);
  const reading = articleId ? ALL.find(a => a.id === articleId) : null;

  const m = C.main;
  const [first, ...rest] = m.title.split(/(\s)/);
  const note = C.editorsNote;
  const P = C.photos, clipUrl = mediaUrl(P.clip?.src);
  const reduceMotion = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const nav = [["cover", "Main Story"], ["columns", "Columns"], ["reports", "Reports"], ["photos", "Photos"], ["issue", "Read the Issue"], ["fun", "Entertainment"], ["team", "Team"]];

  const renderPage = (p, n) => {
    if (p.kind === "cover") return (
      <div className="pg coverpg"><span className="label">{C.issue.edition}</span><div className="big">The Pakistan Naama</div><p><Fmt text={m.title} /></p><span className="pno">{today()}</span></div>
    );
    if (p.kind === "end") return (
      <div className="pg endpg"><div className="big">Shukriya</div><p>Thanks for reading the Fall Edition.</p><SectionLink base={BASE} id="fun" className="btn">Play the puzzles</SectionLink></div>
    );
    let inner;
    if (p.kind === "contents") inner = (
      <><span className="label">Contents</span><h3>In this issue</h3>
        <ol>{ALL.map(a => <li key={a.id}><button className="linky" onClick={() => open(a.id)}><Fmt text={a.title} /></button> <span className="byline">· {a.section}</span></li>)}</ol></>
    );
    else if (p.kind === "note") inner = (
      <><span className="label">Editor's Note</span><h3>Welcome</h3><p style={{ fontFamily: "var(--f-head)", fontStyle: "italic" }}><Fmt text={note.text} /></p><span className="byline"><Fmt text={note.author} /></span></>
    );
    else { const a = p.a; inner = (
      <>{a.image ? <Photo src={a.image} cap={a.imageCap || undefined} /> : null}<span className="label">{a.section}</span><h3><Fmt text={a.title} /></h3><p><Fmt text={a.dek} /></p>
        <By a={a} />
        <button className="btn ghost" style={{ alignSelf: "flex-start" }} onClick={() => open(a.id)}>Read in full</button></>
    ); }
    return <div className="pg">{inner}<span className="pno">Page {n}</span></div>;
  };

  return (
    <>
      <div className="topbar"><div className="wrap">
        <span>{today()}</span>
        <div className="tools">
          <button className="icon-btn" aria-label="Search the issue" onClick={openSearch}>Search</button>
          <button className="icon-btn" aria-label="Switch light or dark" onClick={theme.toggle}>{theme.label}</button>
        </div>
      </div></div>

      <header className="masthead">
        <Leaves />
        <div className="inner wrap">
          <h1>The Pakistan Naama</h1>
          <div className="urdu" lang="ur">پاکستان نامہ</div>
          <div className="tag">Stories the usual narrative leaves out</div>
          <div className="edition">{C.issue.edition}</div>
        </div>
      </header>

      <nav className="sections" aria-label="Sections"><div className="wrap" id="nav">
        {nav.map(([id, label]) => <SectionLink key={id} base={BASE} id={id} active={active}>{label}</SectionLink>)}
        <Link className="next-issue new3" to="/issue-03">Issue 03 →</Link>
        <Link className="next-issue" to="/issue-02">Issue 02 →</Link>
        <Link className="all-issues" to="/">All issues</Link>
      </div></nav>
      <Ticker items={ALL} />

      <main>
        <section className="block wrap" id="cover">
          <div className="frontpage">
            <div id="lead">
              <Story className="story cover" onOpen={() => open(m.id)} label={m.title}>
                <Photo src={m.image} cap={m.imageCap || undefined} />
                <Badge a={m} /><span className="label">{m.section}</span>
                <h2><em>{first}</em>{rest.join("")}</h2>
                <p className="dek"><Fmt text={m.dek} /></p>
                <span className="meta">{m.author ? <span className="byline">By {m.author}</span> : null}<span className="byline">{m.author ? "· " : ""}{readTime(m)}</span><span className="btn">Read the story</span></span>
              </Story>
            </div>
            <aside className="side" id="side">
              {C.side.map(a => (
                <Story key={a.id} onOpen={() => open(a.id)} label={a.title}>
                  <Badge a={a} /><span className="label">{a.section}</span>
                  <h3><Fmt text={a.title} /></h3><p><Fmt text={a.dek} /></p>
                  <By a={a} />
                </Story>
              ))}
              <div className="note"><Badge a={note} /><span className="label">Editor's Note</span><p><Fmt text={note.text} /></p><span className="byline"><Fmt text={note.author} /></span></div>
            </aside>
          </div>
        </section>

        <section className="block wrap" id="columns">
          <div className="sec-head"><h2>Columns</h2><p>Opinion, commentary and the occasional bit of satire.</p></div>
          <div className="cards">
            {C.columns.map((a, i) => (
              <Story key={a.id} className="story col-card" onOpen={() => open(a.id)} label={a.title}>
                <span className="mono" style={{ background: monoColors[i % 3] }}>{initial(a.author)}</span>
                <span className="story"><Badge a={a} /><span className="label">{a.section}</span><h3><Fmt text={a.title} /></h3><p><Fmt text={a.dek} /></p>{a.author ? <By a={a} time={false} /> : null}</span>
              </Story>
            ))}
          </div>
        </section>

        <section className="block wrap" id="reports">
          <div className="sec-head"><h2>Reports</h2><p>From the reporters' notebooks.</p></div>
          <div className="cards">
            {C.reports.map(a => (
              <Story key={a.id} className="story rep-card" onOpen={() => open(a.id)} label={a.title}>
                <Badge a={a} /><span className="label">{a.section}</span>
                <h3><Fmt text={a.title} /></h3><p><Fmt text={a.dek} /></p><By a={a} />
              </Story>
            ))}
          </div>
        </section>

        <section className="block wrap i1-photos" id="photos">
          <div className="sec-head"><h2>Photos</h2><p>{P.dek}</p></div>
          <p className="byline i1-photos-meta">{P.title} · photos by {P.by} · {P.photos.length} photos · tap one to enlarge</p>
          <Gallery photos={P.photos} onOpen={lightbox.open}>
            {clipUrl ? (
              <figure className="clip-tile">
                <video src={clipUrl} muted loop playsInline autoPlay={!reduceMotion} controls={reduceMotion} preload="metadata" aria-label={P.clip.cap} />
                <figcaption className="gcap">{P.clip.cap}<small>{P.clip.credit}</small></figcaption>
              </figure>
            ) : null}
          </Gallery>
        </section>

        <section className="block issue" id="issue">
          <div className="wrap">
            <div className="sec-head"><h2>Read the Issue</h2><p>Turn the pages of the Fall Edition. Arrow keys work too.</p></div>
            <Book pages={[{ kind: "cover" }, { kind: "contents" }, { kind: "note" }, ...ALL.map(a => ({ a })), { kind: "end" }]} padPage={{ kind: "note" }} renderPage={renderPage} />
          </div>
        </section>

        <section className="block fun-section" id="fun">
          <div className="wrap">
            <div className="sec-head"><h2>Entertainment</h2><p>A hot take, two games and a playlist for the season.</p></div>
            <div>
              {C.entertainment.map(a => (
                <Story key={a.id} className="story fun-article" onOpen={() => open(a.id)} label={a.title}>
                  <Badge a={a} /><span className="label">{a.section}</span>
                  <h3><Fmt text={a.title} /></h3><p><Fmt text={a.dek} /></p>
                  <div className="by-row"><By a={a} /><span className="btn small">Read in full</span></div>
                </Story>
              ))}
            </div>
            <div className="fun">
              <div className="fun-card">
                <h3>Crossword: Archaeological Sites of Pakistan</h3>
                <p className="hint">Every numbered run is one name from the word bank. Fill them all in, then check your answers.</p>
                <Crossword data={C.crossword} />
              </div>
              <div className="fun-card">
                <h3>Sudoku <span className="byline">No. 4568 · Easy</span></h3>
                <p className="hint">Fill every row, column and 3×3 box with the digits 1 to 9, no repeats.</p>
                <Sudoku givens={C.sudoku.givens} solution={C.sudoku.solution} />
              </div>
              <div className="fun-card">
                <h3>The Autumnal Playlist</h3>
                <ol className="playlist">{C.playlist.map(s => <li key={s.title}><span>{s.title}<span className="artist">{s.artist}</span></span></li>)}</ol>
              </div>
            </div>
          </div>
        </section>

        <section className="block wrap" id="team" style={{ borderBottom: 0 }}>
          <div className="sec-head"><h2>The Team</h2><p>The people behind the paper.</p></div>
          <Team team={C.team} />
        </section>
      </main>

      <Footer />
      {reading && <Reader a={reading} edition={C.issue.edition} onClose={close} />}
      {searching && <SearchOverlay articles={ALL} placeholder="Try: chai, smog, parks" onPick={open} onClose={() => setSearching(false)} />}
      {lightbox.element}
    </>
  );
}
