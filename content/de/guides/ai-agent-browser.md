---
title: "KI-Agent mit angemeldetem Browser nutzen | ConnectOnion"
description: "co browser hält zwischen den Befehlen ein echtes Chrome offen. Du meldest dich einmal von Hand an, auch mit 2FA. Danach läuft jeder Befehl und jede Aufgabe an co browser in dieser Sitzung. Ohne Playwright-Skript."
heading: "So gibst du einem KI-Agenten einen echten, angemeldeten Browser"
lead: "co browser hält zwischen den Befehlen ein echtes Chrome offen. Du meldest dich einmal von Hand an, auch mit 2FA. Danach läuft jeder Befehl und jede Aufgabe an co browser in dieser Sitzung. Ohne Playwright-Skript."
source: "e38d02f78eac"
anchors: ["open-a-page","log-in-by-hand","read-and-act","hand-over-a-whole-task","share-it-between-agents","faq","which-browser-does-it-use","does-the-login-survive-between-commands","can-claude-code-or-codex-drive-it","can-i-export-the-login","related"]
---

Nimm `co browser`. Der Befehl hält zwischen den Aufrufen einen echten Browser offen, standardmäßig das Chrome auf deinem System mit einem dauerhaften Profil. Du meldest dich einmal von Hand auf einer Website an, auch mit 2FA, und jeder spätere Befehl läuft in dieser angemeldeten Sitzung: `co browser go_to`, `co browser get_text`, `co browser take_screenshot` oder `co browser "…"`, um einem KI-Agenten eine ganze Aufgabe zu übergeben. Ein Playwright-Skript schreibst du nicht.

Du brauchst Python 3.11 oder neuer. `python3 --version` zeigt dir deine Version.

## 1. Eine Seite öffnen

Der erste Befehl startet den Browser. Er ist standardmäßig sichtbar. Für Skripte hängst du `--headless` an.

```bash
pip install connectonion
co browser go_to https://example.com
```

## 2. Von Hand anmelden

Gib Passwort und 2FA-Code selbst im Fenster ein. Das Profil bleibt erhalten, deshalb gilt die Anmeldung auch für spätere Befehle.

## 3. Lesen und handeln

`co browser help` listet mehr als vierzig Funktionen auf: klicken, tippen, Inhalte auslesen, Screenshots, Uploads, Netzwerk und Cookies.

```bash
co browser get_text
co browser click "the Export button"
co browser take_screenshot page.png
```

## 4. Eine ganze Aufgabe übergeben

Eine Anweisung in Anführungszeichen setzt den Browser-Agenten von ConnectOnion auf denselben laufenden Browser an. Das wird über dein OpenOnion-Konto abgerechnet.

```bash
co browser "export every overdue row to arrears.csv"
```

## 5. Den Browser mit mehreren Agenten teilen

Jeder Agent öffnet einen eigenen Tab und gibt bei jedem Befehl `-t` mit. So können mehrere Agenten einen Browser nutzen, ohne sich in die Quere zu kommen.

```bash
co browser tab open research --who claude --for "pricing research"
co browser -t research go_to https://example.com
co browser tab ls
```

## Häufige Fragen

### Welchen Browser nutzt co browser?

Standardmäßig das Chrome auf deinem System, über Patchright und ohne Kosten. Mit `--engine wtf` kannst du eine kostenpflichtige Engine wählen.

### Bleibt die Anmeldung zwischen den Befehlen erhalten?

Ja. Ein Daemon verwaltet den Browser, und das Profil ist dauerhaft. Cookies und Anmeldungen gelten also auch für spätere Befehle.

### Können Claude Code oder Codex ihn steuern?

Ja. `co skills link` verlinkt den Skill co-browser in beide, und sie führen `co browser` in ihrer Shell aus.

### Kann ich die Anmeldung exportieren?

Ja. `co browser save_state <path>` schreibt eine portable storage_state-JSON-Datei von Playwright, und `co browser cookies save` speichert die Cookies der aktuellen Website.

## Verwandte Seiten

- [Referenz zu co browser](/cli/browser-command)
- [co proxy (dein Netzwerk nutzen)](/cli/proxy)

Aktualisiert am 26.09.2026. Befehle mit ConnectOnion 1.8.8 geprüft.
