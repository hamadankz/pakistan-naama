// Builds the reading material the "Ask Naama" guide answers from: every article in Issue 01, Issue 02 and Issue 03,
// plus the playlists, puzzles, sports tables, credits, team and the pieces still to come.
// It reads the same prepared content the website shows (src/lib/articles.js), so the guide always matches the pages.
// Nothing here changes between requests, which keeps the prompt cacheable.

import { ISSUE_01, ISSUE_02, ISSUE_03, ARTICLES_03 } from "../src/lib/articles.js";

const hasBody = a => a && a.id && Array.isArray(a.body) && a.body.length;

export function articlesOf(i1, i2, a3 = ARTICLES_03) {
  const one = [i1.main, ...(i1.side || []), ...(i1.columns || []), ...(i1.reports || []), ...(i1.entertainment || [])]
    .filter(hasBody).map(a => ({ ...a, issue: "01" }));
  const two = [i2.mainStory, i2.cover, ...(i2.side || []), i2.travel, ...(i2.opinion || []), ...(i2.food || []), i2.sports?.lead, ...(i2.sports?.columns || []), i2.entertainment?.hotTake]
    .filter(hasBody).map(a => ({ ...a, issue: "02" }));
  const three = a3.filter(hasBody).map(a => ({ ...a, issue: "03" }));
  return [...one, ...two, ...three];
}

// Turn the page's body markup into plain reading text.
function plainBody(body = []) {
  return body.map(p => {
    if (p.startsWith("!img ")) { const cap = p.slice(5).split("|")[1]; return cap ? `[Photo: ${cap}]` : ""; }
    if (p.startsWith("## ")) return `\n${p.slice(3).toUpperCase()}`;
    if (p.startsWith("> ")) return `Pull quote: ${p.slice(2)}`;
    if (p.startsWith("~ ")) return p.slice(2);
    if (p.startsWith("+ ") || p.startsWith("- ")) return `• ${p.slice(2)}`;
    return p;
  }).filter(Boolean).join("\n");
}

function articleBlock(a) {
  const status = a.sample
    ? "SAMPLE PLACEHOLDER: layout text written before the team's own article arrived. It is not the team's reporting."
    : "Final, as published by the team.";
  return [
    `=== ARTICLE [[${a.id}]] ===`,
    `Issue ${a.issue} | Section: ${a.section} | Title: ${a.title} | By: ${a.author || "not credited"}`,
    `Status: ${status}`,
    a.dek ? `Summary: ${a.dek}` : "",
    a.scores ? `Ratings: ${a.scores.map(s => `${s.dish} ${s.score == null ? "(rating to come)" : s.score + "/10"}`).join("; ")}` : "",
    "Text:",
    plainBody(a.body),
  ].filter(Boolean).join("\n");
}

const teamBlock = team => Object.entries(team || {}).map(([role, names]) => `${role}: ${names.join(", ")}`).join("\n");

export function buildBrief(i1 = ISSUE_01, i2 = ISSUE_02, i3 = ISSUE_03) {
  const arts = articlesOf(i1, i2);
  const e2 = i2.entertainment || {};
  const sp = i2.sports || {};
  const lines = [];

  lines.push(
    "ABOUT THE PAKISTAN NAAMA",
    "A student news magazine made by POL 268 Group 1 at LUMS, Lahore. Tagline: \"Stories the usual narrative leaves out.\"",
    "Website pages: the home page shows all three issues; Issue 01 (Fall Edition, October 2026), Issue 02 (November 2026) and Issue 03 (Winter Edition, December 2026, the latest) each have their own page, and Issue 02 has a separate Sports page.",
    "Social media: Instagram @the.pakistan.naama, X @thepakistannama, YouTube @thepakistannaama, and a Facebook page.",
    "",
    "CONTENTS",
    ...arts.map(a => `Issue ${a.issue} · [[${a.id}]] ${a.title} (${a.section}, by ${a.author || "not credited"})${a.sample ? " [sample placeholder]" : ""}`),
    "",
  );

  if (i2.pending?.length) {
    lines.push("NOT ON THE WEBSITE YET (listed in Issue 02's roles docket, text not yet sent to the website team)",
      ...i2.pending.filter(p => !/military aid/i.test(p.what)).map(p => `- ${p.what} (${p.who})`), "",
      "Note: Subhan Ali's column on foreign military aid, once listed for Issue 02, was published in Issue 03 as \"The Blue Wave Reaches Islamabad\" [[foreign-military-aid]].", "");
  }
  if (i1.editorsNote) lines.push("ISSUE 01 EDITOR'S NOTE" + (i1.editorsNote.sample ? " (sample placeholder)" : ""), `${i1.editorsNote.text} (${i1.editorsNote.author})`, "");
  if (i1.playlist?.length) lines.push("ISSUE 01 PLAYLIST: The Autumnal Playlist", ...i1.playlist.map((s, i) => `${i + 1}. ${s.title} by ${s.artist}`), "");
  if (i1.crossword?.clues) lines.push("ISSUE 01 CROSSWORD: Archaeological Sites of Pakistan. Answers in the grid: " + [...new Set(i1.crossword.clues.map(c => c.answer))].join(", "), "");
  if (i1.sudoku) lines.push("ISSUE 01 also has a playable sudoku (No. 4568, Easy).", "");
  if (i1.photos?.photos?.length) {
    lines.push(`ISSUE 01 PHOTOS: ${i1.photos.title}. ${i1.photos.dek} Photos by ${i1.photos.by}.`,
      "Photos: " + i1.photos.photos.map(p => p.cap).join("; "), "");
  }

  if (i2.photoFeature) {
    lines.push(`ISSUE 02 PHOTO FEATURE: ${i2.photoFeature.title}. ${i2.photoFeature.dek} Photos by ${i2.photoFeature.by}.`,
      "Photos: " + i2.photoFeature.photos.map(p => `${p.cap} (${p.credit})`).join("; "), "");
  }
  if (sp.headlines) lines.push(`ISSUE 02 SPORTS: ${sp.headlines.title}`, ...sp.headlines.items.map((h, i) => `${i + 1}. ${h}`), "");
  if (sp.standings) lines.push("Home Fixtures 2026 final points: " + sp.standings.map(s => `${s.team} ${s.points}`).join(", "));
  if (sp.stats) lines.push("Home Fixtures 2026 numbers: " + sp.stats.map(s => `${s.n} ${s.l}`).join("; "));
  if (sp.winners) lines.push("Who won what: " + sp.winners.map(w => `${w.team}: ${w.won}`).join(" | "), "");

  if (e2.playlist) {
    lines.push(`ISSUE 02 PLAYLIST: "${e2.playlist.title}", created by ${e2.by}. Each song is labelled master narrative, counter narrative, or both.`,
      ...e2.playlist.songs.map((s, i) => `${i + 1}. ${s.title}${s.artist ? " by " + s.artist : ""} [${s.tag} narrative${s.tag === "both" ? "s" : ""}]: ${s.note}`), "");
  }
  if (e2.cartoon) lines.push(`ISSUE 02 POLITICAL CARTOON by ${e2.by}: a university door shuts out workers holding an "End Subcontracting" banner. Caption: "${e2.cartoon.caption}"`);
  if (e2.wordSearch) lines.push(`ISSUE 02 WORD SEARCH: ${e2.wordSearch.title}. Words: ${e2.wordSearch.words.join(", ")}`);
  if (e2.maze) lines.push(`ISSUE 02 MAZE: ${e2.maze.caption}`);
  if (e2.sudoku) lines.push(`ISSUE 02 SUDOKU: ${e2.sudoku.title}, playable on the page.`);
  lines.push("");

  if (i3) lines.push(...issue3Block(i3));
  if (i2.credits) lines.push("ISSUE 02 CREDITS (who did what)", ...Object.entries(i2.credits).map(([k, v]) => `${k}:\n${v.map(x => "- " + x).join("\n")}`), "");
  if (i3?.credits) lines.push("ISSUE 03 CREDITS (who did what)", ...Object.entries(i3.credits).map(([k, v]) => `${k}:\n${v.map(x => "- " + x).join("\n")}`), "");
  lines.push("THE TEAM", teamBlock(i3?.team || i2.team || i1.team), "");

  lines.push("FULL TEXT OF EVERY ARTICLE", "", ...arts.map(articleBlock));
  return { text: lines.join("\n"), articles: arts.map(({ id, issue, title, section, author }) => ({ id, issue, title, section, author })) };
}

// Issue 03's puzzles, playlist, cartoon, headlines and photos.
function issue3Block(i3) {
  const e = i3.entertainment || {}, out = [];
  out.push(`ISSUE 03 (${i3.issue.edition}, ${i3.issue.month}): cover story [[${i3.cover.id}]] "${i3.cover.title}" by ${i3.cover.author}.`);
  if (i3.cover.stats) out.push("Cover numbers: " + i3.cover.stats.map(s => `${s.n} ${s.l}`).join("; "));
  const h = i3.sports?.headlines;
  if (h) out.push(`ISSUE 03 SPORTS: ${h.title} [[${h.id}]] by ${i3.sports.by}`, ...h.items.map((x, i) => `${i + 1}. [${h.sports[i]}] ${x}`));
  const k = i3.karachi;
  if (k?.stops) out.push(`ISSUE 03 KARACHI ROADS by ${k.author}: ` + k.stops.map(s => `${s.name} (${s.where}): ${s.meaning}`).join("; "));
  if (i3.review) out.push(`ISSUE 03 BOOK REVIEW: ${i3.review.book.title} by ${i3.review.book.by}, reviewed by ${i3.review.author}: ${i3.review.rating} out of 5 stars.`);
  if (i3.features?.[1]?.rated) out.push("Fest Season, things rated at the DHA Farmers' Market: " + i3.features[1].rated.map(r => `${r.name}: ${r.what}`).join("; "));
  if (e.playlist) out.push(`ISSUE 03 PLAYLIST by ${e.by}: "${e.playlist.title}", ${e.playlist.dek}`, ...e.playlist.songs.map((s, i) => `${i + 1}. ${s.title} by ${s.artist}`));
  if (e.cartoon) out.push(`ISSUE 03 POLITICAL CARTOON by ${e.by}: "${e.cartoon.caption}". ${e.cartoon.alt}`);
  if (e.crossword) out.push(`ISSUE 03 CROSSWORD: ${e.crossword.title}, playable on the page. Clues: ` + e.crossword.clues.map(c => `${c.num} ${c.dir === "A" ? "Across" : "Down"}: ${c.clue}`).join("; ") + ". (Don't give the answers unless the reader asks for them.)");
  if (e.emoji) out.push(`ISSUE 03 EMOJI QUIZ: ${e.emoji.title}, ${e.emoji.items.length} movies. Answers (give only if asked): ` + e.emoji.items.map(x => x.a).join(", "));
  if (e.bingo) out.push(`ISSUE 03 DESI BINGO: ${e.bingo.dek} Squares: ` + e.bingo.squares.filter(Boolean).join(" | "));
  if (i3.photos) out.push(`ISSUE 03 PHOTOS: ${i3.photos.title}. ` + i3.photos.list.map(p => `${p.cap} (${p.credit})`).join("; "));
  if (i3.webPhotos) out.push("ISSUE 03 PHOTOS FROM WIKIMEDIA COMMONS (used where a piece had no suitable photo): " + i3.webPhotos.map(p => `${p.for}: ${p.author}, ${p.license}`).join("; "));
  if (i3.pending?.length) out.push("NOT ON THE WEBSITE YET (part of Issue 03, text not yet sent to the website team): " + i3.pending.map(p => `${p.what} (${p.who})`).join("; "));
  out.push("Issue 03's second column, \"Priority on Wheels\" (about Punjab's scooties and laptops, flour prices and the 9.6 million out-of-school children), came without a writer's name, so no byline is shown.", "");
  return out;
}

let cache = null;
export async function loadBrief() {
  return (cache ??= buildBrief());
}
