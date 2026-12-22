// Every photo in src/assets/images (and clip in src/assets/video) is bundled by Vite. Content files refer to them by path,
// e.g. "images/issue2/hf/hf-04.jpg"; imageUrl() turns that into the built file's URL.
// A path with no matching file returns null, so the page shows its blank photo pattern instead of a broken image.
const files = {
  ...import.meta.glob("../assets/images/**/*.{jpg,jpeg,png,webp,gif,svg}", { eager: true, query: "?url", import: "default" }),
  ...import.meta.glob("../assets/video/*.{mp4,webm}", { eager: true, query: "?url", import: "default" }),
};

const byPath = {};
for (const [key, url] of Object.entries(files)) byPath[key.replace("../assets/", "")] = url;

export function imageUrl(path) {
  if (!path) return null;
  return byPath[String(path).replace(/^\.?\//, "")] || null;
}

export const mediaUrl = imageUrl;

// Small previews (max 640px) of the same photos, in src/assets/thumbs/<same path>.jpg, used for gallery tiles so a page of
// 30 photos loads ~4x less and tapping one opens instantly. Falls back to the full photo when there is no preview.
const thumbs = {};
for (const [key, url] of Object.entries(import.meta.glob("../assets/thumbs/**/*.jpg", { eager: true, query: "?url", import: "default" })))
  thumbs[key.replace("../assets/thumbs/", "images/").replace(/\.jpg$/, "")] = url;

export function thumbUrl(path) {
  if (!path) return null;
  const p = String(path).replace(/^\.?\//, "");
  return thumbs[p.replace(/\.[a-z0-9]+$/i, "")] || imageUrl(p);
}

// Start downloading a full-size photo before it's needed (e.g. on hover/touch of a tile).
const warmed = new Set();
export function preloadImage(path) {
  const url = imageUrl(path);
  if (!url || warmed.has(url)) return;
  warmed.add(url);
  const im = new Image(); im.decoding = "async"; im.src = url;
}
