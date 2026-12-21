import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { ISSUE_02 as C, ARTICLES_02 as ALL } from "../lib/articles.js";
import { imageUrl } from "../lib/images.js";
import { readTime, today } from "../lib/text.js";
import { usePage } from "../lib/theme.js";
import { useSections } from "../lib/sections.jsx";
import { Footer, Photo, Story } from "../components/common.jsx";
import { ArticleBody } from "../components/ArticleBody.jsx";
import { Reader, SearchOverlay, useSearchShortcut } from "../components/Overlays.jsx";
import { Gallery, useLightbox } from "../components/Gallery.jsx";
import { FtHeader } from "../components/FtHeader.jsx";

const BASE = "/issue-02/sports";
const BAR = ["var(--burgundy)", "var(--orange)", "var(--olive)"];

/* ISSUE 02 · SPORTS — laid out like a printed sports front page (the sample page sent on 1 December):
   serif "Sports" nameplate, column teasers, red diagonal bands, heavy condensed headline, photo stack, tables. */
export default function Sports() {
  usePage("ft", "Sports · The Pakistan Naama · Issue 02");
  const { articleId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  useSections();
  const lightbox = useLightbox();
  const [searching, setSearching] = useState(false);
  const openSearch = useCallback(() => setSearching(true), []);
  useSearchShortcut(openSearch);

  const open = id => { setSearching(false); navigate(`${BASE}/${id}`, { state: { fromList: true } }); };
  const close = useCallback(() => (location.state?.fromList ? navigate(-1) : navigate(BASE, { replace: true })), [location.state, navigate]);
  const reading = articleId ? ALL.find(a => a.id === articleId) : null;
  useEffect(() => { if (articleId && !reading) navigate(BASE, { replace: true }); }, [articleId, reading, navigate]);

  const S = C.sports, L = S.lead;
  const top = Math.max(...S.standings.map(s => s.points));
  const bottom = S.photos.find(p => /hf-05/.test(p.src)) || S.photos[S.photos.length - 1];
  const collage = S.photos.slice(1).filter(p => p !== bottom).slice(0, 5).map(p => ({ ...p, wide: false }));

  return (
    <>
      <FtHeader page="sports" onSearch={openSearch} />
      <main>
        <section className="block sp-page" id="sports">
          <div className="wrap">
            <header className="sp-masthead">
              <div className="sp-name"><span className="sp-paper">The Pakistan Naama</span><span className="sp-word">Sports</span><span className="sp-date">{today()} · {C.issue.edition}</span></div>
              <div className="sp-teasers">
                {S.columns.map(a => <button key={a.id} className="sp-teaser" onClick={() => open(a.id)}><b>{a.title}</b><span>{a.dek}</span><em>Column · {a.author}</em></button>)}
              </div>
            </header>

            <div className="sp-splash">
              <div className="sp-main">
                <div className="sp-hero"><Photo src={L.image} cap={`${S.photos[0].cap} · ${L.imageCap}`} /></div>
                <div className="sp-headline">
                  <h2 className="sp-kicker">Home Fixtures<span>2026</span></h2>
                  <p className="sp-deck">{L.title}</p>
                  <span className="sp-byline">By <b>{L.author}</b> · The Pakistan Naama Sports · {L.dek}</span>
                </div>
                <ArticleBody className="sp-body" body={L.body.filter(b => !b.startsWith("!img "))} />
                {imageUrl(bottom.src) && (
                  <figure className="sp-bottom"><img src={imageUrl(bottom.src)} alt={bottom.cap} loading="lazy" /><figcaption>{bottom.cap}. Home Fixtures 2026, LUMS. {bottom.credit || ""}</figcaption></figure>
                )}
              </div>
              <aside className="sp-rail">
                <Gallery className="sp-collage" photos={collage} onOpen={lightbox.open} accentAfter={2} />
                <p className="sp-credit">Home Fixtures 2026 · {L.imageCap} · tap a photo to enlarge</p>
                <div className="sp-box">
                  <h3>By the numbers</h3>
                  <div className="stats" style={{ gridTemplateColumns: "repeat(2,minmax(0,1fr))" }}>{S.stats.map(s => <div key={s.l}><b>{s.n}</b><span>{s.l}</span></div>)}</div>
                  <h3 style={{ marginTop: 6 }}>Final points table</h3>
                  <div className="bars">
                    {S.standings.map((s, i) => (
                      <div className="bar" key={s.team}><span>{s.team}</span><span className="track"><span className="fill" style={{ display: "block", width: `${(s.points / top) * 100}%`, background: BAR[i % 3] }} /></span><span className="val">{s.points}</span></div>
                    ))}
                  </div>
                </div>
                <div className="sp-box">
                  <h3>Who won what</h3>
                  <table className="winners"><tbody>{S.winners.map(w => <tr key={w.team}><th scope="row">{w.team}</th><td>{w.won}</td></tr>)}</tbody></table>
                </div>
              </aside>
            </div>

            <div className="sp-lower">
              <div className="sp-columns">
                {S.columns.map(a => (
                  <Story key={a.id} className="sp-col" onOpen={() => open(a.id)} label={a.title}>
                    <span className="label">{a.section}</span><h3>{a.title}</h3><p>{a.dek}</p>
                    <span className="byline">By {a.author} · {readTime(a)} · Read the column →</span>
                  </Story>
                ))}
              </div>
              <div className="sp-box sp-bites" id="bites">
                <h3>{S.headlines.title}</h3>
                <ol className="headlines">{S.headlines.items.map(i => <li key={i}>{i}</li>)}</ol>
              </div>
            </div>

            <p className="sp-back"><Link className="btn ghost" to="/issue-02">← Back to Issue 02</Link> <button className="btn ghost" onClick={() => open(L.id)}>Read the Home Fixtures story in the reader</button></p>
          </div>
        </section>
      </main>
      <Footer />
      {reading && <Reader a={reading} edition={C.issue.edition} onClose={close} />}
      {searching && <SearchOverlay articles={ALL} placeholder="Try: Home Fixtures, cricket, Ballon d'Or" onPick={open} onClose={() => setSearching(false)} />}
      {lightbox.element}
    </>
  );
}
