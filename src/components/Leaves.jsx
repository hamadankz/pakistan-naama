import { useEffect, useRef } from "react";

/* Falling leaves behind the masthead (same drawing as the original Issue 01 page). */
export function Leaves() {
  const ref = useRef(null);
  useEffect(() => {
    const cv = ref.current;
    if (!cv || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = cv.getContext("2d");
    const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
    let W = 0, H = 0, visible = true, raf = 0;
    const size = () => { const d = devicePixelRatio || 1; W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
    size();
    addEventListener("resize", size);
    const mk = y => ({ x: Math.random() * W, y: y ?? -20, s: 6 + Math.random() * 9, v: .25 + Math.random() * .5, a: Math.random() * 6.28, sp: (Math.random() - .5) * .03, sw: Math.random() * 6.28, c: ["--burgundy", "--orange", "--olive"][Math.floor(Math.random() * 3)] });
    const L = Array.from({ length: Math.max(10, Math.round(W / 70)) }, () => mk(Math.random() * H));
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(cv);
    const frame = () => {
      if (visible) {
        ctx.clearRect(0, 0, W, H);
        for (const l of L) {
          l.y += l.v; l.sw += .02; l.x += Math.sin(l.sw) * .5; l.a += l.sp;
          if (l.y > H + 20) Object.assign(l, mk());
          ctx.save(); ctx.translate(l.x, l.y); ctx.rotate(l.a); ctx.globalAlpha = .28; ctx.fillStyle = css(l.c);
          ctx.beginPath(); ctx.moveTo(0, -l.s); ctx.quadraticCurveTo(l.s * .8, 0, 0, l.s); ctx.quadraticCurveTo(-l.s * .8, 0, 0, -l.s); ctx.fill();
          ctx.globalAlpha = .4; ctx.strokeStyle = css("--bg"); ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(0, -l.s); ctx.lineTo(0, l.s); ctx.stroke();
          ctx.restore();
        }
      }
      raf = requestAnimationFrame(frame);
    };
    frame();
    return () => { cancelAnimationFrame(raf); io.disconnect(); removeEventListener("resize", size); };
  }, []);
  return <canvas ref={ref} aria-hidden="true" />;
}
