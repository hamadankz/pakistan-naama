import { Link } from "react-router-dom";
import { useEffect } from "react";
import { ISSUE_01 as I1, ISSUE_02 as I2, ISSUE_03 as I3 } from "../lib/articles.js";
import { imageUrl } from "../lib/images.js";
import { today } from "../lib/text.js";
import { usePage, useTheme } from "../lib/theme.js";
import { Footer, teamPhotoPath } from "../components/common.jsx";
import { TEAM } from "../content/team.js";
import { Leaves } from "../components/Leaves.jsx";
import { Archive } from "../components/Archive.jsx";
import { openAskNaama } from "../components/FtHeader.jsx";
import { SOCIAL } from "../content/site.js";

/* Front door: every issue, newest first. */
export default function Home() {
  usePage("home", "The Pakistan Naama");
  const theme = useTheme();
  const lead2 = I2.mainStory || I2.cover;
  const night = I2.photoFeature.photos.find(p => /y-25/.test(p.src));
  const faces = TEAM.flatMap(d => d.people).map(p => imageUrl(teamPhotoPath(p.name))).filter(Boolean).slice(0, 7);

  const issue2 = [
    [I2.sports.lead && "Home Fixtures 2026: LSE named best delegation", "Sports"],
    [I2.side[0].title, "Food"],
    [I2.travel.title, "Travel"],
    [I2.photoFeature.title, "Photo feature"],
    [`‘${I2.entertainment.playlist.title}’ playlist, puzzles and a cartoon`, "Entertainment"],
  ];
  const issue3 = [
    [I3.features[0].title, "Tech & Money"],
    [I3.features[1].title, "Food & City"],
    [I3.sports.columns[0].title, "Sports"],
    [I3.karachi.title, "City"],
    ["Crossword, emoji quiz and Desi Bingo", "Winter Break"],
  ];
  // Fetch the Issue 03 page in the background once the home page is idle, so opening it is instant.
  useEffect(() => {
    const go = () => import("./Issue03.jsx");
    const id = "requestIdleCallback" in window ? requestIdleCallback(go, { timeout: 2500 }) : setTimeout(go, 1200);
    return () => ("cancelIdleCallback" in window ? cancelIdleCallback(id) : clearTimeout(id));
  }, []);
  const issue1 = [
    [I1.side[0].title, "Side story"],
    [I1.columns[1].title, "Op-Ed"],
    [`${I1.photos.title} (${I1.photos.photos.length} photos)`, "Photos"],
    ["Crossword: Archaeological Sites of Pakistan", "Puzzles"],
    ["The Autumnal Playlist", "Entertainment"],
  ];

  return (
    <>
      <div className="topbar"><div className="wrap">
        <span>{today()}</span>
        <div className="tools">
          <button className="icon-btn" onClick={openAskNaama}>Ask Naama</button>
          <button className="icon-btn" aria-label="Switch light or dark" onClick={theme.toggle}>{theme.label}</button>
        </div>
      </div></div>

      <header className="masthead">
        <Leaves />
        <div className="inner wrap">
          <h1>The Pakistan Naama</h1>
          <div className="urdu" lang="ur">پاکستان نامہ</div>
          <div className="tag">Stories the usual narrative leaves out</div>
          <div className="edition">Three issues · POL 268 · LUMS</div>
        </div>
      </header>

      <main className="wrap home-main">
        <div className="sec-head"><h2>Read an issue</h2><p>A student magazine from Lahore. Pick an issue to start reading.</p></div>
        <Link className="home-issue home-latest" to="/issue-03">
          <div className="home-cover winter">
            {imageUrl(I3.cover.image) ? <img src={imageUrl(I3.cover.image)} alt="" /> : null}
            <span className="home-flag">Latest · Winter Edition</span>
            <span className="home-winter-title">{I3.cover.title}</span>
          </div>
          <div className="home-latest-text">
            <span className="label">{I3.issue.edition} · {I3.issue.month}</span>
            <h3>{I3.cover.title}</h3>
            <p className="home-dek">{I3.cover.dek} By {I3.cover.author}.</p>
            <ul>{issue3.map(([t, s]) => <li key={t}><span className="label">{s}</span>{t}</li>)}</ul>
            <span className="btn">Read Issue 03</span>
          </div>
        </Link>
        <div className="home-issues">
          <Link className="home-issue" to="/issue-02">
            <div className="home-cover">
              {imageUrl(lead2.image) ? <img src={imageUrl(lead2.image)} alt="" /> : null}
            </div>
            <span className="label">{I2.issue.edition}</span>
            <h3>{lead2.title}</h3>
            <p className="home-dek">{lead2.dek}. By {lead2.author}.</p>
            <ul>{issue2.map(([t, s]) => <li key={t}><span className="label">{s}</span>{t}</li>)}</ul>
            <span className="btn">Read Issue 02</span>
          </Link>

          <Link className="home-issue" to="/issue-01">
            <div className={`home-cover first${imageUrl(I1.main.image) ? " has-photo" : ""}`}>
              {imageUrl(I1.main.image) ? <img src={imageUrl(I1.main.image)} alt="" /> : null}
              <span className="label">{I1.issue.edition}</span>
              <span className="big">The Pakistan Naama</span>
              <span>{I1.main.title}</span>
            </div>
            <span className="label">{I1.issue.edition} · October 2026</span>
            <h3>{I1.main.title}</h3>
            <p className="home-dek">{I1.main.dek}</p>
            <ul>{issue1.map(([t, s]) => <li key={t}><span className="label">{s}</span>{t}</li>)}</ul>
            <span className="btn">Read Issue 01</span>
          </Link>
        </div>

        <Archive />

        <div className="home-more">
          <Link className="home-card sports" to="/issue-02/sports" style={night && imageUrl(night.src) ? { "--card-img": `url(${imageUrl(I2.sports.lead.image)})` } : undefined}>
            <span className="label">Issue 02</span><b>The Sports page</b><span>Home Fixtures 2026, the points table, two columns and the week's headlines.</span>
          </Link>
          <button className="home-card" onClick={openAskNaama}>
            <span className="label">Reader guide</span><b>✦ Ask Naama</b><span>Ask about any story, writer, result or song in any issue.</span>
          </button>
          <Link className="home-card team-card" to="/team">
            <span className="label">The people</span><b>Meet the team</b><span>The writers, reporters, editors, photographers and web team behind all three issues.</span>
            <span className="faces" aria-hidden="true">{faces.map(u => <img key={u} src={u} alt="" decoding="async" />)}</span>
          </Link>
          <div className="home-card">
            <span className="label">Follow us</span><b>@the.pakistan.naama</b>
            <span className="home-social">{SOCIAL.map(s => <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer">{s.label}</a>)}</span>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
