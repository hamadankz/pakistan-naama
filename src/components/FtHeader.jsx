import { Link } from "react-router-dom";
import { ISSUE_02 as C } from "../lib/articles.js";
import { today } from "../lib/text.js";
import { useTheme } from "../lib/theme.js";
import { SectionLink } from "../lib/sections.jsx";

export const openAskNaama = () => window.dispatchEvent(new CustomEvent("naama-ask-open"));

const SECTIONS = [["cover", "Home"], ["top", "Top Stories"], ["spotlight", "Spotlight"], ["photos", "Photos"], ["food", "Food"], ["sports", "Sports"], ["issue", "Read the Issue"], ["fun", "Entertainment"], ["team", "Team"]];

/* Issue 02 header: dark data strip, centred nameplate, section menu. `page` is "issue" or "sports". */
export function FtHeader({ page, active, onSearch }) {
  const theme = useTheme();
  const S = C.sports, E = C.entertainment, PF = C.photoFeature;
  const link = (id, label) => {
    if (id === "sports") return <Link key={id} to="/issue-02/sports" className={page === "sports" ? "on" : ""}>{label}</Link>;
    if (page === "issue") return <SectionLink key={id} base="/issue-02" id={id} active={active}>{label}</SectionLink>;
    return <Link key={id} to={`/issue-02?s=${id}`}>{label}</Link>;
  };
  return (
    <>
      <div className="ft-strip" aria-label="Issue 02 at a glance"><div className="wrap ft-strip-in">
        {S.standings.map((s, i) => <span className="q" key={s.team}><b>{s.team}</b><em className={i === 0 ? "up" : ""}>{s.points} pts</em></span>)}
        <span className="q"><b>Home Fixtures</b><em>{S.stats[0].n} delegates</em></span>
        <span className="q"><b>Playlist</b><em>{E.playlist.songs.length} songs</em></span>
        <span className="q"><b>Kartarpur</b><em>{PF.photos.length} photos</em></span>
        <Link className="q go" to="/">All issues</Link>
        <Link className="q go go-next" to="/issue-03">New: Issue 03 →</Link>
        <Link className="q go go-next" to="/issue-01">Read Issue 01 →</Link>
      </div></div>

      <header className="ft-mast">
        <div className="wrap ft-mast-in">
          <div className="ft-left">
            <Link className="ft-ic" to="/issue-02?s=issue" aria-label="Contents"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18" /></svg></Link>
            {onSearch && <button className="ft-ic" aria-label="Search the issue" onClick={onSearch}><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5 21 21" /></svg></button>}
            <button className="ft-ask" type="button" onClick={openAskNaama}>✦ <span>Ask Naama</span></button>
          </div>
          <Link className="ft-name" to="/issue-02">The Pakistan Naama</Link>
          <div className="ft-right">
            <Link className="ft-btn-dark" to="/issue-01">Issue 01</Link>
            <button className="ft-text-btn" aria-label="Switch light or dark" onClick={theme.toggle}>{theme.label}</button>
          </div>
        </div>
        <div className="wrap ft-sub"><span>{today()}</span><span>·</span><span>{C.issue.edition}</span><span>·</span><span className="ft-urdu" lang="ur">پاکستان نامہ</span></div>
      </header>

      <nav className="sections" aria-label="Sections"><div className="wrap">
        {SECTIONS.map(([id, label]) => link(id, label))}
        <Link className="back new3" to="/issue-03">Issue 03 →</Link>
        <Link className="back" to="/issue-01">Issue 01 →</Link>
      </div></nav>
    </>
  );
}
