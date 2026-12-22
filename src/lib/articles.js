import RAW_ISSUE_01 from "../content/issue-01.js";
import ISSUE_01_PHOTOS from "../content/issue-01-photos.js";
import ISSUE_02 from "../content/issue-02.js";
import ISSUE_03 from "../content/issue-03.js";

/* ---------- Issue 01 as shown on the site ----------
   The words come from src/content/issue-01.js, which stays exactly as first published.
   On the site, the draft notes in [square brackets] are left out (a paragraph that was only a note is dropped),
   and the media team's café photos from src/content/issue-01-photos.js are added. */
const NOTE = /\s*\[[^\]]*\]/g;
export const stripNotes = s => String(s ?? "").replace(NOTE, "").replace(/\s{2,}/g, " ").trim();

function cleanBody(body = []) {
  return body
    .map(p => {
      const quote = p.startsWith("> ");
      const text = stripNotes(quote ? p.slice(2) : p);
      return text ? (quote ? "> " + text : text) : null;
    })
    .filter(Boolean);
}

function prepareIssue01(raw, photos) {
  const byId = new Map(photos.photos.map(p => [p.id, p]));
  const story = a => {
    const body = cleanBody(a.body);
    for (const { after, photo } of photos.inline[a.id] || []) {
      const at = body.findIndex(p => p.startsWith(after));
      const ph = byId.get(photo);
      if (at >= 0 && ph) body.splice(at + 1, 0, `!img ${ph.src}|${ph.cap}. ${ph.credit}`);
    }
    const cover = byId.get(photos.covers[a.id]);
    return {
      ...a,
      title: stripNotes(a.title),
      dek: stripNotes(a.dek),
      author: stripNotes(a.author),          // "[Writer]" on an unsigned sample becomes "" (no byline)
      image: cover ? cover.src : "",         // no empty photo boxes where the team had no photo
      imageCap: cover ? cover.credit : "",
      body,
    };
  };
  return {
    ...raw,
    editorsNote: { ...raw.editorsNote, text: stripNotes(raw.editorsNote.text), author: stripNotes(raw.editorsNote.author) },
    main: story(raw.main),
    side: raw.side.map(story),
    columns: raw.columns.map(story),
    reports: raw.reports.map(story),
    entertainment: raw.entertainment.map(story),
    photos,
  };
}

export const ISSUE_01 = prepareIssue01(RAW_ISSUE_01, ISSUE_01_PHOTOS);

// Every readable article in each issue, in reading order (same order as each issue's contents page).
export const ARTICLES_01 = [ISSUE_01.main, ...ISSUE_01.side, ...ISSUE_01.columns, ...ISSUE_01.reports, ...ISSUE_01.entertainment];

export const ARTICLES_02 = [
  ISSUE_02.mainStory,
  ISSUE_02.cover,
  ...(ISSUE_02.side || []),
  ISSUE_02.travel,
  ...(ISSUE_02.opinion || []),
  ...ISSUE_02.food,
  ISSUE_02.sports.lead,
  ...ISSUE_02.sports.columns,
  ISSUE_02.entertainment.hotTake,
].filter(a => a && a.id && Array.isArray(a.body) && a.body.length);

const SPORTS_IDS = new Set([ISSUE_02.sports.lead.id, ...ISSUE_02.sports.columns.map(c => c.id)]);

export function articleRoute(issue, id) {
  if (issue === "02" && SPORTS_IDS.has(id)) return `/issue-02/sports/${id}`;
  return `/issue-${issue}/${id}`;
}

/* ---------- Issue 03 · Winter Edition ----------
   The Bite-Size Headlines become one readable piece too, so the reader, search and Ask Naama can find them. */
const H3 = ISSUE_03.sports.headlines;
const HEADLINES_03 = {
  id: H3.id, section: "Sports", author: ISSUE_03.sports.by, title: H3.title,
  dek: `${H3.items.length} headlines from the fortnight in sport.`,
  body: H3.items.map((h, i) => `- ${H3.sports[i]}: ${h}`),
};
/* The Unwritten Dictionary: each glossary entry becomes a heading plus its paragraphs. */
const G3 = ISSUE_03.glossary;
const GLOSSARY_03 = G3 && {
  id: G3.id, section: G3.section, author: G3.author, editor: G3.editor, title: G3.title, dek: G3.dek,
  body: [
    ...G3.intro,
    ...G3.entries.flatMap((e, i) => [
      `## ${i + 1}. ${e.word} · ${e.urdu}`,
      `${e.pos}. ${e.gloss}`,
      e.def,
      `Personal experience: ${e.exp}`,
      ...e.notes.map(([k, v]) => `${k}: ${v}`),
    ]),
    ...G3.outro,
    `~ Edited by ${G3.editor}.`,
  ],
};
export const ARTICLES_03 = [
  ISSUE_03.cover,
  ...ISSUE_03.features,
  ...ISSUE_03.opinion,
  ...ISSUE_03.sports.columns,
  HEADLINES_03,
  ISSUE_03.karachi,
  ISSUE_03.review,
  ISSUE_03.screen,
  GLOSSARY_03,
].filter(a => a && a.id && Array.isArray(a.body) && a.body.length);

// One list for searching across the whole site (Ask Naama's offline mode).
export const ALL_ARTICLES = [
  ...ARTICLES_01.map(a => ({ issue: "01", a })),
  ...ARTICLES_02.map(a => ({ issue: "02", a })),
  ...ARTICLES_03.map(a => ({ issue: "03", a })),
];

export function findArticle(id) {
  return ALL_ARTICLES.find(x => x.a.id === id) || null;
}

export { ISSUE_02, ISSUE_03, RAW_ISSUE_01 };
