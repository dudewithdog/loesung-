# Testanleitung und Abgleich mit den Abnahmekriterien

Bezug: Pflichtenheft Kapitel 11 (Qualitäts- und Abnahmekriterien) und
Kapitel 12 (Entwicklungs- und Freigabeprozess).

## Bereits durchgeführt (automatisiert, diese Lieferung)

Mit Playwright wurde der komplette Ablauf des Beispielkapitels
„Arbeitsvertrag“ automatisiert durchgespielt – einmal mit einem
Desktop-Viewport (1280×900) und einmal mit einer iPhone-13-Emulation:

- Start → Ausgangssituation → alle drei Module → Abschluss → eigene Frage.
- Jede Auswahl reagiert sofort sichtbar; „Weiter“ erscheint erst nach einer
  sichtbaren Rückmeldung.
- Das Freitext-Modul zeigt die statische Übersicht ohne KI zuverlässig an.
- Ohne konfigurierte KI-Anbindung antworten `/api/feedback` und `/api/frage`
  mit einer verständlichen Meldung statt eines Absturzes; der Abschluss
  bleibt trotzdem erreichbar.
- Keine unerwarteten Konsolenfehler.

**Das ersetzt nicht** den in Kapitel 11 verlangten praktischen Test auf
einem echten iPhone und einem echten Desktop-Gerät, und auch nicht die
technische Zweitprüfung durch eine zweite KI. Beides steht noch aus – siehe
Checkliste unten.

## Manuelle Testanleitung – Desktop

1. Server gemäss `INSTALL.md` starten, `http://localhost:3000` öffnen.
2. Fenstergrösse mehrfach ändern (schmal/breit) – Layout darf nicht brechen.
3. Kompletten Ablauf einmal nur mit Maus, einmal nur mit Tastatur
   (Tab, Enter/Leertaste, ohne Maus) durchspielen.
4. Bei jedem Schritt prüfen: Auswahl sofort sichtbar markiert, kein Klick
   ohne Reaktion, „Weiter“ erst nach Rückmeldung aktiv.
5. Freitext abschicken, ohne KI-Feedback anzufragen – prüfen, dass die
   Vertiefung trotzdem normal zu Ende geführt werden kann.
6. Falls eine KI-Anbindung konfiguriert ist: „KI-Feedback anfragen“ und
   „Frage stellen“ testen, inklusive einer absichtlich unklaren Eingabe
   (prüfen, ob plausibel nachgefragt statt frei erfunden wird).
7. Screenreader-Stichprobe (z. B. NVDA/VoiceOver): Werden Titel, Fragen und
   Rückmeldungen sinnvoll vorgelesen?

## Manuelle Testanleitung – iPhone

1. Server im gleichen WLAN starten (siehe `INSTALL.md`, Abschnitt „Mobile
   Nutzung“) und auf dem iPhone im Safari-Browser öffnen.
2. Kompletten Ablauf mit dem Finger durchspielen: Sind alle Buttons gross
   genug und ohne Verwechslungsgefahr treffbar?
3. Bildschirm sperren/entsperren bzw. App-Wechsel während eines
   Freitext-Schritts – bleibt die eingegebene Antwort erhalten?
4. Hochformat und Querformat prüfen.
5. Mit VoiceOver aktiviert einmal durch den Ablauf navigieren.
6. Prüfen, ob eine Vertiefung in ca. 5–10 Minuten abschliessbar ist.

## Abgleich mit den Abnahmekriterien (Pflichtenheft Kap. 11)

| Kriterium | Status in dieser Lieferung |
|---|---|
| In etwa 5–10 Minuten durchführbar | Inhaltlich so ausgelegt (3 Schritte); im automatisierten Testlauf plausibel, echte Zeitmessung mit Testpersonen steht aus |
| Funktioniert ohne KI vollständig | Automatisiert bestätigt (siehe oben) |
| Jede Rückmeldung erklärt das Warum | Erfüllt: jede Options-/Spot-Rückmeldung enthält eine Begründung |
| Keine Aufgabe ohne sichtbare Reaktion | Automatisiert bestätigt (Auswahl, Fokus, Rückmeldung) |
| Auf iPhone und Desktop praktisch getestet | **Offen** – siehe manuelle Checklisten oben |
| Durch eine zweite KI geprüft | **Offen** |
| Änderungs- und Prüfprotokoll liegt vor | `CHANGELOG.md` vorhanden, wird bei Prüfung ergänzt |
| Ausdrücklich freigegeben | **Offen** – Status: ungeprüft, nicht freigegeben |

## Freigabe-Checkliste (Pflichtenheft Kap. 12)

- [x] 1. Fachliches Konzept festgelegt (Pflichtenheft 1.0)
- [x] 2. Claude Code hat nach diesem Pflichtenheft entwickelt
- [ ] 3. Interne Prüfung auf Übereinstimmung mit Pflichtenheft und Band 3
- [ ] 4. Technische Zweitprüfung durch eine zweite KI
- [ ] 5. Praxistest auf iPhone und Desktop (echte Geräte)
- [ ] 6. Korrektur festgestellter Fehler
- [ ] 7. Ausdrückliche Freigabe der Version
