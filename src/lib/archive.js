import { ALL_ARTICLES } from "./articles.js";

/* The three issues as one magazine: topic groups for the home-page archive, and "Keep reading" suggestions
   that can come from any issue. Nothing here changes an article; it only reads ALL_ARTICLES. */

export const ISSUES = [
  { n: "03", name: "Winter Edition", month: "December 2026", to: "/issue-03" },
  { n: "02", name: "November", month: "November 2026", to: "/issue-02" },
  { n: "01", name: "Fall Edition", month: "October 2026", to: "/issue-01" },
];

export const TOPICS = ["Big stories", "Opinion", "Food", "Sports", "City & campus", "Books & culture"];
export function topicOf(a) {
  const s = `${a.section}`.toLowerCase();
  if (/sport/.test(s)) return "Sports";
  if (/food|recipe/.test(s)) return "Food";
  if (/column|op-ed|hot take/.test(s)) return "Opinion";
  if (/travel|city|campus/.test(s)) return "City & campus";
  if (/book|entertainment/.test(s)) return "Books & culture";
  return "Big stories";
}

const STOP = new Set("about after again against also among another because been before being between both could does doing during each every from further have having here into just like made make many more most much must only other over same should since some such than that their them then there these they this those through under until very were what when where which while will with would your youre its it's it’s".split(" "));
const words = a => {
  const text = [a.title, a.dek, ...(a.body || []).filter(p => !p.startsWith("!img ")).slice(0, 6)].join(" ").toLowerCase();
  return new Set(text.split(/[^a-zÀ-ɏ]+/).filter(w => w.length > 4 && !STOP.has(w)));
};
const cache = new Map();
const wordsOf = a => { if (!cache.has(a.id)) cache.set(a.id, words(a)); return cache.get(a.id); };

// Up to `n` stories to read next: the best matches by shared words and topic, at least one from another issue.
export function related(id, n = 3) {
  const me = ALL_ARTICLES.find(x => x.a.id === id);
  if (!me) return [];
  const mine = wordsOf(me.a), topic = topicOf(me.a);
  const scored = ALL_ARTICLES.filter(x => x.a.id !== id).map(x => {
    let s = 0;
    for (const w of wordsOf(x.a)) if (mine.has(w)) s++;
    if (topicOf(x.a) === topic) s += 14;
    if (x.issue !== me.issue) s += 2;           // favour the other issues a little
    if (x.a.sample) s -= 8;                     // Issue 01's sample texts last
    return { ...x, s };
  }).sort((p, q) => q.s - p.s);
  const pick = scored.slice(0, n);
  if (!pick.some(x => x.issue !== me.issue)) { const other = scored.find(x => x.issue !== me.issue); if (other) pick[n - 1] = other; }
  return pick;
}
