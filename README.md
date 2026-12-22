# The Pakistan Naama — website

The website of **The Pakistan Naama**, the student magazine of POL 268 Group 1 (LUMS, Lahore).
Built with **React**, **JavaScript**, **HTML/CSS** and **Node.js** (Vite builds the site).

## What's on the site

| Page | Address (after your site link) | What it is |
|---|---|---|
| Home | `/#/` | All three issues, newest first |
| Issue 01 | `/#/issue-01` | Fall Edition as first published on 23 October 2026, with the media team's café photos (31 photos and a short clip) and without the draft notes |
| Issue 02 | `/#/issue-02` | November 2026, newspaper-style front page |
| Sports | `/#/issue-02/sports` | Issue 02's Sports page (Home Fixtures 2026, both columns, headlines) |
| Issue 03 | `/#/issue-03` | Winter Edition, December 2026: cover story, features, two columns, sports, Karachi Roads, a book review, photos and the Winter Break games (crossword, emoji quiz, Desi Bingo). Its content is in `src/content/issue-03.js` |
| A story | `/#/issue-02/kartarpur` | Any story opens in the reader and has its own link to share |

Every page also has **Ask Naama** (the ✦ button): a guide that answers questions about all three issues.
Old links still work: `issue-02.html` and the old `#story` links forward to the right page.

## Run it on your computer (VS Code)

Needs **Node.js 20 or newer** (nodejs.org).

1. Open this folder in VS Code (**File → Open Folder** → `pakistan-naama-website`).
2. Open the terminal (**Terminal → New Terminal**) and run once:
   ```
   npm install
   ```
3. Start it:
   ```
   npm run dev
   ```
   Your browser opens the site. Edits to any file show up immediately.

Other commands: `npm run build` makes the finished site in the `dist` folder · `npm start` runs that finished site at http://localhost:3000 · `npm run check` checks every story and photo.

## Put it online with Vercel

1. Put the project on GitHub. `package.json` and `vercel.json` must be at the top level of the repository.
2. On **vercel.com**: **Add New → Project** → import the repository.
3. Keep the detected settings (Framework **Vite**, build `npm run build`, output `dist`) and click **Deploy**.
4. Optional AI answers: **Project → Settings → Environment Variables** → add `ANTHROPIC_API_KEY`, then redeploy. The function is `api/ask.js`.

## Put it online with Netlify

### Way 1 — drag and drop (easiest, no GitHub needed)
1. Run `npm run build` (or use the ready-made `dist` folder / `pakistan-naama-NETLIFY-UPLOAD.zip`).
2. Go to **app.netlify.com** → your site (or **Add new site → Deploy manually**).
3. Open **Deploys** and drag the **`dist` folder** onto the box that says "Drag and drop your site output folder here".
4. Done in about a minute. Ask Naama works in *offline mode* (it searches the issues itself).

> Drag the **`dist` folder**, not the whole project folder. Uploading the project folder is what causes a 404 page.

### Way 2 — GitHub + Netlify (updates itself every time you change GitHub)
1. Create a new GitHub repository and upload everything in this folder **except** `node_modules` and `dist`
   (or upload the contents of `pakistan-naama-GITHUB-UPLOAD.zip`). The files `package.json` and `netlify.toml` must be at the top level, not inside another folder.
2. In Netlify: **Add new site → Import an existing project → GitHub** → pick the repository.
3. Netlify reads `netlify.toml` by itself (build command `npm run build`, publish folder `dist`). Click **Deploy**.

## Issue 03: still to come

Listed in the group chat on 21 December but not sent to the website team yet (`npm run check` lists them; they show as "Coming soon" cards on the Issue 03 page):

1. The writer's name for the column **Priority on Wheels** (it is shown without a byline for now)

Natalia Anwar Malik's **The Green Flag Trap** arrived on 22 December and is in the Winter Break section (`screen` in `issue-03.js`).
Mashal Irfan's **The Unwritten Dictionary** arrived on 23 December and is in the Winter Break section too (`glossary` in `issue-03.js`; each entry has its Urdu, part of speech, meaning, definition, personal experience and notes, and `lib/articles.js` turns them into the story page).

Team photos for Issue 03 go in `src/assets/images/team/`, named after the person as written in `team` (lowercase, dashes): "Amna Billoo" → `amna-billoo.jpg`. A name with no photo shows its initial.
Gallery tiles use small previews from `src/assets/thumbs/` (same path as the photo). After adding a new photo, a preview isn't required: the full photo is used until one is made.

To add one: put it in `src/content/issue-03.js` (same text markup as Issue 02, explained at the top of the file) and remove it from `pending`.
Photos marked "via Wikimedia Commons" were found online for pieces with no suitable photo; their licences are in `webPhotos` and on the page's Team section.

## Adding the missing pieces (Issue 02)

These are listed in the team's Roles Docket but were never sent to the website team, so they aren't on the site yet.
`npm run check` lists them too.

1. **Column on foreign military aid** by Subhan Ali (edited by Amna Billoo). It arrived later and was published in Issue 03 as "The Blue Wave Reaches Islamabad".
2. **Scores out of 10** for the Lumen Doble burger and the San Sebastián cheesecake (Fatima Zahid / editors)

(The main story, "The Unwelcome Guest: Smog" by Subhan Ali, was added on 9 December. It leads the Issue 02 front page, with Javeria Tariq's two photos.)

How to add them (or send the Word/PDF files to whoever maintains the site). A story has this shape, one paragraph per line; put its photo in `src/assets/images/issue2/` with the same name as in `"image"`:

  ```js
  {
    "id": "military-aid",
    "section": "Column",
    "author": "Subhan Ali",
    "image": "images/issue2/example.jpg",
    "imageCap": "Photo: Name",
    "title": "Title",
    "dek": "One sentence that sums up the story",
    "body": [
      "First paragraph…",
      "> A quote you want to stand out",
      "## A subheading",
      "Next paragraph…",
      "~ Edited by Amna Billoo."
    ]
  },
  ```

- **Military aid column** — add it inside `"opinion": [ ]` in the same shape (use `"id": "military-aid"`, `"section": "Column"`).
- **Scores** — in `src/content/issue-02.js` find `"score": null` for the burger and cheesecake and type the numbers (e.g. `"score": 7`).
- Then remove the finished items from `"pending"`, run `npm run build`, and upload `dist` again.

Text markup inside `"body"`: `## ` subheading · `> ` pull quote · `~ ` credit line · `!img path|caption` photo · `- ` bullet · `+ ` numbered step.

**Issue 01's words stay as first published.** Please don't edit `src/content/issue-01.js`. The site leaves out the draft notes written in [square brackets] in that file (e.g. "[Add student interview findings.]"), and a byline that was only a note, such as "[Writer]", isn't shown.
Five Issue 01 pieces still carry a small **Sample text** label: they are placeholder drafts written before the team's own articles arrived. To replace one, send the real article (Natalia's "The Third Space Has a Menu", Mashal's op-ed, Fatima Zahid's Khawaja Asif column, Subhan's rabies story) to whoever maintains the site.

**Issue 01 photos:** they are in `src/assets/images/issue1/cafes/` and listed in `src/content/issue-01-photos.js` (gallery order, captions, the story's cover photo, and which paragraph each photo inside the coffee story follows). To add one, put the file in that folder and add a line to the list.

## Ask Naama with AI answers (optional)

Ask Naama works without any setup (offline mode). For answers written by Claude (AI):
1. Get an API key at **console.anthropic.com** (it needs a little credit; each question costs about one US cent).
2. Netlify (Way 2 only): **Site configuration → Environment variables → Add** `ANTHROPIC_API_KEY`, then redeploy.
   On your computer: copy `.env.example` to `.env` and paste the key there.
3. The note under the chat box changes to "Answers are written by Claude (AI)…".

It uses the model `claude-opus-5-5` with Anthropic's automatic fallback switched on (if a safety check declines a question, it is retried on another model). Never put the key in any file inside `src` or `public`: those are visible to every visitor.

## Where things are

| Path | What it is |
|---|---|
| `src/content/issue-01.js` | Issue 01's words (unchanged) |
| `src/content/issue-01-photos.js` | Issue 01's photos: gallery, captions, where they appear |
| `src/lib/articles.js` | Prepares both issues for the pages (leaves Issue 01's draft notes out, adds its photos) |
| `src/content/issue-02.js` | Issue 02's words, photos, puzzles, playlist, credits, team |
| `src/assets/images/issue1/cafes/` | Issue 01 photos (from the media team's Drive folder of 23 October) · `src/assets/video/` the café clip |
| `src/assets/images/issue2/` | Issue 02 photos (`hf/` Home Fixtures, `kartarpur/` photo feature, `balochistan/` the travel blog's photos by Insiya Bakali and Alesha Mushtaq) |
| `src/pages/` | The pages: `Home`, `Issue01`, `Issue02`, `Sports`, `NotFound` |
| `src/components/` | Reader, search, page-turning book, puzzles, playlist, galleries, Ask Naama |
| `src/styles/` | `base.css` (Issue 01's original design) · `issue2.css` (Issue 02 design) · `site.css` (home page, Ask Naama) |
| `server/`, `netlify/functions/ask.mjs` | Ask Naama's AI backend |
| `server.js` | Runs the finished site on your computer (`npm start`) |
| `scripts/check-content.mjs` | Checks every story and photo before each build |

## If something goes wrong

| What you see | Fix |
|---|---|
| Netlify shows "Page not found" | You uploaded the project folder. Upload the **`dist`** folder instead (Way 1), or check `netlify.toml` is at the top of your GitHub repository (Way 2). |
| A blank white page | You opened `index.html` by double-clicking. Use `npm run dev`, or open the site through Netlify. |
| `npm` isn't recognised | Install Node.js from nodejs.org, then close and reopen VS Code. |
| The build stops with "Missing photo" | A photo named in `issue-02.js` or `issue-01-photos.js` isn't in `src/assets/images`. The message names the file. |
| A photo from someone's iPhone won't show | iPhone `.HEIC` photos don't work on websites. Save it as `.jpg` first (on the phone: share → save as JPEG, or any online HEIC-to-JPG converter). |
