// Wendet ein Theme (Farben, Schriften, Icons, Hintergrund) auf die Engine an.
// Bedienung, Aufbau und Funktionslogik der Engine bleiben davon unberührt (Pflichtenheft Kap. 8).

const CSS_VAR_BY_COLOR_KEY = {
  ink: "--ink",
  paper: "--paper",
  card: "--card",
  accent: "--accent",
  accentDark: "--accent-dark",
  muted: "--muted",
  line: "--line",
  ok: "--ok",
  warn: "--warn",
  danger: "--danger",
  focus: "--focus"
};

export async function loadTheme(themeUrl) {
  if (!themeUrl) return null;
  const res = await fetch(themeUrl, { cache: "no-store" });
  if (!res.ok) throw new Error(`Theme konnte nicht geladen werden (${res.status}): ${themeUrl}`);
  return res.json();
}

export function applyTheme(theme) {
  if (!theme) return;
  const root = document.documentElement.style;

  const colors = theme.colors || {};
  for (const [key, cssVar] of Object.entries(CSS_VAR_BY_COLOR_KEY)) {
    if (colors[key]) root.setProperty(cssVar, colors[key]);
  }

  if (theme.font?.body) root.setProperty("--font-body", theme.font.body);
  if (theme.font?.heading) root.setProperty("--font-heading", theme.font.heading);

  const bg = theme.background;
  if (bg?.type === "color" && bg.value) {
    root.setProperty("--bg", bg.value);
  } else if (bg?.type === "gradient" && bg.value) {
    root.setProperty("--bg", bg.value);
  } else if (bg?.type === "image" && bg.value) {
    document.body.style.backgroundImage = `url("${bg.value}")`;
    document.body.style.backgroundSize = "cover";
    document.body.style.backgroundAttachment = "fixed";
  }

  if (theme.title) document.title = theme.title;
}

export function getIcon(theme, key, fallback) {
  return theme?.icons?.[key] || fallback || "";
}
