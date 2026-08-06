# Technische Dokumentation – Band 3 Engine v0.1

## 1. Architekturprinzip

Pflichtenheft Kapitel 9 verlangt die Trennung von Engine, Kapitelinhalt,
Theme und KI-Anbindung. Das ist so umgesetzt:

- **Engine** (`engine/`) enthält nur Ablaufsteuerung, Module und generisches
  Aussehen. Kein Text, keine Zahl, kein Themenbezug ist hier fest verdrahtet.
- **Kapitelinhalt** (`content/*.json`) beschreibt eine konkrete Vertiefung:
  Ausgangssituation, Schritte, Abschluss. Die Engine lädt diese Datei zur
  Laufzeit per `fetch`.
- **Theme** (`themes/*.json`) beschreibt nur Farben, Schriften, Icons und
  Hintergrund. Bedienung, Aufbau, Abstände und Funktionslogik ändern sich
  dadurch nicht (Pflichtenheft Kapitel 8).
- **KI-Anbindung** (`server/ai-provider.mjs`) ist die einzige Stelle, die
  einen konkreten KI-Anbieter kennt. Sie läuft ausschliesslich serverseitig;
  der Browser bekommt nie einen API-Schlüssel zu Gesicht.

## 2. Ein neues Kapitel ergänzen – ohne Code zu ändern

1. Neue Datei unter `content/<kapitel>.json` anlegen (Schema siehe unten).
2. Optional eine passende `themes/<kapitel>.json` anlegen.
3. Die Vertiefung unter `.../engine/?content=../content/<kapitel>.json&theme=../themes/<kapitel>.json`
   aufrufen.

Ohne Query-Parameter lädt die Engine `../content/arbeitsvertrag.json` und
`../themes/arbeitsvertrag.json` (das Beispielkapitel). Es ist keine Änderung
an `engine/` nötig, um ein weiteres Kapitel bereitzustellen.

## 3. Inhaltsformat (`content/*.json`)

```jsonc
{
  "id": "arbeitsvertrag",
  "title": "Der Arbeitsvertrag",
  "band": "Band 3 – Administration des Lebens",
  "intro": "Kurzer Einführungstext für die Startseite.",
  "estimatedMinutes": [5, 10],
  "situation": "Kurze neutrale Alltagssituation ohne feste Namen oder WG-Figuren.",
  "steps": [ /* siehe Modultypen unten */ ],
  "closing": {
    "keyInsights": ["Erkenntnis 1", "Erkenntnis 2"],
    "document": { "name": "…", "note": "Für den Lebensordner." } // optional
  },
  "ownQuestion": {
    "enabled": true,
    "aiContext": "Rolle/Leitplanken für freie Fragen zu diesem Kapitel."
  }
}
```

### Modul „decision“ (Pflichtenheft 5.1 – Entscheidung mit sichtbaren Folgen)

```jsonc
{
  "id": "…", "type": "decision",
  "title": "…", "scenario": "…", "question": "…",
  "multipleReasonable": true, // optional: zeigt einen Hinweis an
  "options": [
    { "id": "a", "text": "…", "consequence": "…" }
  ]
}
```
Nach der Wahl werden die Folgen **aller** Wege gezeigt, nicht nur des
gewählten – so verlangt es Pflichtenheft 5.1.

### Modul „find-error“ (Pflichtenheft 5.2 – Fehler finden)

```jsonc
{
  "id": "…", "type": "find-error",
  "title": "…", "documentLabel": "…", "documentText": "…", "instruction": "…",
  "spots": [
    { "id": "a", "label": "…", "isIssue": false, "explanation": "…" },
    { "id": "b", "label": "…", "isIssue": true, "explanation": "…" }
  ]
}
```
Genau ein Eintrag in `spots` sollte `isIssue: true` haben.

### Modul „freetext“ (Pflichtenheft 5.3 – Freitext)

```jsonc
{
  "id": "…", "type": "freetext",
  "title": "…", "scenario": "…", "prompt": "…",
  "offlinePoints": ["Punkt 1", "Punkt 2"], // wird ohne KI angezeigt
  "aiContext": "Rolle/Leitplanken für das optionale KI-Feedback."
}
```
`offlinePoints` ist Pflicht: Damit funktioniert dieser Schritt vollständig
ohne KI (Pflichtenheft Kap. 4 und 9). `aiContext` aktiviert zusätzlich den
optionalen „KI-Feedback anfragen“-Button.

### Modul „Reihenfolge und Fristen“ (5.4)

In v0.1 nicht implementiert (per Pflichtenheft optional, „nicht zwingend
zur ersten Engine-Version“). Ein weiterer Schritt-Typ lässt sich analog zu
den bestehenden drei unter `engine/scripts/modules/` ergänzen und in
`engine/scripts/engine.js` in `MODULE_RENDERERS` eintragen – ohne die
anderen Module oder das Inhaltsformat zu berühren.

## 4. Themeformat (`themes/*.json`)

```jsonc
{
  "id": "…", "title": "Browser-Titel",
  "colors": { "ink": "#…", "paper": "#…", "card": "#…", "accent": "#…",
              "accentDark": "#…", "muted": "#…", "line": "#…",
              "ok": "#…", "warn": "#…", "danger": "#…", "focus": "#…" },
  "font": { "body": "…", "heading": "…" },
  "icons": { "start": "📄", "decision": "🧭", "findError": "🔍",
             "freetext": "✍️", "ownQuestion": "💬", "document": "🗂️" },
  "background": { "type": "color", "value": "#…" }
}
```
`background.type` kann `"color"`, `"gradient"` (CSS-Gradient-String als
`value`) oder `"image"` (URL als `value`) sein.

## 5. Server und KI-Anbindung

- `GET /engine/…`, `/content/…`, `/themes/…` liefern die statischen Dateien.
- `POST /api/feedback` – Freitext-Feedback (Modul 5.3). Erwartet
  `{ stepId, contentId, aiContext, task, answer }`.
- `POST /api/frage` – eigene Frage (Modul 5.5). Erwartet
  `{ contentId, chapterTitle, aiContext, question }`.
- Beide Endpunkte antworten mit `503`, wenn keine KI-Anbindung konfiguriert
  ist – die Engine zeigt das als unaufdringlichen Hinweis, blockiert aber
  nichts (Pflichtenheft Kap. 4, 5.3, 6, Anhang A).
- `server/ai-provider.mjs` kapselt den Anbieter (Standard: OpenAI-kompatibles
  Responses-API über `OPENAI_API_KEY` / `OPENAI_MODEL`). Ein anderer Anbieter
  lässt sich hier ergänzen, ohne `server.mjs` oder die Engine zu ändern.
- `server/rate-limit.mjs` begrenzt KI-Anfragen pro IP-Adresse (Standard: 20
  pro 15 Minuten, konfigurierbar über `AI_RATE_LIMIT_MAX` /
  `AI_RATE_LIMIT_WINDOW_MS`).
- Freitext und Fragen werden **nicht** dauerhaft gespeichert: Der Server
  loggt bei Fehlern nur die Fehlerart, nie den Inhalt einer Eingabe, und
  legt nirgends eine Datei oder Datenbank mit Nutzereingaben an.

## 6. Barrierefreiheit und Bedienung

- Alle interaktiven Elemente sind `<button>`-Elemente mit sichtbarem
  Fokusring (`:focus-visible`) und per Tastatur erreichbar.
- Auswahlzustände werden über `aria-pressed` kommuniziert.
- Wichtige Statusänderungen (Auswahl, Rückmeldung, Abschluss) werden über
  eine `aria-live`-Region zusätzlich für Screenreader angesagt.
- Layout ist mobile-first mit `clamp()`-Typografie und einer maximalen
  Inhaltsbreite; es funktioniert von iPhone-Breite bis Desktop.

## 7. Keine Punkte, keine Bewertung

Es gibt bewusst keinen Score, keine Zeitmessung und keine Rangliste im
Code. Der Fortschrittsbalken zählt ausschliesslich „Schritt X von Y“.
