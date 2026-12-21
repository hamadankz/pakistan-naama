import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

// Lets a local .env file switch on Ask Naama's AI answers during `npm run dev` (the key stays on the server side).
const env = loadEnv("development", process.cwd(), "");
if (env.ANTHROPIC_API_KEY && !process.env.ANTHROPIC_API_KEY) process.env.ANTHROPIC_API_KEY = env.ANTHROPIC_API_KEY;

// Serves the Ask Naama API (/api/ask) while you run `npm run dev` or `npm run preview`, so it works locally too.
function askNaamaApi() {
  const mount = server => {
    server.middlewares.use("/api/ask", async (req, res) => {
      const { handleNode } = await import("./server/http-handler.mjs");
      return handleNode(req, res);
    });
  };
  return { name: "ask-naama-api", configureServer: mount, configurePreviewServer: mount };
}

export default defineConfig({
  base: "./", // relative paths: the built site works in any folder, on Netlify, Vercel or VS Code Live Server
  plugins: [react(), askNaamaApi()],
  build: { outDir: "dist", assetsInlineLimit: 0, chunkSizeWarningLimit: 1500 },
  server: { port: 5173, open: true },
});
