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
