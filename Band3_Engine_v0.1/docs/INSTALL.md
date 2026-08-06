# Installationsanleitung

Benötigt wird [Node.js](https://nodejs.org) (Version 18 oder neuer). Die
Vertiefung selbst braucht danach kein Internet mehr – nur das optionale
KI-Feld tut das.

## Windows

1. Node.js von https://nodejs.org installieren (LTS-Version).
2. PowerShell öffnen und in den Ordner `server` wechseln:
   ```powershell
   cd Band3_Engine_v0.1\server
   npm install
   ```
3. Optional, nur für das KI-Feld, Umgebungsvariablen setzen:
   ```powershell
   $env:OPENAI_API_KEY="DEIN_SCHLUESSEL"
   $env:OPENAI_MODEL="DEIN_MODELL"
   ```
4. Server starten:
   ```powershell
   npm start
   ```
5. Im Browser `http://localhost:3000` öffnen.

## macOS

1. Node.js installieren, z. B. über https://nodejs.org oder `brew install node`.
2. Terminal öffnen:
   ```bash
   cd Band3_Engine_v0.1/server
   npm install
   ```
3. Optional, nur für das KI-Feld:
   ```bash
   export OPENAI_API_KEY="DEIN_SCHLUESSEL"
   export OPENAI_MODEL="DEIN_MODELL"
   ```
4. Server starten:
   ```bash
   npm start
   ```
5. Im Browser `http://localhost:3000` öffnen.

## Linux

1. Node.js über den Paketmanager der Distribution installieren (z. B.
   `sudo apt install nodejs npm` oder eine aktuellere Version via
   [nodesource](https://github.com/nodesource/distributions)).
2. Terminal öffnen:
   ```bash
   cd Band3_Engine_v0.1/server
   npm install
   ```
3. Optional, nur für das KI-Feld:
   ```bash
   export OPENAI_API_KEY="DEIN_SCHLUESSEL"
   export OPENAI_MODEL="DEIN_MODELL"
   ```
4. Server starten:
   ```bash
   npm start
   ```
5. Im Browser `http://localhost:3000` öffnen.

## Mobile Nutzung (iPhone/Android) testen

Der Server läuft auf einem Computer im selben Netzwerk. Auf dem Smartphone
im selben WLAN im Browser `http://<IP-Adresse-des-Computers>:3000` öffnen
(die IP-Adresse z. B. über `ipconfig` (Windows) oder `ifconfig`/`ip a`
(macOS/Linux) ermitteln).

## Ohne KI

Werden `OPENAI_API_KEY` und `OPENAI_MODEL` nicht gesetzt, startet der
Server trotzdem und weist in der Konsole darauf hin. Die Vertiefung
funktioniert dann vollständig – nur der Button „KI-Feedback anfragen“ und
das Feld „Eigene Frage“ zeigen einen Hinweis statt einer KI-Antwort.

## Ein anderes Kapitel oder Theme laden

```
http://localhost:3000/engine/?content=../content/<kapitel>.json&theme=../themes/<kapitel>.json
```
