import { useCallback, useEffect, useState } from "react";
import { store } from "./text.js";

// Light/dark switch shared by every page. Same storage key as the original Issue 01 page.
const KEY = "naama-theme";
const isDark = () => getComputedStyle(document.documentElement).colorScheme.includes("dark");

export function applySavedTheme() {
  const t = store.get(KEY);
  if (t) document.documentElement.dataset.theme = t;
}

export function useTheme() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    setDark(isDark());
    const mq = matchMedia("(prefers-color-scheme: dark)");
    const on = () => setDark(isDark());
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  const toggle = useCallback(() => {
    const t = isDark() ? "light" : "dark";
    store.set(KEY, t);
    document.documentElement.dataset.theme = t;
    setDark(isDark());
  }, []);
  return { dark, toggle, label: dark ? "Light" : "Dark" };
}

// Each page sets its own <body> class (Issue 02 pages use the "ft" newspaper theme) and tab title.
export function usePage(bodyClass, title) {
  useEffect(() => {
    document.body.className = bodyClass;
    document.title = title;
  }, [bodyClass, title]);
}
