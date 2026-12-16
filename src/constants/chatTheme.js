// Aalap's own chat look: the navy/indigo of the app's panels with the coral
// accent from the top bar. Used by message bubbles, cards and the chat screen.
export const chatTheme = {
  wallpaper: "#f3f1fa",
  wallpaperPattern:
    "radial-gradient(circle at 1px 1px, rgba(59,59,114,0.07) 1px, transparent 0)",
  wallpaperSize: "18px 18px",

  mine: "linear-gradient(135deg, #3b3b72 0%, #5a4a9c 100%)",
  mineSolid: "#4a4387",
  mineText: "#ffffff",
  mineMeta: "rgba(255,255,255,0.72)",
  mineLink: "#ffc9c9",
  mineCard: "rgba(255,255,255,0.13)",

  theirs: "#ffffff",
  theirsText: "#1e1e3f",
  theirsMeta: "rgba(30,30,63,0.5)",
  theirsLink: "#d85f5f",
  theirsCard: "#f3f1fa",

  accent: "#ea7070", // coral, same as the top bar
  accentSoft: "rgba(234,112,112,0.14)",
  indigo: "#3b3b72",
  selection: "rgba(90,74,156,0.14)",
  radius: 18,
  cornerRadius: 5,
};

// Stable colour per person for names in groups
const NAME_COLORS = ["#d85f5f", "#5a4a9c", "#0f9d8a", "#e08a1e", "#2f7fd1", "#b4489a", "#4f8a2f"];
export const nameColor = (id = "") => {
  let h = 0;
  for (const ch of String(id)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return NAME_COLORS[h % NAME_COLORS.length];
};
