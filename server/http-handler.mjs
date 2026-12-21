// /api/ask for Node's http server (used by `npm start` and by Vite during `npm run dev`).
//   GET  → { ai: true|false }   tells the chat whether AI answers are switched on
//   POST → { question, history } → the answer, streamed as plain text
import { askNaama, AskError, aiConfigured, rateLimited } from "./ask-naama.mjs";

const sendJson = (res, status, body) => {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
};

export async function handleNode(req, res) {
  if (req.method === "GET") return sendJson(res, 200, { ai: aiConfigured() });
  if (req.method !== "POST") return sendJson(res, 405, { error: "Use POST." });

  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || req.socket?.remoteAddress || "local";
  if (rateLimited(ip)) return sendJson(res, 429, { error: "You've asked a lot of questions. Try again in a few minutes." });

  let raw = "";
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 20_000) return sendJson(res, 413, { error: "That message is too long." });
  }
  let body;
  try { body = JSON.parse(raw || "{}"); } catch { return sendJson(res, 400, { error: "That request wasn't valid." }); }

  const ac = new AbortController();
  res.on("close", () => { if (!res.writableEnded) ac.abort(); }); // reader closed the chat mid-answer
  const answer = askNaama({ question: body.question, history: body.history, signal: ac.signal });

  // Wait for the first piece of text so problems (no key, bad question) come back as a proper error status.
  let first;
  try { first = await answer.next(); }
  catch (e) { return sendJson(res, e.status || 500, { error: e instanceof AskError ? e.message : "Something went wrong answering that." }); }
  if (first.done) return sendJson(res, 502, { error: "The AI guide didn't answer. Try again." });

  res.statusCode = 200;
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.write(first.value);
  try { for await (const chunk of answer) res.write(chunk); }
  catch { if (!ac.signal.aborted) res.write("\n\n(The answer was cut off. Try asking again.)"); }
  res.end();
}
