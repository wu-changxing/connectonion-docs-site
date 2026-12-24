---
title: "OIP-WebSocket-Protokoll für KI-Agenten | ConnectOnion"
description: "Eine authentifizierte Browserverbindung für Onboarding, Sitzungen, Prompts, Freigaben, Modi, Pläne und die Aktivität von Anbietern."
heading: "OIP-WebSocket-Protokoll"
lead: "Eine authentifizierte Browserverbindung für Onboarding, Sitzungen, Prompts, Freigaben, Modi, Pläne und die Aktivität von Anbietern."
source: "7c9a1b4bedbe"
anchors: ["connect","rolling-compatibility","core-frames"]
---

## Verbinden

Der Client signiert `CONNECT`. Nach den Trust-Prüfungen gibt der Host den genauen Protokolldeskriptor und die maßgeblichen Berechtigungsprofile zurück.

```
{
  "type": "CONNECTED",
  "session_id": "550e8400-...",
  "status": "new",
  "protocol": {
    "name": "oip",
    "version": "0.1",
    "min_version": "0.1",
    "max_version": "0.1",
    "websocket_path": "/ws"
  },
  "session_modes": {
    "currentModeId": ":read-only",
    "availableModes": [
      {"id": ":read-only", "name": "Read only"},
      {"id": ":workspace", "name": "Auto"}
    ]
  }
}
```

## Kompatibilität während der Umstellung

Der Host veröffentlicht denselben begrenzten Deskriptor über das öffentliche `/info` mit `Cache-Control: no-store`, und React sendet seinen Deskriptor in `CONNECT`. Eine stabile Gegenstelle ohne Deskriptor gilt während der Vorabversionen der Reihe 1.7 als altes OIP 0.1.

Unbekannte zusätzliche Events, die nicht maßgeblich sind, werden ignoriert. Wird eine inkompatible Version angekündigt, entsteht daraus genau ein typisierter Fehler, der keinen neuen Versuch erlaubt, und der Socket schließt sich. Die Oberfläche bietet dann Neuladen oder Aktualisieren an, statt in eine Schleife aus Verbindungsversuchen zu geraten.

## Zentrale Frames

| CONNECT | Anmelden und eine Sitzung starten oder fortsetzen |
| --- | --- |
| INPUT | Den nächsten Prompt des Nutzers senden |
| APPROVAL_RESPONSE | Auf die aktuelle Tool-Freigabe antworten |
| mode_change | Ein Berechtigungsprofil des Hosts anfordern |
| INTERRUPT | Die aktive Runde kooperativ anhalten |
| OUTPUT | Eine Runde abschließen und die Sitzung offen halten |
| plan | Den gesamten Plan ersetzen, der nur zur Beobachtung dient |
| provider_invocation | Native Aktivität von Codex oder Claude Code gruppieren |
