# Band 3 Engine – v0.1

Wiederverwendbare Web-Engine für die interaktiven Vertiefungen zu
**Band 3 – Administration des Lebens**, gebaut nach dem Pflichtenheft
„Interaktive Vertiefungen für Band 3“ (Version 1.0).

**Status dieser Lieferung: ungeprüft – nicht freigegeben.**
Diese Version hat weder die interne Prüfung, die technische Zweitprüfung
durch eine zweite KI noch den Praxistest auf iPhone und Desktop im Sinne von
Pflichtenheft Kapitel 12 durchlaufen. Details zum bisherigen Testumfang
stehen in [`docs/TESTPLAN.md`](docs/TESTPLAN.md).

## Was das hier ist

- Eine generische **Engine** (`engine/`), die keinerlei Kapitelinhalte kennt.
- **Kapitelinhalte** (`content/*.json`) und **Themes** (`themes/*.json`)
  liegen vollständig ausserhalb des Programmcodes.
- Ein schlanker **Server** (`server/`), der die Engine ausliefert und die
  optionale, ausschliesslich serverseitige KI-Anbindung bereitstellt.
- Ein Beispielkapitel „Der Arbeitsvertrag“ mit allen drei Modulen der ersten
  Version (Entscheidung mit Folgen, Fehler finden, Freitext).

Die beigelegte Datei `Arbeitsvertrags_Entscheidungstraining_v0.2.zip`
(sofern mitgeliefert) diente nur als inhaltliche und funktionale Referenz.
Die Architektur hier ist eigenständig nach dem Pflichtenheft aufgebaut.

## Schnellstart

```bash
cd server
npm install
npm start
```

Dann `http://localhost:3000` öffnen. Ohne KI-Anbindung funktioniert die
Vertiefung vollständig; nur das optionale Freitext- und Fragefeld bleibt
ohne KI-Antwort. Details: [`docs/INSTALL.md`](docs/INSTALL.md).

## Dokumentation

| Datei | Inhalt |
|---|---|
| [`docs/README.md`](docs/README.md) | Architektur, Datenformate, wie neue Kapitel ergänzt werden |
| [`docs/INSTALL.md`](docs/INSTALL.md) | Installation für Windows, macOS, Linux |
| [`docs/TESTPLAN.md`](docs/TESTPLAN.md) | Testanleitung iPhone/Desktop, Abgleich mit den Abnahmekriterien |
| [`docs/CHANGELOG.md`](docs/CHANGELOG.md) | Änderungsprotokoll |

## Dateistruktur

```
Band3_Engine_v0.1/
  engine/     – generische Engine (HTML/CSS/JS), kennt keine Kapitelinhalte
  content/    – Kapitelinhalte als JSON (z. B. content/arbeitsvertrag.json)
  themes/     – Gestaltung als JSON (z. B. themes/arbeitsvertrag.json)
  server/     – Node/Express-Server: Auslieferung + optionale KI-Anbindung
  docs/       – Dokumentation (dieses Verzeichnis)
```
