---
title: "Conectar con agentes de IA remotos | ConnectOnion"
description: "Usa cualquier agente, esté donde esté, como si fuera local. Crea un proxy de un agente remoto con la misma interfaz."
heading: "Conectar con agentes"
lead: "Usa cualquier agente, esté donde esté, como si fuera local. Crea un proxy de un agente remoto con la misma interfaz."
source: "b6e0543b3aad"
anchors: ["60-second-quick-start","complete-example-two-terminals","terminal-1-host-an-agent","terminal-2-connect-and-use","common-patterns","1-connect-to-multiple-agents","2-retry-on-connection-failure","3-agent-pool-load-balancing","multi-turn-conversations","direct-tool-execution-remotecall","real-world-distributed-workflow","configuration","default-relay-production","local-relay-development","environment-based","local-vs-remote-agents","local-agent","remote-agent","typescript-clients","basic-usage","direct-connection-deployed-agents","streaming-events","react-hook-useagentforhuman","interactive-features","ask-user","tool-approval","plan-review","sending-files","python","typescript","react-useagentforhuman","fileattachment-type","how-it-works","oo-chat-open-source-reference-client","how-oo-chat-connects","ready-to-use-remote-agents"]
---

**¿Por qué conectar?** Accede a agentes especializados desde cualquier lugar, crea flujos de trabajo distribuidos y escala horizontalmente en varias máquinas.

## Inicio rápido en 60 segundos

Conéctate a un agente remoto con una sola llamada:

```python
from connectonion import connect

# Connect to a remote agent
remote_agent = connect("0x3d4017c3e843895a92b70aa74d1b7ebc9c982ccf2ec4968cc0cd55f12af4660c")

# Use it like a local agent
result = remote_agent.input("Search for Python documentation")
print(result)
```

```text
I found extensive Python documentation at docs.python.org covering tutorials,
library reference, and language specifications.
```

¿Qué acaba de pasar?

- **Se creó un agente proxy** → Se comporta como una instancia local de Agent
- **Se conectó al relay** → WebSocket en `wss://oo.openonion.ai/ws/announce`
- **Se envió el mensaje INPUT** → Se dirigió al agente remoto
- **Se recibió OUTPUT** → Llegó el resultado

## Ejemplo completo: dos terminales

### Terminal 1: publica un agente

```python
# host_agent.py
from connectonion import Agent, host

def calculate(expression: str) -> str:
    """Perform calculations."""
    return str(eval(expression))

def get_weather(city: str) -> str:
    """Get weather information."""
    return f"Weather in {city}: Sunny, 72°F"

agent = Agent(
    "assistant",
    tools=[calculate, get_weather],
    system_prompt="You are a helpful assistant."
)

print("Starting agent...")
host(agent)
```

```text
Starting agent...
Agent 'assistant' hosted at: http://localhost:8000
Address: 0x7a8f9d4c2b1e3f5a6c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b
P2P Relay: wss://oo.openonion.ai/ws/announce
Waiting for tasks...
```

### Terminal 2: conéctate y úsalo

```python
# use_agent.py
from connectonion import connect

# Connect using the agent's address
assistant = connect("0x7a8f9d4c2b1e3f5a6c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b")

# Use it
result1 = assistant.input("What is 42 * 17?")
print(result1)

result2 = assistant.input("What's the weather in Seattle?")
print(result2)
```

```text
The result of 42 * 17 is 714.

Weather in Seattle: Sunny, 72°F
```

## Patrones comunes

### 1. Conectar con varios agentes

Crea flujos de trabajo con agentes remotos especializados:

```python
from connectonion import connect

# Connect to specialized agents
searcher = connect("0xaaa...")
writer = connect("0xbbb...")
reviewer = connect("0xccc...")

# Use them together
research = searcher.input("Research AI trends")
draft = writer.input(f"Write article about: {research}")
final = reviewer.input(f"Review and improve: {draft}")

print(final)
```

### 2. Reintentar si falla la conexión

Gestiona bien los fallos de red:

```python
import time
from connectonion import connect

def connect_with_retry(address, max_retries=3):
    for attempt in range(max_retries):
        try:
            return connect(address)
        except Exception as e:
            if attempt < max_retries - 1:
                print(f"Retrying... ({attempt + 1}/{max_retries})")
                time.sleep(2)
            else:
                raise

agent = connect_with_retry("0x7a8f...")
```

### 3. Grupo de agentes (balanceo de carga)

Reparte la carga entre varios agentes idénticos:

```python
from connectonion import connect

# Pool of identical agents
agent_addresses = [
    "0xaaa...",
    "0xbbb...",
    "0xccc..."
]

agents = [connect(addr) for addr in agent_addresses]

# Simple round-robin
def get_agent():
    agent = agents.pop(0)
    agents.append(agent)
    return agent

# Use different agent each time
result1 = get_agent().input("Task 1")
result2 = get_agent().input("Task 2")
result3 = get_agent().input("Task 3")
```

## Conversaciones de varios turnos

Los agentes remotos mantienen el estado de la conversación entre varias llamadas a `input()`:

```python
remote = connect("0x7a8f...")

# Turn 1
response1 = remote.input("Calculate 100 + 50")
print(response1)

# Turn 2 - remembers context
response2 = remote.input("Multiply that by 2")
print(response2)
```

```text
The result is 150

The result is 300
```

## Ejecución directa de herramientas: remote.call()

`input(prompt)` envía una tarea al **LLM** del agente remoto: razona, elige herramientas y vuelve cuando toda la tarea está terminada. Cuando ya sabes qué herramienta y qué argumentos exactos necesitas y solo quieres el resultado, `call(tool, **args)` es el camino rápido: sin razonamiento, sin sesión y sin historial de conversación.

```python
remote = connect("0x3d4017c3...")

# Text out
print(remote.call("bash", command="co status").text)

# Image out — screenshots come back as base64 in .text; .images extracts them
shot = remote.call("bash", command="co browser take_screenshot")
if shot.images:
    import base64
    png = base64.b64decode(shot.images[0].split(",", 1)[1])
    open("page.png", "wb").write(png)
```

El resultado es un `ExecResult`: `.text`, `.status` (`"success"`/`"error"`), `.ok`, `.error`, `.duration_ms` e `.images`. Nunca lanza una excepción si falla la herramienta: un fallo dentro de ella llega como `status="error"`, igual que el bucle del LLM informa de los errores de herramientas para reintentar.

**Limitado por la lista de permitidos del agente remoto.** Lo que se puede ejecutar con `call()` es la misma lista `permissions:` del archivo `.co/host.yaml` remoto que usa el flujo de aprobación de su propio LLM: una sola lista, con el mismo significado en ambos casos. Si no está en la lista → se rechaza con un resultado de error y nunca se ejecuta.

Desde la terminal, sin escribir Python: `co call 0x3d40... co status` — consulta [co call](/cli/call).

## Caso real: flujo de trabajo distribuido

Un orquestador local que usa agentes remotos especializados:

```python
from connectonion import Agent, connect

# Local orchestrator agent
def run_workflow(task: str) -> str:
    """Run distributed workflow."""

    # Connect to remote specialized agents
    researcher = connect("0xaaa...")
    analyst = connect("0xbbb...")
    writer = connect("0xccc...")

    # Step 1: Research
    research = researcher.input(f"Research: {task}")

    # Step 2: Analyze
    analysis = analyst.input(f"Analyze this data: {research}")

    # Step 3: Write report
    report = writer.input(f"Write report based on: {analysis}")

    return report

# Local agent with access to remote agents via tool
orchestrator = Agent("orchestrator", tools=[run_workflow])

# User just talks to local agent
result = orchestrator.input("Create a report on AI market trends")
print(result)
```

## Configuración

### Relay predeterminado (producción)

```python
# Uses wss://oo.openonion.ai/ws/announce by default
agent = connect("0x7a8f...")
```

### Relay local (desarrollo)

```python
# Connect to local relay server
agent = connect("0x7a8f...", relay_url="ws://localhost:8000/ws/announce")
```

### Según el entorno

```python
import os

relay_url = os.getenv(
    "RELAY_URL",
    "wss://oo.openonion.ai/ws/announce"
)

agent = connect("0x7a8f...", relay_url=relay_url)
```

## Agentes locales y remotos

### Agente local

```python
from connectonion import Agent

agent = Agent("local",
    tools=[search, calculate])

result = agent.input("task")
```

- + Sin latencia de red
- + Funciona sin conexión
- − Limitado a una máquina
- − No se puede compartir

### Agente remoto

```python
from connectonion import connect

agent = connect("0x7a8f...")

result = agent.input("task")
```

- + Acceso desde cualquier lugar
- + Se comparte con el equipo
- − Latencia de red
- − Requiere conexión

## Clientes de TypeScript

El paquete npm `connectonion` ofrece la misma interfaz `connect()` para TypeScript y JavaScript:

```bash
npm install connectonion
```

### Uso básico

```typescript
import { connect } from 'connectonion'

// Connect to a hosted agent
const agent = connect("0x3d4017c3e843...")

// Send a message and get a response
const response = await agent.input("What is Python?")
console.log(response.text)
```

### Conexión directa (agentes desplegados)

```typescript
import { connect } from 'connectonion'

// Connect directly to a deployed agent (bypasses relay)
const agent = connect("my-agent", {
  directUrl: "https://my-agent.example.com"
})

const response = await agent.input("Hello!")
console.log(response.text)
```

## Eventos en streaming

Mientras el agente trabaja, los eventos llegan en tiempo real a través de la propiedad `ui`. Cada evento es un `ChatItem`:

| Tipo de evento | Descripción |
| --- | --- |
| user | Mensaje del usuario |
| agent | Texto de respuesta del agente |
| thinking | Pensamiento/razonamiento del LLM |
| tool_call | Ejecución de una herramienta con nombre, argumentos y resultado |
| ask_user | El agente hace una pregunta (con opciones) |
| approval_needed | La herramienta requiere la aprobación del usuario antes de ejecutarse |
| plan_review | El agente presenta un plan para que lo revises |

## Hook de React: useAgentForHuman()

Las aplicaciones de React deben usar `@connectonion/react`. Desde la versión 0.3.0 incluye la capa de conexión del navegador, la gestión del estado y la persistencia en localStorage; React es su única peer dependency, así que no hace falta el antiguo núcleo de TypeScript `connectonion`:

```tsx
import { useAgentForHuman } from '@connectonion/react'

function ChatPage() {
  const {
    ui,              // ChatItem[] — streaming events
    status,          // 'idle' | 'working' | 'waiting'
    isProcessing,    // true while agent is working
    mode,            // approval mode
    input,           // send a message
    respond,         // answer ask_user
    respondToApproval,
    reset,           // clear conversation
  } = useAgentForHuman("0x3d4017c3e843...", {
    sessionId: "my-session-123"  // auto-persisted to localStorage
  })

  return (
    <div>
      {/* Render streaming events */}
      {ui.map(item => {
        if (item.type === 'user') return <UserMsg key={item.id}>{item.content}</UserMsg>
        if (item.type === 'agent') return <AgentMsg key={item.id}>{item.content}</AgentMsg>
        if (item.type === 'thinking') return <Thinking key={item.id} />
        if (item.type === 'tool_call') return <ToolCall key={item.id} name={item.name} />
        if (item.type === 'ask_user') return (
          <AskUser
            key={item.id}
            question={item.text}
            options={item.options}
            onAnswer={(answer) => respond(answer)}
          />
        )
        return null
      })}

      {/* Input */}
      <input onSubmit={(msg) => input(msg)} disabled={isProcessing} />
    </div>
  )
}
```

**Persistencia de la sesión:** el hook guarda automáticamente el estado de la conversación en `localStorage` usando el sessionId. Al recargar la página se restaura la conversación completa.

## Funciones interactivas

Los agentes pueden hacer preguntas, pedir aprobación para herramientas peligrosas y presentar planes para revisión. Así se gestiona cada caso:

### Preguntar al usuario

El agente necesita información del usuario:

```typescript
// Agent sends: { type: 'ask_user', text: 'Which city?', options: ['Sydney', 'Tokyo'] }

// Respond with:
respond("Sydney")

// Or multiple selections:
respond(["Sydney", "Tokyo"])
```

### Aprobación de herramientas

El agente quiere ejecutar una herramienta que necesita permiso:

```typescript
// Agent sends: { type: 'approval_needed', tool: 'shell', arguments: { cmd: 'rm -rf /tmp' } }

// Approve once:
respondToApproval(true, 'once')

// Approve for entire session:
respondToApproval(true, 'session')

// Reject with feedback:
respondToApproval(false, 'once', 'reject_explain', 'Too dangerous')
```

### Revisión del plan

El agente presenta un plan antes de ejecutarlo:

```typescript
// Agent sends: { type: 'plan_review', plan_content: '1. Research\n2. Analyze\n3. Report' }

// Approve and continue:
respondToPlanReview("Looks good, proceed")

// Request changes:
respondToPlanReview("Skip step 2, go straight to report")
```

## Enviar archivos

Todos los SDK permiten enviar archivos junto con los prompts. Los archivos se codifican en base64 y se envían en línea como data URL.

### Python

```python
import base64
from connectonion import connect

agent = connect("0x...")

# Read file and convert to data URL
with open("report.pdf", "rb") as f:
    data_url = f"data:application/pdf;base64,{base64.b64encode(f.read()).decode()}"

response = agent.input("Summarize this document", files=[
    {"name": "report.pdf", "data": data_url}
])
```

### TypeScript

```typescript
import { connect, FileAttachment } from 'connectonion'

const agent = connect('0x...')

// From a File object (browser)
const file = fileInput.files[0]
const reader = new FileReader()
reader.onload = async () => {
  const attachment: FileAttachment = {
    name: file.name,
    type: file.type,
    size: file.size,
    dataUrl: reader.result as string,
  }
  const response = await agent.input('Summarize this', { files: [attachment] })
}
reader.readAsDataURL(file)
```

### React (useAgentForHuman)

```tsx
import { useAgentForHuman, FileAttachment } from '@connectonion/react'

function Chat() {
  const { input } = useAgentForHuman('0x...', { sessionId: 'my-session' })

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = () => {
      const attachment: FileAttachment = {
        name: file.name,
        type: file.type,
        size: file.size,
        dataUrl: reader.result as string,
      }
      input('Analyze this file', { files: [attachment] })
    }
    reader.readAsDataURL(file)
  }

  return <input type="file" onChange={handleFileUpload} />
}
```

### Tipo FileAttachment

```typescript
interface FileAttachment {
  name: string      // Filename (e.g. "report.pdf")
  type: string      // MIME type (e.g. "application/pdf")
  size: number      // File size in bytes
  dataUrl: string   // Base64 data URL: "data:<mime>;base64,..."
}
```

### Cómo funciona

```
Client                              Server
  │                                    │
  │  Convert file to base64 data URL   │
  │                                    │
  │── INPUT ──────────────────────────►│
  │  { prompt, files: [               │
  │    { name, data: "data:...;base64,│
  │      ..." }                        │
  │  ]}                                │
  │                                    │
  │                 Validate file limits│
  │                 Decode base64      │
  │                 Save to .co/uploads│
  │                 Tell agent paths   │
  │                                    │
  │                 Agent reads files  │
  │                 via read_file tool │
  │                                    │
  │◄── OUTPUT ────────────────────────│
  │  { result }                        │
```

**Límites de archivos:** de forma predeterminada, 10MB por archivo y 10 archivos por solicitud. Consulta los límites del agente con `GET /info` → `accepted_inputs.files`. En el servidor, los archivos se guardan en `.co/uploads/` y el agente los lee mediante herramientas. Consulta [host()](/host) para ver los detalles del lado del servidor.

## oo-chat: cliente de referencia de código abierto

[oo-chat](https://github.com/openonion/oo-chat) es un cliente de chat de código abierto en Next.js, creado sobre `@connectonion/react`. Es un ejemplo completo y funcional de cómo crear una interfaz de chat para agentes de ConnectOnion.

```
oo-chat/
├── app/[address]/[sessionId]/page.tsx   ← session page (uses useAgentForHumanSDK)
├── components/chat/
│   ├── chat.tsx                         ← main Chat component
│   ├── chat-input.tsx                   ← message input
│   ├── chat-messages.tsx                ← message list
│   ├── use-agent-sdk.ts                 ← wrapper hook around useAgentForHuman()
│   └── messages/
│       ├── tool-call.tsx                ← tool call rendering
│       └── tools/plan-card.tsx          ← plan review UI
└── package.json                         ← depends on connectonion
```

### Cómo se conecta oo-chat

```tsx
// app/[address]/[sessionId]/page.tsx
import { useAgentForHumanSDK } from '@/components/chat/use-agent-sdk'

export default function ChatSession({ params }) {
  const { address, sessionId } = params

  const {
    ui,
    isLoading,
    elapsedTime,
    pendingAskUser,
    pendingApproval,
    pendingPlanReview,
    mode,
    send,
    respondToAskUser,
    respondToApproval,
    respondToPlanReview,
    setMode,
    clear,
  } = useAgentForHumanSDK({ agentAddress: address, sessionId })

  return (
    <Chat
      ui={ui}
      isLoading={isLoading}
      elapsedTime={elapsedTime}
      onSend={(msg, images) => send(msg, images)}
      pendingAskUser={pendingAskUser}
      onAskUserResponse={respondToAskUser}
      pendingApproval={pendingApproval}
      onApprovalResponse={respondToApproval}
      pendingPlanReview={pendingPlanReview}
      onPlanReviewResponse={respondToPlanReview}
      mode={mode}
      onModeChange={setMode}
    />
  )
}
```

Arquitectura

```
┌──────────────────────────────────────────────────┐
│  oo-chat (Next.js)                               │
│                                                   │
│  page.tsx                                         │
│    └─ useAgentForHumanSDK()     ← elapsed time, pending   │
│         └─ useAgentForHuman()  ← @connectonion/react│
│              └─ connect()  ← WebSocket to agent   │
│                                                   │
│  <Chat />                                         │
│    ├─ <ChatMessages />  ← renders ui: ChatItem[]  │
│    ├─ <AskUser />       ← from pendingAskUser     │
│    ├─ <Approval />      ← from pendingApproval    │
│    └─ <ChatInput />     ← calls send()            │
└──────────────────────────────────────────────────┘
         │ WebSocket
         ▼
┌──────────────────────────────────────────────────┐
│  Hosted Agent (Python)                            │
│  host(agent)                                      │
└──────────────────────────────────────────────────┘
```

## ¿Listo para usar agentes remotos?

Python, TypeScript o React: conéctate a cualquier agente con una sola llamada.

[Publica tus agentes](/host) [Más sobre los agentes](/agent)
