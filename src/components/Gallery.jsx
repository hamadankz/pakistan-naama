import { useCallback, useEffect, useRef, useState } from "react";
import { imageUrl } from "../lib/images.js";

/* Photo grid. Tapping a photo opens the full-screen viewer. Extra tiles (e.g. a short clip) can be passed as children. */
export function Gallery({ photos, onOpen, className = "gallery", accentAfter = -1, children = null }) {
  const items = [];
  photos.forEach((p, i) => {
    const url = imageUrl(p.src);
    if (url) items.push(
      <button key={p.src} className={p.wide ? "wide" : ""} aria-label={`Open photo: ${p.cap}`} onClick={() => onOpen(photos, i)}>
        <img src={url} alt={p.cap} loading="lazy" /><span className="gcap">{p.cap}</span>
      </button>
    );
    if (i === accentAfter) items.push(<div key="accent" className="sp-accent" aria-hidden="true" />);
  });
  return <div className={className}>{items}{children}</div>;
}

/* Full-screen photo viewer: arrows, swipe, Esc. */
export function useLightbox() {
  const [state, setState] = useState(null); // { list, i }
  const open = useCallback((list, i) => setState({ list, i }), []);
  const close = useCallback(() => setState(null), []);
  const step = useCallback(d => setState(s => s && { ...s, i: (s.i + d + s.list.length) % s.list.length }), []);
  const element = state ? <Lightbox photo={state.list[state.i]} count={`${state.i + 1} / ${state.list.length}`} onClose={close} onStep={step} /> : null;
  return { open, element };
}

function Lightbox({ photo, count, onClose, onStep }) {
  const closeBtn = useRef(null), sx = useRef(null);
  useEffect(() => {
    document.body.style.overflow = "hidden";
    closeBtn.current?.focus();
    const key = e => { if (e.key === "Escape") onClose(); if (e.key === "ArrowRight") onStep(1); if (e.key === "ArrowLeft") onStep(-1); };
    document.addEventListener("keydown", key);
    return () => { document.body.style.overflow = ""; document.removeEventListener("keydown", key); };
  }, [onClose, onStep]);
  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label="Photo viewer"
      onTouchStart={e => { sx.current = e.touches[0].clientX; }}
      onTouchEnd={e => { if (sx.current !== null) { const dx = e.changedTouches[0].clientX - sx.current; if (Math.abs(dx) > 50) onStep(dx < 0 ? 1 : -1); sx.current = null; } }}>
      <div className="lb-bar"><span>{count}</span><button ref={closeBtn} onClick={onClose}>Close ✕</button></div>
      <div className="lb-stage" onClick={e => { if (e.target === e.currentTarget) onClose(); }}><img src={imageUrl(photo.src)} alt={photo.cap} /></div>
      <div className="lb-foot">
        <p className="lb-cap">{photo.cap}<small>{photo.credit || ""}</small></p>
        <div className="lb-nav"><button onClick={() => onStep(-1)}>‹ Prev</button><button onClick={() => onStep(1)}>Next ›</button></div>
      </div>
    </div>
  );
}
