---
title: "Release-Kanäle von ConnectOnion"
description: "Stabile Versionen, Versionen in Stabilisierung und Vorabversionen von ConnectOnion mit den genauen Installationsbefehlen."
heading: "Release-Kanäle"
lead: "Installiere die stabile Version oder sieh dir frühere Versionen an."
source: "00a29a795092"
anchors: ["connectonion-198","connectonion-199a2","earlier-releases"]
---

Empfohlen · Stabil

## ConnectOnion 1.9.8

Der Standard für den Alltag. Vorabversionen ersetzen diese Version bei normalen Upgrades nie.

`python -m pip install --upgrade connectonion`

[Zur stabilen Version](/releases/1.9.8)

Auf eigenen Wunsch · Neueste Vorabversion

## ConnectOnion 1.9.9a2

Mit einer genauen Versionsangabe bekommst du Zugriff auf Arbeit, die noch getestet wird. Du brauchst Python 3.11 oder neuer.

`python -m pip install --upgrade 'connectonion==1.9.9a2'`

[Hinweise zur Vorabversion lesen](/releases/1.9.9a2) [Alle Releases](/releases/archive)

## Frühere Releases

Im vollständigen Archiv findest du frühere Vorabversionen, Release-Nachweise und die Regeln zur Versionierung.

- [Vollständiger Release-Verlauf](https://github.com/openonion/connectonion/releases)
- [1.9.0a10 · REM-Reader](/releases/1.9.0a10)
- [1.9.7 · Vorherige stabile Version](/releases/1.9.7)
- [1.9.0a9 · Erster REM-Reader](/releases/1.9.0a9)

**So funktionieren die Release-Kanäle**

Mit einer genauen Versionsangabe entscheidest du dich für eine Vorabversion, ohne dass sich an normalen stabilen Installationen etwas ändert. Hochgestuft wird eine Version nach Tests mit dem veröffentlichten Paket und einem echten Browser.

- **Alpha**: X.Y.ZaN Unvollständig, Entwicklungsstand für alle, die ihn ausdrücklich wollen.
- **Beta**: X.Y.ZbN Alle Funktionen sind da, die Tests laufen weiter.
- **Release Candidate**: X.Y.ZrcN Es fehlen nur noch Korrekturen, die das Release blockieren.
- **Stabil / LTS**: X.Y.Z Empfohlen für normale Installationen.

[Release-Regeln lesen](/releases/archive)
