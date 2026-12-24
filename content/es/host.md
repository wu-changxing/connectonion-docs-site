---
title: "Publicar agentes de IA en Python por HTTP y WebSocket | ConnectOnion"
description: "Llama a host() para exponer un agente local por HTTP, WebSocket y relay P2P sin crear un servicio de red aparte."
heading: "host()"
lead: "Haz que tu agente sea accesible por red. Una sola llamada. HTTP, WebSocket y relay P2P."
source: "b74f14747047"
anchors: ["60-second-quick-start","what-you-get","worker-isolation","publish-your-own-http-routes","http-api","post-input-submit-a-task","multi-turn-conversations","sending-images-files","get-sessionssessionid-fetch-results","get-sessions-list-sessions","get-health-health-check","get-info-agent-info","websocket-api","connect-server","input-agent","output-agent","stream-agent","error-agent","trust-access-control","trust-levels","access-lists","natural-language-policy","configuration","all-parameters","development-vs-production","development","production","hostyaml-configuration","basic-setup","configuration-priority","agent-metadata","trust-levels-2","advanced-trust-configuration","access-control-lists","server-settings","file-upload-limits","image-processing","video-analysis","document-processing","complete-example","best-practices","api-reference","deployment","with-uvicorngunicorn","docker","docker-compose","systemd-service","ready-to-host-your-agents"]
---

**¿Por qué host()?** Convierte agentes locales en servicios de red. API HTTP, WebSocket y relay P2P, todo con una sola llamada.

## Inicio rápido en 60 segundos

Crea un agente y llama a `host(agent)`. Eso es todo:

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

### Qué obtienes

- **API HTTP** → POST /input, GET /sessions, GET /health
- **WebSocket** → Streaming en tiempo real en /ws
- **Interfaz interactiva** → Prueba tu agente en /docs
- **Relay P2P** → Conéctate desde cualquier lugar a través del relay (reconexión automática con espera progresiva si se corta)
- **Mensajes en plena ejecución** → Los usuarios pueden enviar mensajes mientras el agente sigue trabajando: el servidor los pone en cola y el agente los recoge en el siguiente límite entre iteraciones
- **Reproducción al reconectar** → El cliente pasa `last_msg_id` en CONNECT y recibe los eventos que se perdió mientras el WS estaba caído

### Aislamiento entre workers

Cada solicitud recibe una **copia profunda nueva** de tu agente:

- **Sin estado compartido** entre solicitudes simultáneas
- **Las herramientas con estado funcionan correctamente** (navegador, descriptores de archivo)
- **Aislamiento completo**: una solicitud no puede afectar a otra

## Publica tus propias rutas HTTP

Sirve feeds y API para H5 sin pasar por el LLM. El grupo de rutas deja claro quién puede acceder, tanto en el código como en la URL final.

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

| Grupo | URL | Quién puede acceder |
| --- | --- | --- |
| http.public | /public/* | Cualquiera |
| http.contacts | /contacts/* | Contactos, lista de permitidos, administradores |
| http.admin | /admin/* | Solo administradores |

- **La seguridad está en los metadatos de la ruta.** El prefijo explica la política; Connectonion no deduce permisos a partir de una cadena.
- Las solicitudes protegidas vinculan el método, la ruta, la query, el digest del cuerpo, la marca de tiempo, el ID de solicitud y el destinatario. Las firmas son de un solo uso.
- No incluyas una clave privada de administrador en el JavaScript del navegador. Los clientes de calendario normalmente no pueden añadir cabeceras de firma, así que los feeds de suscripción deben usar URL públicas.

## API HTTP

### POST /input: enviar una tarea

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

### Conversaciones de varios turnos

Pasa el valor `session` de la respuesta para continuar:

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

### Enviar imágenes y archivos

Tanto HTTP como WebSocket aceptan imágenes y archivos junto con los prompts de texto:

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

- **Las imágenes** se pasan directamente al LLM como contenido visual (multimodal).
- **Los archivos** se decodifican de base64, se guardan en `.co/uploads/` y el agente los lee con herramientas como `read_file`.
- **Límites:** de forma predeterminada, 10MB por archivo y 10 archivos por solicitud. Configúralos en `.co/host.yaml` o con los parámetros de `host()`.

### GET /sessions/{session_id}: obtener resultados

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

### GET /sessions: listar sesiones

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

### GET /health: comprobación de estado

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

### GET /info: información del agente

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

El campo `accepted_inputs` indica a los clientes qué tipos de entrada admite el agente y los límites de tamaño de los archivos. `balance_usd` solo se incluye en los agentes que funcionan con claves gestionadas `co/*`; los que usan sus propias claves de API del proveedor lo omiten. También se publica en el perfil ANNOUNCE que se envía al relay para el descubrimiento.

## API WebSocket

Comunicación en tiempo real con streaming:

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

#### CONNECT → Servidor

Autentica y busca o crea la sesión (un solo mensaje para empezar y para reanudar)

#### INPUT → Agente

Envía prompts (después de CONNECT)

#### OUTPUT ← Agente

Recibe los resultados finales

#### STREAM ← Agente

Fragmentos en streaming

#### ERROR ← Agente

Mensajes de error

## Confianza y control de acceso

Controla quién puede acceder a tu agente:

### Niveles de confianza

```python
host(agent, trust="open")      # Accept all (development)
host(agent, trust="careful")   # Recommend signature (default)
host(agent, trust="strict")    # Require signature (production)
```

### Listas de acceso

```python
host(agent,
    blacklist=["0xbad..."],   # Always reject
    whitelist=["0xgood..."]   # Always accept
)
```

### Política en lenguaje natural

```python
host(agent, trust="""
I trust requests that:
- Come from known contacts with good history
- Have valid signatures
- Are on my whitelist OR from local network
""")
```

## Configuración

### Todos los parámetros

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

### Desarrollo o producción

#### Desarrollo

```python
host(agent, reload=True, trust="open")
```

#### Producción

```python
host(agent, workers=4, trust="strict")
```

## Configuración con host.yaml

Guarda la configuración en un archivo YAML en lugar de pasarla como parámetros en el código. Lo generan `co init` o `co create`.

### Configuración básica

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

### Prioridad de la configuración

Los ajustes se cargan en orden (primero, la prioridad más alta):

1.**Parámetros en el código** - `host(agent, port=9000)`

2.**Archivo de configuración** - `.co/host.yaml`

### Metadatos del agente

Los usan el endpoint `/info` y los mensajes ANNOUNCE para el descubrimiento de agentes:

Con el primer ANNOUNCE de cada conexión al relay, el host también publica un perfil para mostrar: nombre, herramientas, modelo y **solo las skills del proyecto** (`.co/skills/`). Las skills de `~/.co/skills` y las integradas nunca salen de la máquina. El relay guarda el perfil y lo sirve junto con el registro del agente, así que los directorios muestran el nombre y las skills aunque el agente esté desconectado.

```yaml
# Natural language description
summary: I translate text between 100+ languages with cultural context

# 2-5 example prompts
examples:
  - "Translate 'hello' to Spanish"
  - "What language is '你好' in?"
  - "Translate this paragraph to French"
```

### Niveles de confianza

| Nivel | Comportamiento | Caso de uso |
| --- | --- | --- |
| open | Acepta todas las solicitudes | Desarrollo |
| careful | Recomienda firmar, pero acepta solicitudes sin firma | Staging/predeterminado |
| strict | Exige una firma válida | Producción |

```yaml
# Simple trust level
trust: careful  # "open", "careful", or "strict"
```

### Configuración avanzada de la confianza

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

Cuando el CONNECT de un desconocido llega al control de acceso, el host envía `ONBOARD_REQUIRED` y guarda ese CONNECT. Después de un `ONBOARD_SUBMIT` verificado (código de invitación o pago), el propio host completa ese CONNECT y envía `CONNECTED`: la entrada pendiente del cliente se reanuda automáticamente. No hace falta un segundo CONNECT ni reenviar nada. Consulta la [página del protocolo](/websocket-protocol) para ver la secuencia completa.

### Listas de control de acceso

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

### Ajustes del servidor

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

### Límites de subida de archivos

Controla el tamaño de los archivos que se suben al endpoint `/input` y al WebSocket `/ws`:

```yaml
# Maximum file size in MB (default: 10)
# Good for screenshots, docs, images
max_file_size: 10

# Maximum number of files in one request (default: 10)
max_files_per_request: 10
```

#### Procesamiento de imágenes

```yaml
max_file_size: 5
max_files_per_request: 20
```

#### Análisis de video

```yaml
max_file_size: 500
max_files_per_request: 5
```

#### Procesamiento de documentos

```yaml
max_file_size: 10
max_files_per_request: 50
```

### Ejemplo completo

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

### Buenas prácticas

- **✓ SÍ:** añade `host.yaml` al control de versiones
- **✗ NO:** pongas secretos en `host.yaml`; usa `.env` en su lugar
- **✓ SÍ:** empieza por lo sencillo y añade complejidad cuando haga falta
- **✗ NO:** hagas commit de `whitelist.txt` ni de `blacklist.txt` en git

## Referencia de la API

| Parámetro | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| agent | Agent | obligatorio | El agente que se publica |
| trust | str \| Agent | "careful" | Nivel de confianza, política o agente |
| blacklist | list | None | Direcciones que siempre se rechazan |
| whitelist | list | None | Direcciones que siempre se aceptan |
| port | int | 8000 | Puerto del servidor HTTP |
| workers | int | 1 | Número de procesos worker |
| result_ttl | int | 86400 | TTL de los resultados guardados (24 h de forma predeterminada) |
| relay_url | str | producción | URL del servidor relay P2P |
| reload | bool | False | Recarga automática cuando cambia el código |

## Despliegue

### Con Uvicorn/Gunicorn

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

### Servicio de systemd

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

## ¿Listo para publicar tus agentes?

Solo tienes que llamar a `host(agent)` y tu agente estará en línea.

[Conectar con agentes](/connect) [Más sobre los agentes](/agent)
