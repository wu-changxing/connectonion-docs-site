---
title: "Python-KI-Agenten hosten per HTTP und WebSocket | ConnectOnion"
description: "Mit host() machst du einen lokalen Agenten über HTTP, WebSocket und P2P-Relay erreichbar, ohne einen eigenen Netzwerkdienst zu bauen."
heading: "host()"
lead: "Mach deinen Agenten über das Netzwerk erreichbar. Ein Funktionsaufruf. HTTP, WebSocket und P2P-Relay."
source: "b74f14747047"
anchors: ["60-second-quick-start","what-you-get","worker-isolation","publish-your-own-http-routes","http-api","post-input-submit-a-task","multi-turn-conversations","sending-images-files","get-sessionssessionid-fetch-results","get-sessions-list-sessions","get-health-health-check","get-info-agent-info","websocket-api","connect-server","input-agent","output-agent","stream-agent","error-agent","trust-access-control","trust-levels","access-lists","natural-language-policy","configuration","all-parameters","development-vs-production","development","production","hostyaml-configuration","basic-setup","configuration-priority","agent-metadata","trust-levels-2","advanced-trust-configuration","access-control-lists","server-settings","file-upload-limits","image-processing","video-analysis","document-processing","complete-example","best-practices","api-reference","deployment","with-uvicorngunicorn","docker","docker-compose","systemd-service","ready-to-host-your-agents"]
---

**Warum host()?** Mach aus lokalen Agenten Netzwerkdienste. HTTP-API, WebSocket, P2P-Relay, alles mit einem Funktionsaufruf.

## Schnellstart in 60 Sekunden

Erstelle einen Agenten und ruf `host(agent)` auf. Das war's:

```python
from connectonion import Agent, host

agent = Agent("translator", tools=[translate])

# Make it network-accessible
host(agent)
```

```text
╭─────────────────────────────────────────────────────────╮
│  Agent 'translator' is now hosted                       │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  Address:  0x3d4017c3e843895a92b70aa74d1b7ebc9c98...   │
│                                                         │
│  HTTP Endpoints:                                        │
│    POST http://localhost:8000/input                     │
│    GET  http://localhost:8000/sessions/{session_id}     │
│    GET  http://localhost:8000/health                    │
│    WS   ws://localhost:8000/ws                          │
│                                                         │
│  Interactive UI:                                        │
│    http://localhost:8000/docs                           │
│                                                         │
│  P2P Relay:                                             │
│    wss://oo.openonion.ai/ws/announce                    │
│                                                         │
╰─────────────────────────────────────────────────────────╯

Waiting for tasks...
```

### Das bekommst du

- **HTTP-API** → POST /input, GET /sessions, GET /health
- **WebSocket** → Streaming in Echtzeit unter /ws
- **Interaktive Oberfläche** → Teste deinen Agenten unter /docs
- **P2P-Relay** → Verbindung von überall über das Relay (bei Abbruch automatischer Neuaufbau mit Backoff)
- **Eingaben während der Ausführung** → Nutzer können Nachrichten senden, während der Agent noch arbeitet. Der Server stellt sie in eine Warteschlange, und der Agent übernimmt sie an der nächsten Grenze zwischen Iterationen
- **Nachholen nach dem Wiederverbinden** → Der Client übergibt bei CONNECT `last_msg_id` und bekommt alle Events zurück, die er während des WS-Abbruchs verpasst hat

### Isolation der Worker

Jede Anfrage bekommt eine **frische, tiefe Kopie** deines Agenten:

- **Kein gemeinsamer Zustand** zwischen gleichzeitigen Anfragen
- **Tools mit Zustand funktionieren richtig** (Browser, Datei-Handles)
- **Vollständige Isolation:** Eine Anfrage kann keine andere beeinflussen

## Eigene HTTP-Routen veröffentlichen

Liefere Feeds und H5-APIs aus, ohne den Umweg über ein LLM. An der Routengruppe siehst du im Code und in der fertigen URL, für wen sie gedacht ist.

```python
from connectonion import Agent, HTTPResponse, HTTPRouter, host

http = HTTPRouter()

@http.public.get("/feeds/{category}.ics")
def feed(category: str):
    return HTTPResponse(
        build_ics(category),
        media_type="text/calendar; charset=utf-8",
    )

@http.contacts.post("/preferences")
def preferences(request):
    return {"saved": request.json(), "for": request.identity}

@http.admin.post("/refresh")
def refresh(request):
    return {"started": True, "by": request.identity}

host(Agent("events"), http=http)
```

| Gruppe | URL | Zielgruppe |
| --- | --- | --- |
| http.public | /public/* | Alle |
| http.contacts | /contacts/* | Kontakte, Whitelist, Admins |
| http.admin | /admin/* | Nur Admins |

- **Sicherheit gehört zu den Metadaten der Route.** Das Präfix erklärt die Regel. Connectonion leitet aus einem String keine Berechtigung ab.
- Geschützte Anfragen binden Methode, Pfad, Query, Body-Digest, Zeitstempel, Request ID und Empfänger. Jede Signatur gilt nur einmal.
- Bau niemals einen privaten Admin-Schlüssel in Browser-JavaScript ein. Kalender-Clients können normalerweise keine Signatur-Header hinzufügen, deshalb sollten Abo-Feeds öffentliche URLs verwenden.

## HTTP-API

### POST /input - Aufgabe übergeben

```bash
curl -X POST http://localhost:8000/input \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Translate hello to Spanish"}'
```

```text
{
  "session_id": "550e8400-e29b-41d4-a716-446655440000",
  "status": "done",
  "result": "Hola",
  "duration_ms": 1250,
  "session": {...}
}
```

### Unterhaltungen über mehrere Runden

Übergib zum Fortsetzen die `session` aus der Antwort:

```python
# First request
response = requests.post("http://localhost:8000/input", json={
    "prompt": "My name is John"
})
session = response.json()["session"]

# Second request - pass session back
response = requests.post("http://localhost:8000/input", json={
    "prompt": "What is my name?",
    "session": session  # Agent remembers!
})
print(response.json()["result"])  # "Your name is John"
```

### Bilder und Dateien senden

HTTP und WebSocket nehmen neben Text-Prompts auch Bilder und Dateien an:

```bash
# Send with files
curl -X POST http://localhost:8000/input \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "Summarize this document",
    "files": [
      {"name": "report.pdf", "data": "data:application/pdf;base64,JVBERi..."}
    ]
  }'

# Send with images
curl -X POST http://localhost:8000/input \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "What do you see?",
    "images": ["data:image/png;base64,iVBORw0KGgo..."]
  }'
```

- **Bilder** gehen als visueller Inhalt direkt an das LLM (multimodal).
- **Dateien** werden aus base64 dekodiert und in `.co/uploads/` gespeichert. Der Agent liest sie mit Tools wie `read_file`.
- **Limits:** Standardmäßig 10MB pro Datei und 10 Dateien pro Anfrage. Einstellbar in `.co/host.yaml` oder über Parameter von `host()`.

### GET /sessions/{session_id} - Ergebnisse abrufen

```bash
curl http://localhost:8000/sessions/550e8400-e29b-41d4-a716-446655440000
```

```text
{
  "session_id": "550e8400-...",
  "status": "done",
  "result": "Hola",
  "duration_ms": 1250
}
```

### GET /sessions - Sitzungen auflisten

```bash
curl http://localhost:8000/sessions
```

```text
{
  "sessions": [
    {"session_id": "abc-123", "status": "done", "created": 1702234567},
    {"session_id": "def-456", "status": "running", "created": 1702234570}
  ]
}
```

### GET /health - Zustand prüfen

```bash
curl http://localhost:8000/health
```

```text
{
  "status": "healthy",
  "agent": "translator",
  "uptime": 3600
}
```

### GET /info - Infos zum Agenten

```bash
curl http://localhost:8000/info
```

```text
{
  "name": "translator",
  "address": "0x3d4017c3...",
  "tools": ["translate", "detect_language"],
  "trust": "careful",
  "version": "0.5.10",
  "balance_usd": 4.87,
  "accepted_inputs": {
    "text": true,
    "images": true,
    "files": {
      "max_file_size_mb": 10,
      "max_files_per_request": 10
    }
  }
}
```

Das Feld `accepted_inputs` sagt Clients, welche Eingabetypen der Agent unterstützt und welche Limits für Dateigrößen gelten. `balance_usd` ist nur bei Agenten enthalten, die mit verwalteten `co/*`-Schlüsseln laufen. Agenten mit eigenen API-Schlüsseln eines Anbieters lassen das Feld weg. Es wird auch im ANNOUNCE-Profil veröffentlicht, das zum Auffinden an das Relay geht.

## WebSocket-API

Kommunikation in Echtzeit mit Streaming:

```javascript
const ws = new WebSocket("ws://localhost:8000/ws");

// Step 1: CONNECT — authenticate + find/create session
ws.send(JSON.stringify({
  type: "CONNECT",
  payload: { to: "0xAgent...", timestamp: Date.now() / 1000 },
  from: "0xYourKey", signature: "0x...",
  session_id: savedId  // optional — omit for new session
}));
// → { type: "CONNECTED", session_id: "...", status: "new" }

// Step 2: INPUT — send prompts (after CONNECT)
ws.send(JSON.stringify({
  type: "INPUT",
  prompt: "Translate hello to Spanish"
}));

ws.onmessage = (event) => {
  const msg = JSON.parse(event.data);
  if (msg.type === "CONNECTED") console.log("Session:", msg.session_id);
  else if (msg.type === "OUTPUT") console.log("Result:", msg.result);
  else if (msg.type === "PING") ws.send(JSON.stringify({ type: "PONG" }));
};
```

#### CONNECT → Server

Anmelden und Sitzung finden oder erstellen (eine Nachricht für Neustart und Fortsetzung)

#### INPUT → Agent

Prompts senden (nach CONNECT)

#### OUTPUT ← Agent

Endergebnisse empfangen

#### STREAM ← Agent

Teile des Streams

#### ERROR ← Agent

Fehlermeldungen

## Trust und Zugriffskontrolle

Bestimme, wer auf deinen Agenten zugreifen darf:

### Vertrauensstufen

```python
host(agent, trust="open")      # Accept all (development)
host(agent, trust="careful")   # Recommend signature (default)
host(agent, trust="strict")    # Require signature (production)
```

### Zugriffslisten

```python
host(agent,
    blacklist=["0xbad..."],   # Always reject
    whitelist=["0xgood..."]   # Always accept
)
```

### Richtlinie in natürlicher Sprache

```python
host(agent, trust="""
I trust requests that:
- Come from known contacts with good history
- Have valid signatures
- Are on my whitelist OR from local network
""")
```

## Konfiguration

### Alle Parameter

```python
host(
    agent,
    trust="careful",           # Trust level/policy/agent
    blacklist=None,            # Addresses to reject
    whitelist=None,            # Addresses to accept
    port=8000,                 # HTTP port
    workers=1,                 # Worker processes
    result_ttl=86400,          # Result storage (24h)
    relay_url="wss://...",     # P2P relay
    reload=False               # Auto-reload on changes
)
```

### Entwicklung und Produktion

#### Entwicklung

```python
host(agent, reload=True, trust="open")
```

#### Produktion

```python
host(agent, workers=4, trust="strict")
```

## Konfiguration mit host.yaml

Speichere die Konfiguration in einer YAML-Datei statt in Code-Parametern. `co init` oder `co create` erzeugt sie.

### Grundeinrichtung

```yaml
# .co/host.yaml
summary: I translate text between 100+ languages
examples:
  - "Translate 'hello' to Spanish"
  - "What language is '你好' in?"

trust: careful
port: 8000
```

```python
from connectonion import Agent, host

def create_agent():
    return Agent("translator", tools=[translate])

host(create_agent)  # Reads .co/host.yaml automatically
```

### Vorrang der Einstellungen

Einstellungen werden in dieser Reihenfolge geladen (höchster Vorrang zuerst):

1.**Code-Parameter** - `host(agent, port=9000)`

2.**Konfigurationsdatei** - `.co/host.yaml`

### Metadaten des Agenten

Werden vom Endpunkt `/info` und in ANNOUNCE-Nachrichten verwendet, damit Agenten gefunden werden:

Mit dem ersten ANNOUNCE jeder Relay-Verbindung veröffentlicht der Host auch ein Anzeigeprofil: Name, Tools, Modell und **nur Skills des Projekts** (`.co/skills/`). Skills aus `~/.co/skills` und eingebaute Skills verlassen den Rechner nie. Das Relay speichert das Profil und liefert es mit dem Eintrag des Agenten aus. So zeigen Verzeichnisse Name und Skills auch dann an, wenn der Agent offline ist.

```yaml
# Natural language description
summary: I translate text between 100+ languages with cultural context

# 2-5 example prompts
examples:
  - "Translate 'hello' to Spanish"
  - "What language is '你好' in?"
  - "Translate this paragraph to French"
```

### Vertrauensstufen

| Stufe | Verhalten | Anwendungsfall |
| --- | --- | --- |
| open | Alle Anfragen annehmen | Entwicklung |
| careful | Signatur empfehlen, auch ohne Signatur annehmen | Staging/Standard |
| strict | Gültige Signatur verlangen | Produktion |

```yaml
# Simple trust level
trust: careful  # "open", "careful", or "strict"
```

### Erweiterte Trust-Konfiguration

```yaml
trust:
  # Who has access (checked in order)
  allow:
    - whitelisted  # Addresses in whitelist.txt
    - contact      # Previously promoted contacts

  # Who is blocked
  deny:
    - blocked      # Addresses in blacklist.txt

  # How strangers become contacts (onboarding)
  onboard:
    invite_code:
      - OpenOnion
      - BETA2024
    payment: 10  # Minimum credits required

  # What to do with strangers without credentials
  # Options: "allow", "deny", "ask" (ask = use LLM to evaluate)
  default: ask
```

Wenn das CONNECT eines Fremden an der Schranke ankommt, sendet der Host `ONBOARD_REQUIRED` und legt das CONNECT beiseite. Nach einem verifizierten `ONBOARD_SUBMIT` (Einladungscode oder Zahlung) schließt der Host dieses CONNECT selbst ab und sendet `CONNECTED`. Die wartende Eingabe des Clients läuft automatisch weiter. Kein zweites CONNECT, kein erneutes Senden. Den ganzen Ablauf zeigt die [Seite zum Protokoll](/websocket-protocol).

### Zugriffskontrolllisten

```yaml
# .co/host.yaml - Custom paths
whitelist: ./security/allowed-addresses.txt
blacklist: ./security/blocked-users.txt
```

```txt
# .co/whitelist.txt - One address per line
# Trusted partners

0xgood123abc...  # Partner company
0xtrusted456def...
0xfriend789ghi...
```

### Server-Einstellungen

```yaml
# HTTP port (default: 8000)
port: 8000

# Number of worker processes (default: 1)
workers: 1

# Result storage TTL in seconds (default: 86400 = 24 hours)
result_ttl: 86400

# P2P relay for agent discovery
relay_url: wss://oo.openonion.ai/ws/announce

# Auto-reload on code changes - development only (default: false)
reload: false

# Path to .co directory for agent identity (default: ~/.co/)
co_dir: null
```

### Limits für Datei-Uploads

Lege fest, wie groß Uploads am Endpunkt `/input` und über den WebSocket `/ws` sein dürfen:

```yaml
# Maximum file size in MB (default: 10)
# Good for screenshots, docs, images
max_file_size: 10

# Maximum number of files in one request (default: 10)
max_files_per_request: 10
```

#### Bildverarbeitung

```yaml
max_file_size: 5
max_files_per_request: 20
```

#### Videoanalyse

```yaml
max_file_size: 500
max_files_per_request: 5
```

#### Dokumentenverarbeitung

```yaml
max_file_size: 10
max_files_per_request: 50
```

### Vollständiges Beispiel

```yaml
# .co/host.yaml - Production configuration

summary: Production translation service with 100+ languages
examples:
  - "Translate 'hello' to Spanish"
  - "What language is '你好' in?"
  - "Translate this document to French"

trust:
  allow:
    - whitelisted
    - contact
  deny:
    - blocked
  onboard:
    # Secrets stay in .env; an unset value disables that onboarding method.
    invite_code: [$CO_INVITE_CODE]
    payment: $CO_PAYMENT
  default: ask

port: 8000
workers: 4
result_ttl: 3600  # 1 hour
relay_url: wss://oo.openonion.ai/ws/announce
max_file_size: 10
max_files_per_request: 10

whitelist: whitelist.txt
blacklist: blacklist.txt
```

### Bewährte Vorgehensweisen

- **✓ RICHTIG:** `host.yaml` in die Versionsverwaltung committen
- **✗ FALSCH:** Geheimnisse in `host.yaml` schreiben. Nimm stattdessen `.env`
- **✓ RICHTIG:** Einfach anfangen und Komplexität nach Bedarf ergänzen
- **✗ FALSCH:** `whitelist.txt` oder `blacklist.txt` in git committen

## API-Referenz

| Parameter | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| agent | Agent | erforderlich | Der Agent, der gehostet wird |
| trust | str \| Agent | "careful" | Vertrauensstufe, Richtlinie oder Agent |
| blacklist | list | None | Adressen, die immer abgelehnt werden |
| whitelist | list | None | Adressen, die immer angenommen werden |
| port | int | 8000 | Port des HTTP-Servers |
| workers | int | 1 | Anzahl der Worker-Prozesse |
| result_ttl | int | 86400 | Aufbewahrungszeit der Ergebnisse (Standard: 24 h) |
| relay_url | str | production | URL des P2P-Relay-Servers |
| reload | bool | False | Bei Codeänderungen automatisch neu laden |

## Deployment

### Mit Uvicorn/Gunicorn

```python
# myagent.py
from connectonion import Agent, host

agent = Agent("translator", tools=[translate])
app = host.app(agent)  # Export ASGI app

if __name__ == "__main__":
    host(agent)
```

```bash
# Run with uvicorn
uvicorn myagent:app --workers 4

# Or gunicorn
gunicorn myagent:app -w 4 -k uvicorn.workers.UvicornWorker
```

### Docker

```dockerfile
FROM python:3.11-slim
RUN pip install connectonion
COPY myagent.py .
CMD ["python", "myagent.py"]
```

### Docker Compose

```yaml
# docker-compose.yml
services:
  agent:
    build: .
    ports:
      - "8000:8000"
    environment:
      - CONNECTONION_ENV=production
      - OPENAI_API_KEY=${OPENAI_API_KEY}
```

### systemd-Dienst

```ini
# /etc/systemd/system/myagent.service
[Unit]
Description=My ConnectOnion Agent
After=network.target

[Service]
User=app
WorkingDirectory=/app
ExecStart=/usr/bin/python myagent.py
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl enable myagent
sudo systemctl start myagent
```

## Bereit, deine Agenten zu hosten?

Ruf einfach `host(agent)` auf, und dein Agent geht live.

[Mit Agenten verbinden](/connect) [Mehr über Agenten](/agent)
