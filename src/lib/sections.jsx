import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { scrollToSection } from "./text.js";

/* Highlights the menu item for the section in view, and scrolls to ?s=<section> when a page opens with one. */
export function useSections() {
  const [active, setActive] = useState("");
  const [params] = useSearchParams();
  const target = params.get("s");

  useEffect(() => {
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) setActive(en.target.id); }), { rootMargin: "-40% 0px -55% 0px" });
    document.querySelectorAll("section.block[id]").forEach(s => io.observe(s));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!target) return;
    const t = setTimeout(() => scrollToSection(target), 60);
    return () => clearTimeout(t);
  }, [target]);

  return active;
}

/* Menu link to a section of the current page. Real link (opens in a new tab too), smooth scroll on click. */
export function SectionLink({ base, id, active, className = "", children }) {
  return (
    <a href={`#${base}?s=${id}`} className={[className, active === id ? "on" : ""].filter(Boolean).join(" ")}
      onClick={e => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return; e.preventDefault(); scrollToSection(id); }}>
      {children}
    </a>
  );
}
