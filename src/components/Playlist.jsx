import { useEffect, useRef, useState } from "react";

const LABEL = { master: "Master narrative", counter: "Counter narrative", both: "Both sides" };

/* Issue 02 playlist: Apple Music 30-second previews, Play all, Master/Counter filters, each song's narrative. */
export function Playlist({ playlist, by }) {
  const songs = playlist.songs;
  const [filter, setFilter] = useState("all");
  const [queue, setQueue] = useState([]);   // song indexes being played in order
  const [qi, setQi] = useState(-1);         // position in queue
  const [paused, setPaused] = useState(true);
  const [pct, setPct] = useState(0);
  const [note, setNote] = useState(null);
  const audio = useRef(null);

  const visible = songs.map((s, i) => ({ s, i })).filter(({ s }) => filter === "all" || s.tag === filter || s.tag === "both");
  const current = qi >= 0 ? queue[qi] : null;

  useEffect(() => {
    const au = audio.current;
    if (current == null) { au.pause(); return; }
    au.src = songs[current].apple.preview;
    au.play().catch(() => setNote("This preview couldn't play here. Open the song in Apple Music ↗ instead."));
  }, [current, qi, songs]);

  const start = from => {
    const q = visible.filter(({ s }) => s.apple && s.apple.preview).map(({ i }) => i);
    setQueue(q);
    setQi(from == null ? 0 : Math.max(0, q.indexOf(from)));
  };
  const next = () => setQi(i => (i + 1 < queue.length ? i + 1 : -1));
  const toggle = () => { const au = audio.current; au.paused ? au.play() : au.pause(); };

  return (
    <div className="pl-panel" id="playlistPanel">
      <div className="pl-top">
        <div className="pl-intro">
          <span className="label" style={{ color: "var(--olive)" }}>Playlist</span>
          <h3>‘{playlist.title}’</h3>
          <p className="hint">Created by {by}. Ten songs, and whether each one tells the master narrative or pushes back against it.</p>
        </div>
        <div className="pl-actions">
          <button className="btn" id="plPlayAll" onClick={() => start()}>{paused ? "▶ Play all" : "❚❚ Playing"}</button>
          <div className="pl-tabs">
            {[["all", "All"], ["master", "Master"], ["counter", "Counter"]].map(([k, t]) => (
              <button key={k} className="btn" aria-pressed={k === filter} onClick={() => setFilter(k)}>{t}</button>
            ))}
          </div>
        </div>
      </div>
      {current != null && (
        <div className="now">
          <button className="np-btn" id="npToggle" aria-label={paused ? "Play" : "Pause"} onClick={toggle}>{paused ? "▶" : "❚❚"}</button>
          <div className="np-text"><b>{songs[current].title}</b><span>{songs[current].artist} · 30-second preview · {qi + 1} of {queue.length}</span></div>
          <div className="np-bar"><span style={{ width: pct + "%" }} /></div>
          <button className="np-btn" id="npNext" aria-label="Next song" onClick={next}>›</button>
        </div>
      )}
      <p className="hint pl-note">{note || <>Previews are 30-second clips from Apple Music. Tap <b>Apple Music ↗</b> to hear the full song.</>}</p>
      <ol className="songs">
        {visible.map(({ s, i }) => {
          const a = s.apple || {};
          const playing = i === current;
          return (
            <li key={i} className={playing ? "playing" : ""}>
              <div className="song-head">
                <span className="song-art">{String(i + 1).padStart(2, "0")}{a.art ? <img src={a.art} alt="" loading="lazy" onError={e => e.currentTarget.remove()} /> : null}</span>
                <span className="song-title"><b>{s.title}</b><span>{s.artist}</span></span>
              </div>
              <div className="song-tags"><span className={`tag ${s.tag}`}>{LABEL[s.tag]}</span></div>
              <p className="song-note">{s.note}</p>
              <div className="song-actions">
                {a.preview
                  ? <button onClick={() => (playing ? toggle() : start(i))}>{playing && !paused ? "❚❚ Pause" : "▶ Preview"}</button>
                  : <span className="no-prev">No preview: not on Apple Music</span>}
                <a href={a.url} target="_blank" rel="noopener noreferrer">{a.preview ? "Apple Music ↗" : "Search Apple Music ↗"}</a>
              </div>
            </li>
          );
        })}
      </ol>
      <audio ref={audio} preload="none"
        onPlay={() => setPaused(false)} onPause={() => setPaused(true)} onEnded={next}
        onTimeUpdate={e => { const au = e.currentTarget; setPct(au.duration ? (au.currentTime / au.duration) * 100 : 0); }} />
    </div>
  );
}
