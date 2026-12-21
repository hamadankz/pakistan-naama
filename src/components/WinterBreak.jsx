import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { store } from "../lib/text.js";

/* Issue 03 "Winter Break" games: a crossword with clues, the emoji movie quiz, Desi Bingo and the playlist.
   New components, so Issue 01's crossword and Issue 02's puzzles stay exactly as they are.
   Progress is remembered in this browser only (localStorage). */

const load = (k, fallback) => { try { return JSON.parse(store.get(k)) ?? fallback; } catch { return fallback; } };
const key = (r, c) => `${r},${c}`;

/* ---------- Crossword with clues ---------- */
export function ClueCrossword({ data, storageKey = "naama-w3-crossword" }) {
  const { rows, cols, clues } = data;
  const { solution, numbers, wordsAt } = useMemo(() => {
    const solution = {}, numbers = {}, wordsAt = {};
    clues.forEach((cl, i) => {
      numbers[key(cl.row, cl.col)] = cl.num;
      [...cl.answer].forEach((ch, j) => {
        const k = cl.dir === "A" ? key(cl.row, cl.col + j) : key(cl.row + j, cl.col);
        solution[k] = ch;
        (wordsAt[k] ||= []).push(i);
      });
    });
    return { solution, numbers, wordsAt };
  }, [clues]);

  const [entries, setEntries] = useState(() => load(storageKey, {}));
  const [active, setActive] = useState({ cell: key(clues[0].row, clues[0].col), word: 0 });
  const [checked, setChecked] = useState(false);
  const refs = useRef({});

  useEffect(() => { store.set(storageKey, JSON.stringify(entries)); }, [entries, storageKey]);

  const word = clues[active.word];
  const cellsOf = cl => [...cl.answer].map((_, j) => (cl.dir === "A" ? key(cl.row, cl.col + j) : key(cl.row + j, cl.col)));
  const inWord = new Set(cellsOf(word));
  const total = Object.keys(solution).length;
  const right = Object.keys(solution).filter(k => entries[k] === solution[k]).length;
  const solved = right === total;

  const focus = k => refs.current[k]?.focus();
  const pick = (k, preferWord) => {
    const ws = wordsAt[k] || [];
    setActive({ cell: k, word: ws.includes(preferWord) ? preferWord : ws[0] });
  };
  // Tapping the square you are already on switches between its Across and Down words.
  const wasOn = useRef(false);
  const flip = k => { const ws = wordsAt[k] || []; if (wasOn.current && ws.length > 1) setActive(a => ({ cell: k, word: ws.find(x => x !== a.word) })); };
  const step = (k, d) => {
    const cells = cellsOf(word), i = cells.indexOf(k);
    return cells[i + d];
  };
  const put = (k, ch) => { setChecked(false); setEntries(e => { const n = { ...e }; if (ch) n[k] = ch; else delete n[k]; return n; }); };

  const onKey = (e, k) => {
    const [r, c] = k.split(",").map(Number);
    const move = (dr, dc) => {
      for (let i = 1; i < Math.max(rows, cols); i++) {
        const nk = key(r + dr * i, c + dc * i);
        if (solution[nk]) { e.preventDefault(); const w = (wordsAt[nk] || []).find(x => clues[x].dir === (dc ? "A" : "D")); setActive({ cell: nk, word: w ?? wordsAt[nk][0] }); focus(nk); return; }
      }
    };
    if (e.key === "ArrowRight") move(0, 1);
    else if (e.key === "ArrowLeft") move(0, -1);
    else if (e.key === "ArrowDown") move(1, 0);
    else if (e.key === "ArrowUp") move(-1, 0);
    else if (e.key === "Backspace" && !entries[k]) { e.preventDefault(); const p = step(k, -1); if (p) { put(p, ""); setActive(a => ({ ...a, cell: p })); focus(p); } }
  };
  const onInput = (e, k) => {
    const ch = e.target.value.replace(/[^a-z]/gi, "").slice(-1).toUpperCase();
    put(k, ch);
    if (ch) { const n = step(k, 1); if (n) { setActive(a => ({ ...a, cell: n })); focus(n); } }
  };
  const chooseClue = i => { const k = cellsOf(clues[i]).find(x => !entries[x]) || key(clues[i].row, clues[i].col); setActive({ cell: k, word: i }); focus(k); };
  const reveal = () => { setEntries(e => { const n = { ...e }; cellsOf(word).forEach(k => { n[k] = solution[k]; }); return n; }); };
  const clear = () => { setEntries({}); setChecked(false); };

  const grid = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const k = key(r, c);
    if (!solution[k]) { grid.push(<span key={k} className="xw-void" aria-hidden="true" />); continue; }
    const wrong = checked && entries[k] && entries[k] !== solution[k];
    grid.push(
      <label key={k} className={`xw-cell${inWord.has(k) ? " in" : ""}${active.cell === k ? " on" : ""}${wrong ? " bad" : ""}${solved ? " won" : ""}`}>
        {numbers[k] ? <span className="xw-n">{numbers[k]}</span> : null}
        <input ref={el => { refs.current[k] = el; }} value={entries[k] || ""} maxLength={2} inputMode="text" autoCapitalize="characters" autoComplete="off" spellCheck={false}
          aria-label={`Row ${r + 1}, column ${c + 1}${numbers[k] ? `, clue ${numbers[k]}` : ""}`}
          onPointerDown={() => { wasOn.current = active.cell === k; }} onFocus={() => { if (active.cell !== k) pick(k, active.word); }} onClick={() => flip(k)}
          onKeyDown={e => onKey(e, k)} onChange={e => onInput(e, k)} />
      </label>
    );
  }

  const list = dir => clues.map((cl, i) => cl.dir === dir && (
    <li key={i}><button className={i === active.word ? "on" : cellsOf(cl).every(k => entries[k] === solution[k]) ? "done" : ""} onClick={() => chooseClue(i)}>
      <b>{cl.num}</b> {cl.clue} <span>({cl.answer.length})</span></button></li>
  ));

  return (
    <div className="xw">
      <div className="xw-now" aria-live="polite"><b>{word.num} {word.dir === "A" ? "Across" : "Down"}</b> {word.clue}</div>
      <div className="xw-grid" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>{grid}</div>
      <div className="xw-tools">
        <button className="w3-btn" onClick={() => setChecked(true)}>Check</button>
        <button className="w3-btn ghost" onClick={reveal}>Reveal word</button>
        <button className="w3-btn ghost" onClick={clear}>Clear</button>
        <span className="xw-score" aria-live="polite">{solved ? "Solved! Mubarak ho." : checked ? `${right} of ${total} letters right` : `${Object.keys(entries).length} of ${total} filled`}</span>
      </div>
      <div className="xw-clues">
        <div><h4>Across</h4><ol>{list("A")}</ol></div>
        <div><h4>Down</h4><ol>{list("D")}</ol></div>
      </div>
    </div>
  );
}

/* ---------- Guess the movie through the emojis ---------- */
const norm = s => String(s).toLowerCase().replace(/^the\s+/, "").replace(/[^a-z0-9]/g, "");
export function EmojiQuiz({ items, storageKey = "naama-w3-emoji" }) {
  const [state, setState] = useState(() => load(storageKey, {}));   // { i: "right" | "shown" }
  const [guess, setGuess] = useState({});
  const [miss, setMiss] = useState(null);
  useEffect(() => { store.set(storageKey, JSON.stringify(state)); }, [state, storageKey]);
  const score = Object.values(state).filter(v => v === "right").length;

  const check = i => {
    const g = norm(guess[i] || "");
    if (!g) return;
    const a = norm(items[i].a);
    if (g === a || (g.length > 3 && (a.includes(g) || g.includes(a)))) setState(s => ({ ...s, [i]: "right" }));
    else { setMiss(i); setTimeout(() => setMiss(m => (m === i ? null : m)), 600); }
  };
  return (
    <div className="eq">
      <ol className="eq-list">
        {items.map((it, i) => (
          <li key={i} className={`eq-card${state[i] ? " " + state[i] : ""}${miss === i ? " miss" : ""}`}>
            <span className="eq-no">{String(i + 1).padStart(2, "0")}</span>
            <span className="eq-emoji" role="img" aria-label={`Clue ${i + 1}`}>{it.e}</span>
            {state[i] ? <b className="eq-ans">{it.a}{state[i] === "right" ? " ✓" : ""}</b> : (
              <form onSubmit={e => { e.preventDefault(); check(i); }}>
                <input value={guess[i] || ""} onChange={e => setGuess(g => ({ ...g, [i]: e.target.value }))} placeholder="Your guess" aria-label={`Guess movie ${i + 1}`} />
                <button className="w3-btn small">Go</button>
                <button type="button" className="eq-show" onClick={() => setState(s => ({ ...s, [i]: "shown" }))}>Show</button>
              </form>
            )}
          </li>
        ))}
      </ol>
      <div className="eq-foot"><span aria-live="polite">{score} of {items.length} guessed{score === items.length ? ". Filmi to the core!" : ""}</span>
        {Object.keys(state).length ? <button className="w3-btn ghost small" onClick={() => { setState({}); setGuess({}); }}>Start again</button> : null}</div>
    </div>
  );
}

/* ---------- Desi Bingo ---------- */
const LINES = (() => {
  const L = [];
  for (let i = 0; i < 5; i++) { L.push([0, 1, 2, 3, 4].map(j => i * 5 + j)); L.push([0, 1, 2, 3, 4].map(j => j * 5 + i)); }
  L.push([0, 6, 12, 18, 24], [4, 8, 12, 16, 20]);
  return L;
})();
export function DesiBingo({ squares, free = "Chai", storageKey = "naama-w3-bingo" }) {
  const freeAt = squares.indexOf(null);
  const [marked, setMarked] = useState(() => new Set(load(storageKey, [])));
  useEffect(() => { store.set(storageKey, JSON.stringify([...marked])); }, [marked, storageKey]);
  const isOn = i => i === freeAt || marked.has(i);
  const wins = LINES.filter(l => l.every(isOn));
  const winCells = new Set(wins.flat());
  const toggle = useCallback(i => setMarked(m => { const n = new Set(m); n.has(i) ? n.delete(i) : n.add(i); return n; }), []);
  return (
    <div className={`bingo${wins.length ? " has-win" : ""}`}>
      <div className="bingo-head" aria-hidden="true">{"BINGO".split("").map(l => <span key={l}>{l}</span>)}</div>
      <div className="bingo-grid">
        {squares.map((s, i) => i === freeAt ? (
          <div key={i} className="bingo-sq free on" aria-label="Free square">
            <span className="cup" aria-hidden="true">☕</span><span>{free}</span><small>Free</small>
          </div>
        ) : (
          <button key={i} className={`bingo-sq${marked.has(i) ? " on" : ""}${winCells.has(i) ? " win" : ""}`} aria-pressed={marked.has(i)} onClick={() => toggle(i)}>{s}</button>
        ))}
      </div>
      <div className="bingo-foot" aria-live="polite">
        {wins.length ? <b className="bingo-win">BINGO! {wins.length > 1 ? `${wins.length} lines. ` : ""}Bilkul desi.</b> : <span>{marked.size} ticked. Five in a row wins!</span>}
        {marked.size ? <button className="w3-btn ghost small" onClick={() => setMarked(new Set())}>New card</button> : null}
      </div>
    </div>
  );
}

/* ---------- Playlist (song list with listening links) ---------- */
export function SongList({ playlist, by }) {
  const q = s => encodeURIComponent(`${s.title} ${s.artist}`);
  return (
    <div className="songs">
      <div className="tape" aria-hidden="true"><span className="reel" /><span className="tape-label">{playlist.title}<small>Side A · {playlist.songs.length} songs</small></span><span className="reel" /></div>
      <p className="songs-dek">{playlist.dek} <span className="byline">By {by}</span></p>
      <ol>
        {playlist.songs.map((s, i) => (
          <li key={s.title}>
            <span className="no">{String(i + 1).padStart(2, "0")}</span>
            <span className="t"><b>{s.title}</b><span>{s.artist}</span></span>
            <span className="go">
              <a href={`https://www.youtube.com/results?search_query=${q(s)}`} target="_blank" rel="noopener noreferrer" aria-label={`Listen to ${s.title} on YouTube`}>YouTube</a>
              <a href={`https://open.spotify.com/search/${q(s)}`} target="_blank" rel="noopener noreferrer" aria-label={`Listen to ${s.title} on Spotify`}>Spotify</a>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
