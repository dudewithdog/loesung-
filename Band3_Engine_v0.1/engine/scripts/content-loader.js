// Lädt eine Kapitel-Inhaltsdatei (content/*.json) und prüft grob die erwartete Form.
// Neue Kapitel benötigen keine Änderung am Programmcode: einfach eine neue Datei
// unter content/ ablegen und per ?content=... referenzieren (siehe README).

const REQUIRED_TOP_LEVEL = ["id", "title", "intro", "situation", "steps", "closing"];
const KNOWN_STEP_TYPES = ["decision", "find-error", "freetext"];

export async function loadContent(contentUrl) {
  const res = await fetch(contentUrl, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`Kapitelinhalt konnte nicht geladen werden (${res.status}): ${contentUrl}`);
  }
  const data = await res.json();
  validateContent(data, contentUrl);
  return data;
}

function validateContent(data, source) {
  for (const key of REQUIRED_TOP_LEVEL) {
    if (data[key] === undefined) {
      throw new Error(`Ungültige Inhaltsdatei (${source}): Feld "${key}" fehlt.`);
    }
  }
  if (!Array.isArray(data.steps) || data.steps.length === 0) {
    throw new Error(`Ungültige Inhaltsdatei (${source}): "steps" muss mindestens einen Schritt enthalten.`);
  }
  data.steps.forEach((step, i) => {
    if (!KNOWN_STEP_TYPES.includes(step.type)) {
      throw new Error(
        `Ungültige Inhaltsdatei (${source}): Schritt ${i + 1} hat unbekannten Typ "${step.type}".`
      );
    }
    if (!step.id) {
      throw new Error(`Ungültige Inhaltsdatei (${source}): Schritt ${i + 1} hat keine "id".`);
    }
  });
}
