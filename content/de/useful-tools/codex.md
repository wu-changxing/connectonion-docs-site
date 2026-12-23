---
title: "OpenAI Codex CLI in Python-Agenten einbinden | ConnectOnion"
description: "Steuere Codex über dessen natives App-Server-Protokoll, mit Fortsetzen von Sitzungen, Live-Streaming der Schritte und Freigabe pro Aktion."
heading: "codex"
lead: "Steuere die Codex CLI von OpenAI über deren natives App-Server-Protokoll: Sitzungen fortsetzen, Schritte live streamen und jede Aktion einzeln freigeben."
source: "9f29f829d2b1"
anchors: ["installation","quick-start","why-app-server","api","native-route-and-work-room","return-value","resuming-a-session","approval-modes","sandbox-levels","frontend-contract"]
---

## Installation

Braucht die CLI `codex` und eine Codex-Anmeldung:

```bash
npm install -g @openai/codex
codex login   # or your usual Codex auth flow
```

Setz bei Bedarf `$CODEX_CMD`, um Pfad oder Befehl der Binärdatei zu überschreiben.

## Schnellstart

```python
from connectonion import Agent
from connectonion.useful_tools import codex

agent = Agent("architect", tools=[codex])
agent.input("Ask Codex to fix the failing tests in ./myrepo")
```

## Warum der App-Server

ConnectOnion steuert den in Codex eingebauten `app-server` (das native JSON-RPC-2.0-Protokoll von OpenAI) direkt aus Python. Unser eigener Client ist der Adapter. Die einzige Abhängigkeit ist also die Binärdatei `codex` selbst, ein externer Node-Adapter ist nicht nötig.

Damit bekommst du Sitzungen und deren Fortsetzung (`thread/start`, `thread/resume`), Live-Streaming der inneren Schritte von Codex und **Freigabe pro Aktion**: Der Server fragt vor jedem heiklen Schritt, und diese Frage läuft über `agent.io.request_approval`.

## API

```python
codex(
    prompt: str = "",                # Omit to open a thread without submitting a turn
    session_id: str = "",            # Thread id from a previous call, to resume it
    cwd: str = "",                   # Directory Codex works in (default: cwd)
    sandbox: str = "workspace-write",  # "read-only" | "workspace-write" | "danger-full-access"
    model: str = "",                 # Codex model override (e.g. "gpt-5-codex"); empty = default
    timeout: int = 600,              # Seconds before timeout
    approval: str = "manual",        # "manual" (ask via agent.io) or "auto" (approve automatically)
) -> str  # JSON envelope
```

Gibt es kein Frontend, das gefragt werden kann, **lehnt** die Freigabe im Modus `manual` jede Anfrage **ab**, statt sie weiterzureichen.

Bei leerem Prompt startet der Adapter, erstellt den nativen Thread oder setzt ihn fort, gibt dessen Sitzungs-ID mit `opened: true` zurück und ruft weder `account/read` noch `turn/start` auf. Weil Codex ein Rollout erst nach der ersten Runde speichert, bleibt ein neuer, nur geöffneter App-Server in einer begrenzten Registry mit Ablaufzeit am Leben. So nutzt die erste Nachricht im Work Room genau diese Sitzungs-ID.

## Nativer Weg und Work Room

In `co ai` geht jede ausdrückliche Bitte, Codex auszuführen, zu nutzen, zu starten, zu öffnen oder zu fragen, immer an diesen Adapter. Ausführbare Codex-Befehle, die in Shell-Ketten, Befehlsersetzungen, Paket-Runnern oder Hintergrund-Wrappern stecken, werden abgelehnt, bevor eine Freigabe erfolgt und ein Prozess entsteht. Suchen und Texte, die Codex nur erwähnen, werden nicht blockiert.

O Chat zeigt den übergeordneten Aufruf sofort an. Open Work Room zeigt das Gespräch mit dem Anbieter, die zugehörige Aktivität und die Dateien. Freigaben, Stop, Fehler, Abschluss, Wiederverbinden und die Rückkehr zum übergeordneten Gespräch laufen alle über dieselbe authentifizierte OIP-Sitzung. Das Eingabefeld für Codex bleibt während des gesamten Lebenszyklus sichtbar. Kann der aktuelle Zustand keine Eingabe annehmen, ist es mit Angabe des Grundes deaktiviert. Der Work Room wird dadurch nicht zu einer reinen Statusseite.

## Rückgabewert

Ein JSON-String als Umschlag:

```json
{
  "provider": "codex",
  "session_id": "<thread id>",
  "resumed": false,
  "last_message": "...",
  "usage": { /* token/cost info, if reported */ },
  "exit_code": 0
  // "error": "..." — present only when something went wrong
}
```

## Eine Sitzung fortsetzen

```python
import json
from connectonion.useful_tools import codex

result = json.loads(codex("Start refactoring the auth module"))
session_id = result["session_id"]

# Later, continue the same Codex thread
result2 = json.loads(codex("Now add tests for it", session_id=session_id))
print(result2["resumed"])  # True
```

## Freigabemodi

| Modus | Verhalten |
| --- | --- |
| manual | Standard. Fragt den Menschen über `agent.io`, dargestellt als Freigabekarte. Ohne angeschlossenes Frontend werden Anfragen abgelehnt statt weitergereicht. |
| auto | Gibt jede Anfrage automatisch frei, ohne dass ein Mensch beteiligt ist. |

## Sandbox-Stufen

| Wert | Bedeutung |
| --- | --- |
| read-only | Codex kann die Codebasis ansehen, aber nicht darin schreiben |
| workspace-write | Standard. Codex kann Dateien im Arbeitsverzeichnis bearbeiten |
| danger-full-access | Keine Einschränkungen durch die Sandbox, mit Vorsicht verwenden |

## Vereinbarung mit dem Frontend

Die inneren Schritte von Codex werden als **dieselben OIP-Events** gestreamt, die die Verbindungsschicht in `@connectonion/react` auf Chat-Einträge abbildet: ein übergeordnetes `provider_invocation` und die zugehörige Aktivität aus `tool_call` und `tool_result`. Ältere Clients behalten die allgemeine Tool-Karte als Ausweichdarstellung.
