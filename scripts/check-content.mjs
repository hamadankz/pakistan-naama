// Runs before every build (`npm run build`) and on its own with `npm run check`.
// Stops the build if a photo is missing, two stories share an id or a draft note would show on a page,
// and lists the pieces still to come.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ISSUE_01, ISSUE_02, ISSUE_03, ARTICLES_03, RAW_ISSUE_01 } from "../src/lib/articles.js";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const ASSETS = path.join(ROOT, "src", "assets");
const errors = [], notes = [], notes3 = [];

const a1 = [ISSUE_01.main, ...ISSUE_01.side, ...ISSUE_01.columns, ...ISSUE_01.reports, ...ISSUE_01.entertainment];
const C = ISSUE_02;
const a2 = [C.mainStory, C.cover, ...(C.side || []), C.travel, ...(C.opinion || []), ...C.food, C.sports.lead, ...C.sports.columns, C.entertainment.hotTake].filter(Boolean);

// 1) Every story needs an id, a title, an author (unsigned Issue 01 samples excepted) and some text; ids must be unique.
const seen = new Map();
const a3 = ARTICLES_03;
for (const [issue, list] of [["01", a1], ["02", a2], ["03", a3]]) {
  for (const a of list) {
    for (const k of ["id", "title", "section"]) if (!a[k]) errors.push(`Issue ${issue}: a story is missing "${k}" (${a.title || a.id || "untitled"})`);
    if (!a.author && issue === "03") { notes3.push(`Writer's name for "${a.title}" (shown without a byline for now)`); }
    else if (!a.author && !(issue === "01" && a.sample)) errors.push(`Issue ${issue}: "${a.title}" has no author`);
    if (!Array.isArray(a.body) || !a.body.length) errors.push(`Issue ${issue}: "${a.title}" has no text in "body"`);
    if (seen.has(a.id)) errors.push(`Story id "${a.id}" is used twice (Issue ${seen.get(a.id)} and Issue ${issue}). Give one of them a new id.`);
    seen.set(a.id, issue);
  }
}

// 2) Every photo (and clip) used on a page must exist in src/assets.
const photos = new Set();
const add = p => { if (p) photos.add(p); };
const addStory = a => { add(a.image); (a.body || []).filter(p => p.startsWith("!img ")).forEach(p => add(p.slice(5).split("|")[0])); };
a1.forEach(addStory);
ISSUE_01.photos.photos.forEach(p => add(p.src));
add(ISSUE_01.photos.clip?.src);
a2.forEach(addStory);
C.sports.photos.forEach(p => add(p.src));
C.photoFeature.photos.forEach(p => add(p.src));
add(C.entertainment.cartoon?.image); add(C.entertainment.maze?.image);
const n2 = photos.size;
const I3 = ISSUE_03;
a3.forEach(addStory);
I3.photos.list.forEach(p => add(p.src));
I3.features.forEach(f => (f.rated || []).forEach(r => add(r.image)));
I3.karachi.stops.forEach(s => add(s.image));
add(I3.entertainment.cartoon.image);
for (const p of photos) if (!fs.existsSync(path.join(ASSETS, p))) errors.push(`Missing photo: src/assets/${p}`);

// 3) Issue 01: every photo placed inside a story found its paragraph, and no [draft note] is left on the page.
for (const [id, list] of Object.entries(ISSUE_01.photos.inline)) {
  const a = a1.find(x => x.id === id);
  const placed = a ? a.body.filter(p => p.startsWith("!img ")).length : 0;
  if (placed !== list.length) errors.push(`Issue 01 "${id}": ${list.length - placed} photo(s) in issue-01-photos.js didn't find the paragraph they go after`);
}
const shown = a1.flatMap(a => [a.title, a.dek, a.author, ...a.body.filter(p => !p.startsWith("!img "))]).concat(ISSUE_01.editorsNote.text, ISSUE_01.editorsNote.author);
for (const t of shown) if (/[[\]]/.test(t)) errors.push(`Issue 01 would show a draft note: "${t.slice(0, 80)}"`);
const hidden = [RAW_ISSUE_01.main, ...RAW_ISSUE_01.side, ...RAW_ISSUE_01.columns, ...RAW_ISSUE_01.reports]
  .flatMap(a => [a.author, ...a.body]).join(" ").match(/\[[^\]]*\]/g)?.length || 0;

// 4) Puzzles: the sudoku answer keys must match their starting numbers.
for (const [name, s] of [["Issue 01 sudoku", ISSUE_01.sudoku], ["Issue 02 sudoku", C.entertainment.sudoku]]) {
  if (s.givens.length !== 81 || s.solution.length !== 81 || s.givens.some((g, i) => g && g !== s.solution[i])) errors.push(`${name}: the answer key doesn't match the starting grid`);
}

// 4b) Issue 03 crossword: answers that cross must share the same letter, and Desi Bingo needs 25 squares.
{
  const cw = I3.entertainment.crossword, grid = {};
  for (const c of cw.clues) [...c.answer].forEach((ch, j) => {
    const r = c.dir === "A" ? c.row : c.row + j, k = c.dir === "A" ? c.col + j : c.col;
    if (r >= cw.rows || k >= cw.cols) errors.push(`Issue 03 crossword: ${c.num} ${c.dir} runs off the grid`);
    if (grid[`${r},${k}`] && grid[`${r},${k}`] !== ch) errors.push(`Issue 03 crossword: ${c.num} ${c.dir} clashes with another answer at row ${r}, column ${k}`);
    grid[`${r},${k}`] = ch;
  });
  if (I3.entertainment.bingo.squares.length !== 25) errors.push("Issue 03 Desi Bingo needs exactly 25 squares (one of them null for the free square)");
  if (I3.sports.headlines.items.length !== I3.sports.headlines.sports.length) errors.push("Issue 03 headlines: give every headline a sport");
}
for (const p of I3.pending || []) notes3.push(`${p.what} (${p.who})`);

// 5) Pieces listed in the roles docket that haven't been sent yet.
for (const p of C.pending || []) if (!/military aid/i.test(p.what)) notes.push(`${p.what} (${p.who})`);  // the aid column ran in Issue 03

const n1 = new Set([...ISSUE_01.photos.photos.map(p => p.src), ...a1.map(a => a.image).filter(Boolean)]).size;
console.log(`\nThe Pakistan Naama · content check`);
console.log(`  Issue 01: ${a1.length} stories, ${n1} photos and a clip, ${hidden} draft notes kept out of the page`);
console.log(`  Issue 02: ${a2.length} stories, ${n2 - n1 - 1} photos, ${C.entertainment.playlist.songs.length} playlist songs`);
console.log(`  Issue 03: ${a3.length} pieces, ${photos.size - n2} photos, ${I3.entertainment.playlist.songs.length} playlist songs, crossword, emoji quiz and Desi Bingo`);
if (notes.length) console.log(`\n  Still to come for Issue 02 (not shown on the site yet):\n${notes.map(n => "   • " + n).join("\n")}`);
if (notes3.length) console.log(`\n  Still to come for Issue 03:\n${notes3.map(n => "   • " + n).join("\n")}`);
if (errors.length) {
  console.error(`\n  ✗ ${errors.length} problem(s) to fix before publishing:\n${errors.map(e => "   • " + e).join("\n")}\n`);
  process.exit(1);
}
console.log(`\n  ✓ Everything checks out.\n`);
