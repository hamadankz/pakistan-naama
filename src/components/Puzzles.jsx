import { useMemo, useRef, useState } from "react";

/* ---------------- Crossword (Issue 01): every numbered run is a word from the bank ---------------- */
const SITE_NAMES = { BANBHORE: "Banbhore", SOAN: "Soan", GANDHARA: "Gandhara", KOTDIJI: "Kot Diji", TAKHTIBAHI: "Takht-i-Bahi", MOHENJODARO: "Mohenjo-daro", MEHRGARH: "Mehrgarh", HARAPPA: "Harappa", TAXILA: "Taxila" };

export function Crossword({ data }) {
  const { rows, cols, cells, clues } = data;
  const [vals, setVals] = useState({});
  const [marks, setMarks] = useState({});
  const [msg, setMsg] = useState("");
  const grid = useRef(null);
  const numAt = useMemo(() => { const m = {}; clues.forEach(c => { const k = c.row + "," + c.col; if (!(k in m)) m[k] = c.num; }); return m; }, [clues]);
  const bank = [...new Set(clues.map(c => c.answer))].sort();

  const type = (r, c, v) => {
    const ch = v.slice(-1).toUpperCase().replace(/[^A-Z]/, "");
    setVals(o => ({ ...o, [r + "," + c]: ch }));
    setMarks(o => { const n = { ...o }; delete n[r + "," + c]; return n; });
    if (ch) {
      const next = grid.current.querySelector(`input[data-r="${r}"][data-c="${c + 1}"]`) || grid.current.querySelector(`input[data-r="${r + 1}"][data-c="${c}"]`);
      next?.focus();
    }
  };
  const check = () => {
    let right = 0, total = 0; const m = {};
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      if (cells[r][c] === null) continue;
      total++; const v = vals[r + "," + c];
      if (!v) continue;
      if (v === cells[r][c]) { m[r + "," + c] = "ok"; right++; } else m[r + "," + c] = "bad";
    }
    setMarks(m);
    setMsg(right === total ? "All correct. Shabash!" : `${right} of ${total} letters correct so far.`);
  };
  const clear = () => { setVals({}); setMarks({}); setMsg(""); };

  return (
    <>
      <div className="xw-wrap">
        <div className="xw-grid" ref={grid} style={{ gridTemplateColumns: `repeat(${cols}, 26px)` }}>
          {cells.flatMap((row, r) => row.map((letter, c) => {
            if (letter === null) return <div className="xw-cell block" key={r + "," + c} />;
            const n = numAt[r + "," + c];
            return (
              <div className="xw-cell" key={r + "," + c}>
                {n ? <span className="num">{n}</span> : null}
                <input maxLength={1} data-r={r} data-c={c} aria-label={`row ${r + 1} column ${c + 1}`}
                  className={marks[r + "," + c] || ""} value={vals[r + "," + c] || ""} onChange={e => type(r, c, e.target.value)} />
              </div>
            );
          }))}
        </div>
      </div>
      {/* Same nesting as the original page (bank inside an inner box), so it looks exactly as first published. */}
      <div className="xw-bank"><span className="label">Word bank</span><div><div>{bank.map(w => <span key={w}>{SITE_NAMES[w] || w} ({w.length})</span>)}</div></div></div>
      <div className="xw-clues">{clues.map(c => <div key={c.num + c.dir}><b>{c.num} {c.dir === "A" ? "Across" : "Down"}</b> — {c.answer.length} letters</div>)}</div>
      <div className="xw-row">
        <button className="btn" onClick={check}>Check answers</button>
        <button className="btn ghost" onClick={clear}>Clear</button>
        <span className="ws-msg" aria-live="polite">{msg}</span>
      </div>
    </>
  );
}

/* ---------------- Sudoku: givens are fixed, the rest are checked against the printed answer key ---------------- */
export function Sudoku({ givens, solution }) {
  const [vals, setVals] = useState({});
  const [marks, setMarks] = useState({});
  const [msg, setMsg] = useState("");
  const check = () => {
    let right = 0, filled = 0, editable = 0; const m = {};
    givens.forEach((g, i) => {
      if (g) return;
      editable++;
      const v = vals[i]; if (!v) return;
      filled++;
      if (+v === solution[i]) { m[i] = "ok"; right++; } else m[i] = "bad";
    });
    setMarks(m);
    setMsg(right === editable ? "The grid is solved. Shabash!" : `${right} of ${filled || "0"} filled cells correct, ${editable - filled} empty.`);
  };
  const clear = () => { setVals({}); setMarks({}); setMsg(""); };
  return (
    <>
      <div className="su-wrap">
        <div className="su-grid">
          {givens.map((v, i) => {
            const r = Math.floor(i / 9), c = i % 9;
            const cls = [c % 3 === 2 && c !== 8 ? "edge-r" : "", r % 3 === 2 && r !== 8 ? "edge-b" : "", marks[i] || ""].filter(Boolean).join(" ");
            return v
              ? <input key={i} className={cls} value={v} disabled readOnly />
              : <input key={i} className={cls} maxLength={1} inputMode="numeric" aria-label={`row ${r + 1} column ${c + 1}`}
                  value={vals[i] || ""}
                  onChange={e => { const d = e.target.value.replace(/[^1-9]/g, "").slice(-1); setVals(o => ({ ...o, [i]: d })); setMarks(o => { const n = { ...o }; delete n[i]; return n; }); }} />;
          })}
        </div>
      </div>
      <div className="xw-row">
        <button className="btn" onClick={check}>Check answers</button>
        <button className="btn ghost" onClick={clear}>Clear my entries</button>
        <span className="ws-msg" aria-live="polite">{msg}</span>
      </div>
    </>
  );
}

/* ---------------- Word search (Issue 02): drag across a word, or tap its first and last letters ---------------- */
export function WordSearch({ grid, words }) {
  const n = grid.length;
  const list = words.map(w => ({ label: w, key: w.replace(/\s+/g, "").toUpperCase() }));
  const [found, setFound] = useState({}); // key -> array of cell indexes
  const [sel, setSel] = useState(null);   // { start: [r,c], end: [r,c] }
  const [msg, setMsg] = useState("");
  const dragging = useRef(false), moved = useRef(false), box = useRef(null);

  const line = (a, b) => {
    if (!a || !b) return [];
    const dr = Math.sign(b[0] - a[0]), dc = Math.sign(b[1] - a[1]);
    const lr = Math.abs(b[0] - a[0]), lc = Math.abs(b[1] - a[1]);
    if (!(lr === 0 || lc === 0 || lr === lc)) return [a];
    const len = Math.max(lr, lc);
    return Array.from({ length: len + 1 }, (_, k) => [a[0] + dr * k, a[1] + dc * k]);
  };
  const cellAt = (x, y) => {
    const el = document.elementFromPoint(x, y)?.closest?.("[data-wr]");
    return el && box.current.contains(el) ? [+el.dataset.wr, +el.dataset.wc] : null;
  };
  const finish = (a, b) => {
    const cells = line(a, b);
    const text = cells.map(([r, c]) => grid[r][c]).join("");
    const hit = list.find(w => !found[w.key] && (w.key === text || w.key === [...text].reverse().join("")));
    if (hit) {
      const next = { ...found, [hit.key]: cells.map(([r, c]) => r * n + c) };
      setFound(next);
      const left = list.length - Object.keys(next).length;
      setMsg(left === 0 ? `All ${list.length} words found. Shabash!` : `Found ${hit.label}. ${left} to go.`);
    } else if (cells.length > 1) setMsg("Not a word from the list. Try again.");
    setSel(null);
  };

  const onDown = e => {
    const c = cellAt(e.clientX, e.clientY); if (!c) return;
    e.preventDefault();
    box.current.setPointerCapture?.(e.pointerId);
    dragging.current = true; moved.current = false;
    if (sel && sel.tap) { finish(sel.start, c); dragging.current = false; return; } // second tap of tap-tap mode
    setSel({ start: c, end: c });
  };
  const onMove = e => {
    if (!dragging.current || !sel) return;
    const c = cellAt(e.clientX, e.clientY);
    if (c && (c[0] !== sel.end[0] || c[1] !== sel.end[1])) { moved.current = true; setSel(s => ({ ...s, end: c })); }
  };
  const onUp = () => {
    if (!dragging.current || !sel) return;
    dragging.current = false;
    if (moved.current) finish(sel.start, sel.end);
    else setSel(s => ({ ...s, tap: true })); // first tap: wait for the last letter
  };

  const selected = new Set(sel ? line(sel.start, sel.end).map(([r, c]) => r * n + c) : []);
  const done = new Set(Object.values(found).flat());

  return (
    <>
      <div className="ws-wrap">
        <div className="ws-grid fit" ref={box} style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}
          onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={() => { dragging.current = false; setSel(null); }}>
          {grid.flatMap((row, r) => row.map((ch, c) => {
            const i = r * n + c;
            return <button key={i} type="button" data-wr={r} data-wc={c} className={selected.has(i) ? "sel" : done.has(i) ? "found" : ""} aria-label={`${ch}, row ${r + 1} column ${c + 1}`}>{ch}</button>;
          }))}
        </div>
      </div>
      <p className="ws-msg" aria-live="polite">{msg}</p>
      <ul className="ws-words">{list.map(w => <li key={w.key} className={found[w.key] ? "done" : ""}>{w.label}</li>)}</ul>
    </>
  );
}
