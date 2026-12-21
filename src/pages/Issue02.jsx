import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { ISSUE_02 as C, ARTICLES_02 as ALL, articleRoute } from "../lib/articles.js";
import { imageUrl } from "../lib/images.js";
import { readTime, store, today } from "../lib/text.js";
import { usePage } from "../lib/theme.js";
import { SectionLink, useSections } from "../lib/sections.jsx";
import { Footer, Photo, ScoreList, Story, Team } from "../components/common.jsx";
import { Reader, SearchOverlay, useSearchShortcut } from "../components/Overlays.jsx";
import { Book } from "../components/Book.jsx";
import { Sudoku, WordSearch } from "../components/Puzzles.jsx";
import { Gallery, useLightbox } from "../components/Gallery.jsx";
import { Playlist } from "../components/Playlist.jsx";
import { FtHeader } from "../components/FtHeader.jsx";

const BASE = "/issue-02";
const Img = ({ src, alt = "" }) => { const u = imageUrl(src); return u ? <img src={u} alt={alt} loading="lazy" /> : null; };

/* ISSUE 02 · NOVEMBER 2026 — newspaper-style front page (the design approved on 1 December). */
export default function Issue02() {
  usePage("ft", "The Pakistan Naama · Issue 02");
  const { articleId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const active = useSections();
  const lightbox = useLightbox();
  const [searching, setSearching] = useState(false);
  const openSearch = useCallback(() => setSearching(true), []);
  useSearchShortcut(openSearch);

  const open = id => { setSearching(false); navigate(articleRoute("02", id).replace("/sports/", "/"), { state: { fromList: true } }); };
  const close = useCallback(() => (location.state?.fromList ? navigate(-1) : navigate(BASE, { replace: true })), [location.state, navigate]);
  const reading = articleId ? ALL.find(a => a.id === articleId) : null;
  useEffect(() => { if (articleId && !reading) navigate(BASE, { replace: true }); }, [articleId, reading, navigate]);

  const S = C.sports, L = S.lead, PF = C.photoFeature, E = C.entertainment;
  const [review, nostalgia, recipe] = C.food;
  const buffet = C.side[0], travel = C.travel, hot = E.hotTake;
  const lead = C.mainStory || C.cover;                       // Subhan's smog story leads once it is added
  const picks = [C.mainStory ? C.cover : null, buffet, travel, hot].filter(Boolean);
  const night = PF.photos.find(p => /y-25/.test(p.src)) || PF.photos[0];
  const runChase = S.columns[1];

  // Nostalgia checklist is remembered in this browser only.
  const [been, setBeen] = useState(() => new Set(JSON.parse(store.get("naama-nostalgia") || "[]")));
  const toggleBeen = p => setBeen(old => { const n = new Set(old); n.has(p) ? n.delete(p) : n.add(p); store.set("naama-nostalgia", JSON.stringify([...n])); return n; });
  const [ticked, setTicked] = useState(() => new Set());
  const toggleTick = i => setTicked(old => { const n = new Set(old); n.has(i) ? n.delete(i) : n.add(i); return n; });

  const goPhotos = e => { e.preventDefault(); document.getElementById("photos")?.scrollIntoView({ behavior: "smooth" }); };

  const renderPage = (p, n) => {
    if (p.kind === "cover") return <div className="pg coverpg"><span className="label">{C.issue.edition}</span><div className="big">The Pakistan Naama</div><p>{lead.title}</p><span className="pno">{today()}</span></div>;
    if (p.kind === "end") return <div className="pg endpg"><div className="big">Shukriya</div><p>Thanks for reading Issue 02.</p><SectionLink base={BASE} id="fun" className="btn">Play the puzzles</SectionLink></div>;
    let inner;
    if (p.kind === "contents") inner = <><span className="label">Contents</span><h3>In this issue</h3><ol>{ALL.map(a => <li key={a.id}><button className="linky" onClick={() => open(a.id)}>{a.title}</button> <span className="byline">· {a.section}</span></li>)}</ol></>;
    else if (p.kind === "credits") inner = <><span className="label">Credits</span><h3>Made by</h3>{Object.entries(C.credits).map(([r, ns]) => <p key={r} style={{ fontSize: ".9rem" }}><strong>{r}:</strong> {ns.map(x => x.split(":")[0]).join(", ")}</p>)}</>;
    else if (p.kind === "photo") inner = <><Photo src={night.src} cap={night.credit} /><span className="label">Photo Feature</span><h3>{PF.title}</h3><p>{night.cap}</p></>;
    else { const a = p.a; inner = <>{a.image ? <Photo src={a.image} cap={a.imageCap || undefined} /> : null}<span className="label">{a.section}</span><h3>{a.title}</h3><p>{a.dek}</p><span className="byline">By {a.author} · {readTime(a)}</span><button className="btn ghost" style={{ alignSelf: "flex-start" }} onClick={() => open(a.id)}>Read in full</button></>; }
    return <div className="pg">{inner}<span className="pno">Page {n}</span></div>;
  };

  return (
    <>
      <FtHeader page="issue" active={active} onSearch={openSearch} />

      <main>
        <section className="block wrap ft-front" id="cover">
          <div className="ft-lead">
            <Story onOpen={() => open(lead.id)} label={lead.title}>
              <span className="ft-kicker">{C.mainStory ? "Main Story" : lead.section}</span>
              <h2>{lead.title}</h2>
              <p className="ft-dek">{lead.dek}. By {lead.author}.</p>
              <span className="ft-meta">{readTime(lead)}</span>
            </Story>
          </div>
          <div className="ft-leadimg">
            <Story as="figure" className="ft-fig" onOpen={() => open(lead.id)} label={lead.title}>
              {imageUrl(lead.image) ? <img src={imageUrl(lead.image)} alt={lead.title} /> : <Photo src={null} />}
              <figcaption>{lead.imageCap}</figcaption>
            </Story>
          </div>
          <aside className="ft-picks">
            <h3 className="ft-picks-h">Editor's Picks</h3>
            {picks.map(a => (
              <Story key={a.id} className="story ft-pick" onOpen={() => open(a.id)} label={a.title}>
                {a === hot ? <><h4 className="ft-q">{a.title}</h4><span className="ft-by">{a.author}</span></>
                  : a === travel ? <><span className="ft-kicker">{a.section}</span><h4>{a.title}</h4></>
                  : <><Img src={a.image} alt={a.title} /><h4>{a.title}</h4></>}
              </Story>
            ))}
          </aside>
        </section>

        <section className="block wrap" id="top">
          <div className="ft-label"><h2>Top Stories</h2></div>
          <div className="ft-top">
            <article className="ft-card">
              <Link className="story" to="/issue-02/sports" style={{ color: "inherit", textDecoration: "none" }}>
                <Img src={S.photos[0]?.src || L.image} alt={L.title} /><span className="ft-kicker">Home Fixtures 2026</span><h3>{L.title}</h3><span className="ft-meta">By {L.author}</span>
              </Link>
              <button className="ft-more" onClick={() => open(S.columns[0].id)}>{S.columns[0].title}</button>
            </article>
            <article className="ft-card">
              <Story onOpen={() => open(review.id)} label={review.title}><Img src={review.image} alt={review.title} /><span className="ft-kicker">Food Review</span><h3>{review.title}</h3><span className="ft-meta">By {review.author}</span></Story>
              <button className="ft-more" onClick={() => open(recipe.id)}>{recipe.title}</button>
            </article>
            <article className="ft-card">
              <a className="story" href={`#${BASE}?s=photos`} onClick={goPhotos} style={{ color: "inherit", textDecoration: "none" }}>
                <Img src={PF.photos[0].src} alt={PF.title} /><span className="ft-kicker">Photo Feature</span><h3>{PF.title}</h3><span className="ft-meta">Photos by {PF.by}</span>
              </a>
            </article>
            <article className="ft-card">
              <Story onOpen={() => open(nostalgia.id)} label={nostalgia.title}><Img src={nostalgia.image} alt={nostalgia.title} /><span className="ft-kicker">Food</span><h3>{nostalgia.title}</h3><span className="ft-meta">By {nostalgia.author}</span></Story>
            </article>
          </div>
        </section>

        <section className="block wrap" id="spotlight">
          <div className="ft-label"><h2>Spotlight</h2></div>
          <div className="ft-spot">
            <div className="ft-spot-text"><span className="ft-kicker">Photo Feature</span><a href={`#${BASE}?s=photos`} onClick={goPhotos}><h3>{PF.title}</h3></a>
              <p className="ft-dek">{PF.dek}</p><span className="ft-meta">Photos by {PF.by}</span></div>
            <a className="ft-spot-img" href={`#${BASE}?s=photos`} onClick={goPhotos}><Img src={night.src} alt={night.cap} /></a>
            <Story onOpen={() => open(runChase.id)} label={runChase.title}>
              <span className="ft-kicker">Sports Column</span><h4 className="ft-q">{runChase.title}</h4><p className="ft-dek">{runChase.dek}</p><span className="ft-by">{runChase.author}</span>
            </Story>
          </div>
        </section>

        {C.opinion?.length ? (
          <section className="block wrap" id="opinion">
            <div className="ft-label"><h2>Opinion</h2></div>
            <div className="ft-top">
              {C.opinion.map(a => (
                <article className="ft-card" key={a.id}>
                  <Story onOpen={() => open(a.id)} label={a.title}>
                    <Img src={a.image} alt={a.title} /><span className="ft-kicker">{a.section}</span><h3>{a.title}</h3>
                    <p className="ft-dek">{a.dek}</p><span className="ft-meta">By {a.author}</span>
                  </Story>
                </article>
              ))}
            </div>
          </section>
        ) : null}

        <section className="block wrap" id="photos">
          <div className="pf-head">
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}><div className="sec-head" style={{ margin: 0 }}><h2>{PF.title}</h2></div><p className="dek">{PF.dek}</p></div>
            <span className="byline">Photos by {PF.by} · {PF.photos.length} photos · tap to enlarge</span>
          </div>
          <Gallery photos={PF.photos} onOpen={lightbox.open} />
        </section>

        <section className="block wrap" id="food">
          <div className="sec-head"><h2>Food</h2><p>Lahore's changing plate, by Fatima Zahid.</p></div>
          <div className="food-grid">
            <div className="food-card">
              <Photo src={buffet.image} cap={buffet.imageCap} />
              <span className="label">{buffet.section}</span><h3>{buffet.title}</h3><p>{buffet.dek}</p>
              <span className="byline">By {buffet.author} · {readTime(buffet)}</span>
              <button className="btn ghost" style={{ alignSelf: "flex-start" }} onClick={() => open(buffet.id)}>Read the story</button>
            </div>
            <div className="food-card">
              <div className="thumbs">{review.body.filter(b => b.startsWith("!img ")).map(b => { const [src, cap] = b.slice(5).split("|"); return <Img key={src} src={src} alt={cap} />; })}</div>
              <span className="label">{review.section}</span><h3>{review.title}</h3><p>{review.dek}</p>
              <ScoreList scores={review.scores} />
              <span className="byline">By {review.author} · {readTime(review)}</span>
              <button className="btn ghost" style={{ alignSelf: "flex-start" }} onClick={() => open(review.id)}>Read the review</button>
            </div>
            <div className="food-card">
              <Photo src={nostalgia.image} cap={nostalgia.imageCap} />
              <span className="label">{nostalgia.section}</span><h3>{nostalgia.title}</h3><p>{nostalgia.dek}</p>
              <p className="hint">Tick the restaurants you went to as a teen or an adult in the early 2000s.</p>
              <ul className="ticks">{nostalgia.places.map(p => <li key={p}><button aria-pressed={been.has(p)} onClick={() => toggleBeen(p)}>{p}</button></li>)}</ul>
              <span className="count" aria-live="polite">{been.size ? `You've been to ${been.size} of ${nostalgia.places.length}.${been.size === nostalgia.places.length ? " A true Lahori!" : ""}` : ""}</span>
              <span className="byline">By {nostalgia.author}</span>
              <button className="btn ghost" style={{ alignSelf: "flex-start" }} onClick={() => open(nostalgia.id)}>Read the introduction</button>
            </div>
            <div className="food-card recipe">
              <span className="label">{recipe.section}</span><h3>{recipe.title}</h3><p>{recipe.dek}</p>
              <h4>Ingredients</h4>
              <ul className="ticks">{recipe.ingredients.map((x, i) => <li key={x}><button aria-pressed={ticked.has(i)} onClick={() => toggleTick(i)}>{x}</button></li>)}</ul>
              <h4>Instructions</h4>
              <ol>{recipe.steps.map(s => <li key={s}>{s}</li>)}</ol>
              <span className="byline">By {recipe.author}</span>
              <button className="btn ghost" style={{ alignSelf: "flex-start" }} onClick={() => open(recipe.id)}>Read the recipe</button>
            </div>
          </div>
        </section>

        <section className="block wrap" id="sports">
          <div className="ft-label"><h2>Sports</h2></div>
          <Link className="sp-teaser-block" to="/issue-02/sports">
            <div className="sp-tb-text">
              <span className="sp-paper">The Pakistan Naama</span>
              <span className="sp-tb-word">Sports</span>
              <h3 className="sp-kicker">Home Fixtures<span>2026</span></h3>
              <p className="sp-deck">{L.title}</p>
              <span className="sp-byline">By <b>{L.author}</b> · {L.dek}</span>
              <span className="btn">Open the Sports page →</span>
            </div>
            <div className="sp-tb-photo"><Img src={L.image} alt={S.photos[0]?.cap} /></div>
          </Link>
          <ul className="sp-tb-more">
            {S.columns.map(a => <li key={a.id}><a href={`#${BASE}/${a.id}`} onClick={e => { e.preventDefault(); open(a.id); }}><span className="ft-kicker">Sports Column</span><b>{a.title}</b><span>{a.dek}</span></a></li>)}
            <li><Link to="/issue-02/sports?s=bites"><span className="ft-kicker">This week</span><b>{S.headlines.title}</b><span>{S.headlines.items.length} results and stories, from cricket to Formula 1.</span></Link></li>
          </ul>
        </section>

        <section className="block issue" id="issue">
          <div className="wrap">
            <div className="sec-head"><h2>Read the Issue</h2><p>Turn the pages of Issue 02. Arrow keys work too.</p></div>
            <Book pages={[{ kind: "cover" }, { kind: "contents" }, ...ALL.map(a => ({ a })), { kind: "credits" }, { kind: "end" }]} padPage={{ kind: "photo" }} renderPage={renderPage} />
          </div>
        </section>

        <section className="block fun-section" id="fun">
          <div className="wrap">
            <div className="sec-head"><h2>Entertainment</h2><p>By {E.by}: a hot take, a cartoon, a playlist and three puzzles.</p></div>
            <Story className="story fun-article" onOpen={() => open(hot.id)} label={hot.title}>
              <span className="label">{hot.section}</span><h3>{hot.title}</h3><p>{hot.dek}</p>
              <div className="by-row"><span className="byline">By {hot.author} · {readTime(hot)}</span><span className="btn small">Read in full</span></div>
            </Story>
            <Playlist playlist={E.playlist} by={E.by} />
            <div className="fun">
              <figure className="fun-card cartoon">
                <span className="label" style={{ color: "var(--olive)" }}>Political Cartoon</span>
                <Img src={E.cartoon.image} alt="Cartoon: protesters with an End Subcontracting banner shut out by a university door, while a figure in headphones stands guard and a smaller figure holds out money." />
                <figcaption>{E.cartoon.caption}</figcaption><span className="byline">By {E.by}</span>
              </figure>
              <div className="fun-card">
                <h3>Word Search: {E.wordSearch.title}</h3>
                <p className="hint">Words run in every direction. Drag across a word, or tap its first and last letters.</p>
                <WordSearch grid={E.wordSearch.grid} words={E.wordSearch.words} />
              </div>
              <div className="fun-card">
                <h3>Sudoku <span className="byline">{E.sudoku.title}</span></h3>
                <p className="hint">Fill every row, column and 3×3 box with the digits 1 to 9, no repeats.</p>
                <Sudoku givens={E.sudoku.givens} solution={E.sudoku.solution} />
              </div>
              <figure className="fun-card maze">
                <span className="label" style={{ color: "var(--olive)" }}>Maze</span>
                <Img src={E.maze.image} alt="A maze from START at the top left to a samosa at the bottom right." />
                <figcaption>{E.maze.caption}</figcaption><span className="byline">By {E.by}</span>
              </figure>
            </div>
          </div>
        </section>

        <section className="block wrap" id="team" style={{ borderBottom: 0 }}>
          <div className="sec-head"><h2>The Team</h2><p>The people behind the paper, and who did what in this issue.</p></div>
          <Team team={C.team} />
          <div className="credits">
            {Object.entries(C.credits).map(([role, names]) => (
              <div key={role}><h3>Issue 02 {role}</h3><ul>{names.map(n => <li key={n}>{n}</li>)}</ul></div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
      {reading && <Reader a={reading} edition={C.issue.edition} onClose={close} />}
      {searching && <SearchOverlay articles={ALL} placeholder="Try: Kartarpur, halwa, cricket" onPick={open} onClose={() => setSearching(false)} />}
      {lightbox.element}
    </>
  );
}
