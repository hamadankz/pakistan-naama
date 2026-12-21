// Runs the finished website on your computer: `npm run build` once, then `npm start`.
// Serves the built site from dist/ and the Ask Naama API at /api/ask (AI answers if ANTHROPIC_API_KEY is set).
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, "dist");

// Read a local .env file (KEY=value lines), e.g. ANTHROPIC_API_KEY for Ask Naama's AI answers.
const envFile = path.join(HERE, ".env");
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && m[2] && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}
const PORT = Number(process.env.PORT) || 3000;
const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
  ".webp": "image/webp", ".svg": "image/svg+xml", ".ico": "image/x-icon", ".txt": "text/plain; charset=utf-8", ".mp4": "video/mp4",
};

if (!fs.existsSync(path.join(ROOT, "index.html"))) {
  console.error("\n  The site hasn't been built yet. Run:  npm run build   then:  npm start\n");
  process.exit(1);
}

http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  if (url.pathname === "/api/ask") {
    const { handleNode } = await import("./server/http-handler.mjs");
    return handleNode(req, res);
  }
  let file = path.normalize(path.join(ROOT, decodeURIComponent(url.pathname)));
  if (!file.startsWith(ROOT)) { res.statusCode = 403; return res.end("Forbidden"); }
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
  if (!fs.existsSync(file)) {
    if (path.extname(file)) { res.statusCode = 404; return res.end("Not found"); } // a missing photo or script
    file = path.join(ROOT, "index.html"); // every page lives in index.html (#/issue-01, #/issue-02 …)
  }
  res.setHeader("Content-Type", TYPES[path.extname(file).toLowerCase()] || "application/octet-stream");
  res.setHeader("Cache-Control", file.includes(`${path.sep}assets${path.sep}`) ? "public, max-age=31536000, immutable" : "no-cache");
  fs.createReadStream(file).pipe(res);
}).listen(PORT, () => {
  console.log(`\n  The Pakistan Naama is running:  http://localhost:${PORT}`);
  console.log(`  Issue 01: http://localhost:${PORT}/#/issue-01    Issue 02: http://localhost:${PORT}/#/issue-02    Sports: http://localhost:${PORT}/#/issue-02/sports`);
  console.log(`  Ask Naama: ${process.env.ANTHROPIC_API_KEY ? "AI answers on (Claude)" : "offline search (set ANTHROPIC_API_KEY for AI answers)"}\n`);
});
