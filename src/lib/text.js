// Small helpers shared by both issues (same rules as the original pages).
export const words = a => [a.title, a.dek, ...(a.body || []).filter(p => !p.startsWith("!img "))].join(" ").split(/\s+/).length;
export const readTime = a => `${Math.max(1, Math.round(words(a) / 220))} min read`;
export const today = () =>
  new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
export const initial = n => (String(n).replace(/[^A-Za-z]/g, "")[0] || "N").toUpperCase();
export const monoColors = ["var(--burgundy)", "var(--orange)", "var(--olive)"];
export const plain = s => String(s ?? "").replace(/\[|\]/g, "");

export const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
};

export function toast(msg) {
  window.dispatchEvent(new CustomEvent("naama-toast", { detail: msg }));
}

// Scroll to a section on the current page (section links can't use #hash because the router uses it).
export function scrollToSection(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
}
