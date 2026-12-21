// Vercel version of /api/ask. It reuses the same handler as the Netlify function.
// AI answers need ANTHROPIC_API_KEY in Vercel → Project → Settings → Environment Variables (then redeploy).
// Without it, GET returns { ai: false } and the website's chat answers in offline mode.

import handler from "../netlify/functions/ask.mjs";

const run = request =>
  handler(request, { ip: request.headers.get("x-forwarded-for")?.split(",")[0].trim() });

export { run as GET, run as POST };
