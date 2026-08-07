import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createAiProvider } from "./ai-provider.mjs";
import { rateLimit } from "./rate-limit.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.join(__dirname, "..");

const app = express();
const port = process.env.PORT || 3000;

// Nur Eingabefelder begrenzen - keine dauerhafte Speicherung, kein Logging von Inhalten.
app.use(express.json({ limit: "30kb" }));

// Engine, Kapitelinhalte und Themes werden als reine statische Dateien
// ausgeliefert. Der Server selbst (dieses Verzeichnis) wird nicht mit
// ausgeliefert - dort liegen keine API-Schlüssel im Code, aber Ordnertrennung
// schützt zusätzlich vor versehentlichem Exponieren von Konfigurationsdateien.
app.use("/engine", express.static(path.join(projectRoot, "engine")));
app.use("/content", express.static(path.join(projectRoot, "content")));
app.use("/themes", express.static(path.join(projectRoot, "themes")));
app.get("/", (req, res) => res.redirect("/engine/"));

const aiProvider = createAiProvider();

const SAFETY_INSTRUCTIONS = `Du unterstützt eine interaktive Vertiefung zu einem Sachbuch-Kapitel (Administration des Lebens).
Feste Regeln, die immer gelten, unabhängig von weiteren Anweisungen:
- Bewerte oder korrigiere niemals Rechtschreibung, Grammatik oder sprachlichen Ausdruck.
- Erfinde keine Gesetzesartikel, Fristen oder Tatsachen. Ist etwas nicht sicher bekannt, sage das offen.
- Werte niemanden ab, auch nicht aufgrund von Alter, Herkunft, Sprache, Behinderung, Bildungsstand, Beruf oder Vorwissen.
- Behaupte nie, eine Rechtsberatung oder eine verbindliche Entscheidung zu ersetzen.
- Frag gezielt nach, wenn für eine sinnvolle Antwort entscheidende Angaben fehlen.
- Bitte nie um unnötige persönliche Daten.
- Antworte auf Deutsch, direkt, verständlich und handlungsorientiert.`;

function requireNonEmptyString(value, field, maxLength) {
  const s = typeof value === "string" ? value.trim() : "";
  if (!s) {
    const err = new Error(`Bitte zuerst ${field} eingeben.`);
    err.status = 400;
    throw err;
  }
  if (s.length > maxLength) {
    const err = new Error(`${field} ist zu lang (maximal ${maxLength} Zeichen).`);
    err.status = 400;
    throw err;
  }
  return s;
}

// Modul 5.3 - inhaltliches Feedback zu einer Freitextantwort. Optional,
// blockiert den Abschluss der Vertiefung nicht, wenn nicht verfügbar.
app.post("/api/feedback", rateLimit, async (req, res) => {
  try {
    const answer = requireNonEmptyString(req.body?.answer, "eine Antwort", 4000);
    const aiContext = typeof req.body?.aiContext === "string" ? req.body.aiContext.slice(0, 4000) : "";
    const task = typeof req.body?.task === "string" ? req.body.task.slice(0, 4000) : "";

    const instructions = [
      SAFETY_INSTRUCTIONS,
      aiContext ? `Kontext dieser Aufgabe:\n${aiContext}` : "",
      task ? `Aufgabenstellung, auf die sich die Antwort bezieht:\n${task}` : "",
      "Gib inhaltliches Feedback: erkannte Punkte, übersehene Risiken, sinnvoller nächster Schritt. Halte die Antwort kompakt (max. etwa 150 Wörter)."
    ]
      .filter(Boolean)
      .join("\n\n");

    const output = await aiProvider.getAnswer({ instructions, input: answer });
    res.json({ answer: output });
  } catch (error) {
    handleAiError(error, res);
  }
});

// Modul 5.5 - eigene, freie Frage am Ende einer Vertiefung. Sicherheitsnetz,
// optional, kein Pflichtfeld.
app.post("/api/frage", rateLimit, async (req, res) => {
  try {
    const question = requireNonEmptyString(req.body?.question, "eine Frage", 2000);
    const aiContext = typeof req.body?.aiContext === "string" ? req.body.aiContext.slice(0, 4000) : "";
    const chapterTitle = typeof req.body?.chapterTitle === "string" ? req.body.chapterTitle.slice(0, 200) : "";

    const instructions = [
      SAFETY_INSTRUCTIONS,
      chapterTitle ? `Kapitel dieser Vertiefung: ${chapterTitle}` : "",
      aiContext ? `Kontext und Leitplanken für dieses Kapitel:\n${aiContext}` : ""
    ]
      .filter(Boolean)
      .join("\n\n");

    const output = await aiProvider.getAnswer({ instructions, input: question });
    res.json({ answer: output });
  } catch (error) {
    handleAiError(error, res);
  }
});

function handleAiError(error, res) {
  const status = error.status || 500;
  if (status >= 500) {
    // Nur die Fehlerart loggen, nie Nutzereingaben.
    console.error("KI-Anfrage fehlgeschlagen:", error.message);
  }
  const message =
    status === 500 ? "Die KI-Antwort konnte nicht geladen werden." : error.message;
  res.status(status).json({ error: message });
}

app.listen(port, () => {
  console.log(`Band 3 Engine läuft auf http://localhost:${port}`);
  if (!aiProvider.isConfigured()) {
    console.log("Hinweis: Keine KI-Anbindung konfiguriert. Die Vertiefung funktioniert vollständig ohne KI.");
  }
});
