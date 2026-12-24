---
title: "co ai: Coding-Agent für die CLI und Einzelbefehle | ConnectOnion"
description: "Starte den Coding-Agenten von ConnectOnion in O Chat oder als Einzelbefehl. So nutzt du co ai in ConnectOnion, mit Python-Beispielen und Hinweisen zur Konfiguration."
heading: "co ai"
lead: "Starte den Coding-Agenten von ConnectOnion in O Chat oder als Einzelbefehl."
source: "8033831c18d6"
anchors: ["web-chat-over-oip","one-shot-mode","native-coding-adapters"]
---

## Web-Chat über OIP

```bash
co ai
```

```text
Starting AI coding agent...
Open https://chat.openonion.ai/0x...
```

Der Host stellt OIP 0.1 über seine authentifizierte `/ws`-Verbindung bereit. Um Onboarding, Wiederverbindung, Freigaben, Berechtigungsprofile, Pläne und Provider-Karten kümmert sich der React-Client.

Eine frische Installation erstellt eine private Einladung für den Besitzer. Die Startlogs geben sie nie aus. Mit `co keys --reveal` zeigst du sie bewusst an.

## Einzelner Prompt

```bash
co ai "Fix the failing tests" --json
```

```text
{"session_id":"...","result":"...","error":null}
```

Mit `--resume` und der zurückgegebenen Sitzungs-ID setzt du dieselbe Projektunterhaltung fort.

## Native Adapter für Coding-Agenten

Codex und Claude Code laufen als native Provider-Adapter im Backend. Anmeldung und Sitzungsverhalten bleiben Sache der installierten CLIs, während ihre Aktivität in einheitlicher Form über die eine OIP-Verbindung zum Browser gestreamt wird.

Bittest du ausdrücklich darum, Codex auszuführen, zu nutzen, zu starten oder zu öffnen, wird `codex()` aufgerufen. Ein Shell- oder Hintergrundbefehl kann diesen Weg nicht stillschweigend ersetzen: Direkte Codex-Starts werden abgelehnt, bevor es zu einer Freigabe oder einem neuen Prozess kommt. Hast du keine Aufgabe angegeben, öffnet der Adapter einen Provider-Thread und einen Work Room, ohne einen Modellaufruf zu erfinden.
