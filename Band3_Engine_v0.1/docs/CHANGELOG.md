# Changelog

## v0.1 – 2026-08-06

Erste Lieferung gemäss Pflichtenheft „Interaktive Vertiefungen für Band 3“
(Version 1.0), Anhang A. Status: ungeprüft – nicht freigegeben.

### Hinzugefügt

- Engine mit dem in Anhang A geforderten Bildschirmablauf (Start,
  Ausgangssituation, Aufgabe, sofortige Reaktion, Rückmeldung, Fortschritt,
  Abschlussübersicht, optionale eigene Frage).
- Drei Module der ersten Version:
  - Entscheidung mit sichtbaren Folgen (5.1)
  - Fehler finden (5.2)
  - Freitext mit optionalem, ausschliesslich serverseitigem KI-Feedback (5.3)
- Trennung von Engine, Kapitelinhalt (`content/*.json`), Theme
  (`themes/*.json`) und KI-Anbindung (`server/ai-provider.mjs`).
- Beispielkapitel „Der Arbeitsvertrag“ mit Beispiel-Theme.
- Node/Express-Server mit einfacher IP-basierter Ratenbegrenzung für
  KI-Anfragen, ohne dauerhafte Speicherung von Freitext oder persönlichen
  Daten.
- Barrierefreiheit: Tastaturbedienung, sichtbarer Fokus, `aria-live`-Ansagen,
  `aria-pressed`-Zustände.
- Mobile-first-Gestaltung, getestet per Playwright-Emulation (iPhone 13 und
  Desktop-Viewport).
- Dokumentation: technische Doku, Installationsanleitung, Testanleitung.

### Bewusst nicht enthalten

- Modul „Reihenfolge und Fristen“ (5.4) – laut Pflichtenheft optional und
  nicht zwingend für die erste Version. Die Modulstruktur lässt eine
  spätere Ergänzung ohne Änderung an den bestehenden Modulen zu.
- Punkte, Ranglisten, Zeitmessung, Benotung (laut Pflichtenheft Kap. 4
  ausdrücklich ausgeschlossen).

### Bekannt offen

- Praxistest auf echten iPhone- und Desktop-Geräten (bisher nur
  Browser-Emulation).
- Technische Zweitprüfung durch eine zweite KI.
- Ausdrückliche Freigabe der Version.

Details siehe `TESTPLAN.md`.
