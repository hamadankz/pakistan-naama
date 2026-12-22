import { useCallback, useEffect, useRef, useState } from "react";
import { imageUrl, thumbUrl, preloadImage } from "../lib/images.js";

/* Photo grid. Tiles use small previews; touching or hovering a tile starts loading the full photo, so the viewer opens at once.
   Extra tiles (e.g. a short clip) can be passed as children. */
export function Gallery({ photos, onOpen, className = "gallery", accentAfter = -1, children = null }) {
  const items = [];
  photos.forEach((p, i) => {
    const url = thumbUrl(p.src);
    if (url) items.push(
      <button key={p.src} className={p.wide ? "wide" : ""} aria-label={`Open photo: ${p.cap}`}
        onPointerEnter={() => preloadImage(p.src)} onPointerDown={() => preloadImage(p.src)} onFocus={() => preloadImage(p.src)}
        onClick={() => onOpen(photos, i)}>
        <img src={url} alt={p.cap} loading="lazy" decoding="async" /><span className="gcap">{p.cap}</span>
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
  // The photos either side, warmed up once the current one has arrived, so Next / Prev are instant too.
  const around = state ? [1, -1].map(d => state.list[(state.i + d + state.list.length) % state.list.length]?.src) : [];
  const element = state ? <Lightbox photo={state.list[state.i]} around={around} count={`${state.i + 1} / ${state.list.length}`} onClose={close} onStep={step} /> : null;
  return { open, element };
}

function Lightbox({ photo, around = [], count, onClose, onStep }) {
  const closeBtn = useRef(null), sx = useRef(null);
  useEffect(() => {
    document.body.style.overflow = "hidden";
    closeBtn.current?.focus();
    const key = e => { if (e.key === "Escape") onClose(); if (e.key === "ArrowRight") onStep(1); if (e.key === "ArrowLeft") onStep(-1); };
    document.addEventListener("keydown", key);
    return () => { document.body.style.overflow = ""; document.removeEventListener("keydown", key); };
  }, [onClose, onStep]);
  const full = imageUrl(photo.src), small = thumbUrl(photo.src);
  const [ready, setReady] = useState(null);   // url of the full photo once it has arrived
  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label="Photo viewer"
      onTouchStart={e => { sx.current = e.touches[0].clientX; }}
      onTouchEnd={e => { if (sx.current !== null) { const dx = e.changedTouches[0].clientX - sx.current; if (Math.abs(dx) > 50) onStep(dx < 0 ? 1 : -1); sx.current = null; } }}>
      <div className="lb-bar"><span>{count}</span><button ref={closeBtn} onClick={onClose}>Close ✕</button></div>
      <div className="lb-stage" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
        {/* The small preview (already downloaded for the tile) shows at once; the sharp photo replaces it when it arrives. */}
        {small && small !== full && ready !== full && <img className="lb-img lb-prev" src={small} alt="" aria-hidden="true" />}
        <img key={full} className={`lb-img lb-full${ready === full || small === full ? " on" : ""}`} src={full} alt={photo.cap}
          decoding="async" onLoad={() => { setReady(full); around.forEach(preloadImage); }} />
      </div>
      <div className="lb-foot">
        <p className="lb-cap">{photo.cap}<small>{photo.credit || ""}</small></p>
        <div className="lb-nav"><button onClick={() => onStep(-1)}>‹ Prev</button><button onClick={() => onStep(1)}>Next ›</button></div>
      </div>
    </div>
  );
}
