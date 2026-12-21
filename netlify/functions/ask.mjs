// Netlify version of /api/ask (same behaviour as server/http-handler.mjs).
// AI answers need ANTHROPIC_API_KEY in Netlify → Site configuration → Environment variables (then redeploy).
// Without it, GET returns { ai: false } and the website's chat answers in offline mode.

import { askNaama, AskError, aiConfigured, rateLimited } from "../../server/ask-naama.mjs";

const json = (status, body) => new Response(JSON.stringify(body), {
  status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
});

export default async (req, context) => {
  if (req.method === "GET") return json(200, { ai: aiConfigured() });
  if (req.method !== "POST") return json(405, { error: "Use POST." });
  if (rateLimited(context?.ip || "unknown")) return json(429, { error: "You've asked a lot of questions. Try again in a few minutes." });

  let body;
  try {
    const text = await req.text();
    if (text.length > 20_000) return json(413, { error: "That message is too long." });
    body = JSON.parse(text || "{}");
  } catch { return json(400, { error: "That request wasn't valid." }); }

  const answer = askNaama({ question: body.question, history: body.history, signal: req.signal });

  // Wait for the first piece of text so problems (no key, bad question) come back as a proper error status.
  let first;
  try { first = await answer.next(); }
  catch (e) { return json(e.status || 500, { error: e instanceof AskError ? e.message : "Something went wrong answering that." }); }
  if (first.done) return json(502, { error: "The AI guide didn't answer. Try again." });

  const enc = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      controller.enqueue(enc.encode(first.value));
      try { for await (const chunk of answer) controller.enqueue(enc.encode(chunk)); }
      catch { controller.enqueue(enc.encode("\n\n(The answer was cut off. Try asking again.)")); }
      controller.close();
    },
  });
  return new Response(stream, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
};

export const config = { path: "/api/ask" };
