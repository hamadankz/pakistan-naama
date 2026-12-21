import { useEffect, useRef, useState } from "react";

const PHONE = "(max-width: 800px)";

/* "Read the Issue": 3D page-turning leaves on wide screens, one page at a time on phones.
   pages: list of page descriptors · renderPage(page, number) → JSX · padPage: inserted before the last page
   when the count is odd (3D needs pairs) – the original Issue 01 repeats its Editor's Note page there. */
export function Book({ pages, renderPage, padPage }) {
  const [phone, setPhone] = useState(() => matchMedia(PHONE).matches);
  const [pos, setPos] = useState(0);
  const [lift, setLift] = useState(null);
  const host = useRef(null), sx = useRef(null);

  useEffect(() => {
    const mq = matchMedia(PHONE);
    const on = () => { setPhone(mq.matches); setPos(0); };
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  const list = !phone && pages.length % 2 && padPage ? [...pages.slice(0, -1), padPage, pages[pages.length - 1]] : pages;
  const leaves = phone ? 0 : Math.ceil(list.length / 2);
  const max = phone ? list.length - 1 : leaves;

  const turn = d => {
    const next = Math.max(0, Math.min(max, pos + d));
    if (next === pos) return;
    if (!phone) {
      setLift(d > 0 ? pos : next);       // raise the turning leaf, then flip it
      setTimeout(() => { setPos(next); setLift(null); }, 20);
    } else setPos(next);
  };

  const info = phone ? `${pos + 1} / ${list.length}` : pos === 0 ? "Cover" : pos === leaves ? "Back cover" : `Pages ${2 * pos - 1}–${2 * pos}`;

  return (
    <>
      <div ref={host} tabIndex={0} aria-label="Magazine. Use left and right arrow keys to turn pages."
        onKeyDown={e => { if (e.key === "ArrowRight") turn(1); if (e.key === "ArrowLeft") turn(-1); }}
        onTouchStart={e => { sx.current = e.touches[0].clientX; }}
        onTouchEnd={e => { if (sx.current !== null) { const dx = e.changedTouches[0].clientX - sx.current; if (Math.abs(dx) > 50) turn(dx < 0 ? 1 : -1); sx.current = null; } }}>
        {phone ? (
          <div className="book-mobile">{renderPage(list[pos], pos)}</div>
        ) : (
          <div className="book3d">
            {Array.from({ length: leaves }, (_, k) => {
              const flipped = k < pos;
              const z = lift === k ? 999 : flipped ? k + 1 : leaves - k;
              return (
                <div key={k} className={`leaf${flipped ? " flipped" : ""}`} style={{ zIndex: z }}>
                  <div className="face front">{renderPage(list[2 * k], 2 * k)}</div>
                  <div className="face back">{list[2 * k + 1] ? renderPage(list[2 * k + 1], 2 * k + 1) : <div className="pg" />}</div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      <div className="flip">
        <button className="btn" onClick={() => turn(-1)} disabled={pos === 0}>‹ Prev</button>
        <span aria-live="polite">{info}</span>
        <button className="btn" onClick={() => turn(1)} disabled={pos === max}>Next ›</button>
      </div>
    </>
  );
}
