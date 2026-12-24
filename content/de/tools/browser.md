---
title: "Browser-Screenshots im Terminal mit co browser | ConnectOnion"
description: "Mit co browser take_screenshot /tmp/full.png --full-page speicherst du einen Screenshot der ganzen Seite. Oder du legst zum Debuggen mobiler Ansichten den Viewport fest."
heading: "Browser-Screenshots"
lead: "Schnelle Browser-Screenshots zum Debuggen von Webanwendungen"
source: "c8a64795b503"
anchors: ["quick-start","command-format","examples","basic-screenshots","save-to-specific-path","custom-viewport-sizes","common-viewport-sizes","complete-examples","use-cases","debug-local-development","document-bugs","test-responsive-design","cicd-integration","url-handling","installation","standard-installation","framework-examples","nextjs","fastapi","django","react-dev-server","common-error-messages","tips","quick-debug","organize-screenshots","test-viewports","discover-functions","limitations","summary"]
---

## Schnellstart

Mach mit zwei Befehlen einen Screenshot, ganz ohne Code:

```bash
co browser go_to localhost:3000
co browser take_screenshot
```

- Sofortige Aufnahme
- Browser bleibt offen
- Eigene Viewports
- PNG-Format

## Aufbau des Befehls

co browser <function> [args...]

<function>Erforderlich. Eine beliebige Funktion aus `co browser help` (z. B. go_to, take_screenshot, click) oder `do` für den KI-Agenten

[args...]Optional. Einfache String-Argumente für diese Funktion

Der erste Befehl startet im Hintergrund einen Daemon, dem ein Browser gehört. Jeder weitere Befehl steuert denselben Browser, bis du `co browser close` ausführst.

## Beispiele

### Einfache Screenshots

```bash
# Screenshot local development
co browser go_to localhost:3000
co browser take_screenshot

# With specific port
co browser go_to localhost:8080
co browser take_screenshot

# External site
co browser go_to example.com
co browser take_screenshot
```

### Unter einem bestimmten Pfad speichern

```bash
# Save to temp directory
co browser take_screenshot /tmp/debug.png

# Save with custom name
co browser take_screenshot homepage.png

# Save to subdirectory
co browser take_screenshot screenshots/test.png
```

### Eigene Viewport-Größen

```bash
# Phone-sized viewport
co browser set_viewport 390 844

# Tablet-sized viewport
co browser set_viewport 768 1024

# Desktop-sized viewport
co browser set_viewport 1920 1080
```

Es gibt keine benannten Gerätevorlagen. Gib Breite und Höhe in Pixeln an.

## Gängige Viewport-Größen

Es gibt keine benannten Vorlagen. Übergib `set_viewport width height` mit den gewünschten Pixelmaßen:

| Befehl | Entspricht ungefähr | Symbol |
| --- | --- | --- |
| set_viewport 390 844 | iPhone 14/15 |  |
| set_viewport 360 800 | Gängiges Android-Gerät |  |
| set_viewport 768 1024 | iPad |  |
| set_viewport 1920 1080 | Full-HD-Desktop |  |

## Vollständige Beispiele

```bash
co browser set_viewport 390 844
co browser go_to localhost:3000/checkout
co browser take_screenshot /tmp/checkout-mobile.png
```

```bash
co browser set_viewport 1920 1080
co browser go_to localhost:3000/xray
co browser take_screenshot bug-report.png
```

```bash
co browser go_to localhost:3000
co browser set_viewport 390 844 && co browser take_screenshot mobile.png
co browser set_viewport 768 1024 && co browser take_screenshot tablet.png
co browser set_viewport 1920 1080 && co browser take_screenshot desktop.png
```

## Anwendungsfälle

### Lokale Entwicklung debuggen

Schnelle Sichtprüfung während der Entwicklung

```bash
# Quick check of homepage
co browser go_to localhost:3000
co browser take_screenshot

# Debug specific route
co browser go_to localhost:3000/api/status
co browser take_screenshot
```

### Fehler dokumentieren

Halte Probleme im Bild fest

```bash
# Capture error state
co browser go_to localhost:3000/error
co browser take_screenshot bug.png

# Mobile-specific issue
co browser set_viewport 390 844
co browser go_to localhost:3000/mobile-bug
co browser take_screenshot mobile-issue.png
```

### Responsives Design testen

Prüf Layouts in verschiedenen Viewport-Größen

```
co browser go_to localhost:3000
co browser set_viewport 390 844 && co browser take_screenshot view-mobile.png
co browser set_viewport 768 1024 && co browser take_screenshot view-tablet.png
co browser set_viewport 1920 1080 && co browser take_screenshot view-desktop.png
```

### In CI/CD einbinden

Automatisierte visuelle Tests

```bash
# In GitHub Actions
co browser go_to $DEPLOY_URL
co browser take_screenshot artifacts/deployed.png
co browser close
```

## Umgang mit URLs

Der Befehl ergänzt URLs sinnvoll:

- localhost→http://localhost
- localhost:3000→http://localhost:3000
- example.com→https://example.com
- http://example.com→http://example.com (unverändert)

## Installation

### Standardinstallation

Die Browser-Automatisierung baut auf Patchright auf (einem Playwright-Fork mit Stealth-Patches):

```bash
pip install patchright
patchright install chrome
```

Wird kein Browser gefunden, installiert sich Chromium automatisch für den aktuellen Nutzer, ohne Administratorrechte (v1.2.1+).

## Beispiele für Frameworks

### Next.js

```bash
co browser go_to localhost:3000
co browser take_screenshot
co browser go_to localhost:3000/_error
co browser take_screenshot error.png
```

### FastAPI

```bash
co browser go_to localhost:8000
co browser take_screenshot
co browser go_to localhost:8000/docs
co browser take_screenshot api-docs.png
```

### Django

```bash
co browser go_to localhost:8000
co browser take_screenshot
co browser go_to localhost:8000/admin
co browser take_screenshot admin.png
```

### React Dev Server

```bash
co browser go_to localhost:3000
co browser take_screenshot
co browser set_viewport 390 844 && co browser take_screenshot mobile.png
```

## Häufige Fehlermeldungen

- **❌ unknown command: frobnicate**: Funktionsname nicht gefunden. Führ co browser help aus, um gültige Funktionen aufzulisten
- **❌ Browser tools not installed**: Ausführen: pip install patchright && patchright install chrome
- **❌ Cannot reach http://localhost:3000**: Läuft dein Server?
- **❌ Cannot save to /root/test.png (permission denied)**: Prüf die Dateirechte

## Tipps

### Schnell debuggen

Einfach `co browser go_to localhost:3000 && co browser take_screenshot` und du siehst sofort das Ergebnis

### Screenshots ordnen

Verwende aussagekräftige absolute Pfade wie `/tmp/bugs/issue-123.png`. Relative Pfade löst der Daemon von seinem eigenen Arbeitsverzeichnis aus auf

### Viewports testen

Führ vor dem Screenshot `set_viewport width height` aus. Benannte Gerätevorlagen gibt es nicht

### Funktionen entdecken

`co browser help` listet alle aufrufbaren Funktionen mit ihren Argumenten auf

## Einschränkungen

- Ein Browserfenster pro Daemon. Schließ es, bevor du eines mit anderer Konfiguration startest
- Relative Pfade gelten ab dem Arbeitsverzeichnis des Daemons, nicht ab dem aktuellen Verzeichnis deiner Shell
- Das Browserfenster ist standardmäßig sichtbar (mit `--headless` läuft es ohne Fenster)
- Screenshots werden als PNG gespeichert

Bei aufwendigen Abläufen übergibst du den Browser mit `co browser "..."` an den KI-Agenten oder baust direkt einen Agenten mit dem Tool `BrowserAutomation`.

## Zusammenfassung

`co browser` gibt dir in der Shell einen dauerhaften Browser, den du per Skript steuern kannst. Ruf Funktionen für feste Schritte direkt auf oder überlass dem KI-Agenten mit `do "..."` das Steuer. Ideal zum Debuggen während der Entwicklung.
