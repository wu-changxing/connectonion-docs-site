---
title: "Se connecter à des agents IA distants | ConnectOnion"
description: "Utilisez n’importe quel agent, où qu’il soit, comme s’il était local. Créez un proxy vers un agent distant avec la même interface."
heading: "Se connecter à des agents"
lead: "Utilisez n’importe quel agent, où qu’il soit, comme s’il était local. Créez un proxy vers un agent distant avec la même interface."
source: "b6e0543b3aad"
anchors: ["60-second-quick-start","complete-example-two-terminals","terminal-1-host-an-agent","terminal-2-connect-and-use","common-patterns","1-connect-to-multiple-agents","2-retry-on-connection-failure","3-agent-pool-load-balancing","multi-turn-conversations","direct-tool-execution-remotecall","real-world-distributed-workflow","configuration","default-relay-production","local-relay-development","environment-based","local-vs-remote-agents","local-agent","remote-agent","typescript-clients","basic-usage","direct-connection-deployed-agents","streaming-events","react-hook-useagentforhuman","interactive-features","ask-user","tool-approval","plan-review","sending-files","python","typescript","react-useagentforhuman","fileattachment-type","how-it-works","oo-chat-open-source-reference-client","how-oo-chat-connects","ready-to-use-remote-agents"]
---

**Pourquoi se connecter ?** Pour accéder de partout à des agents spécialisés, construire des workflows distribués et répartir la charge horizontalement sur plusieurs machines.

## Démarrage rapide en 60 secondes

Connectez-vous à un agent distant en un seul appel de fonction :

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

Que vient-il de se passer ?

- **Agent proxy créé** → se comporte comme une instance locale d’Agent
- **Connexion au relais** → WebSocket sur `wss://oo.openonion.ai/ws/announce`
- **Message INPUT envoyé** → acheminé vers l’agent distant
- **OUTPUT reçu** → le résultat est revenu

## Exemple complet : deux terminaux

### Terminal 1 : héberger un agent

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

### Terminal 2 : se connecter et l’utiliser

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

## Patterns courants

### 1. Se connecter à plusieurs agents

Construisez des workflows avec des agents distants spécialisés :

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

### 2. Réessayer après un échec de connexion

Gérez proprement les pannes réseau :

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

### 3. Pool d’agents (répartition de charge)

Répartissez la charge entre plusieurs agents identiques :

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

## Conversations à plusieurs tours

Les agents distants gardent l’état de la conversation d’un appel `input()` à l’autre :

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

## Exécution directe d’un outil : remote.call()

`input(prompt)` envoie une tâche au **LLM** de l’agent distant : il raisonne, choisit des outils et répond quand toute la tâche est terminée. Quand vous connaissez déjà l’outil et les arguments exacts et que vous voulez juste le résultat, `call(tool, **args)` est la voie rapide : pas de raisonnement, pas de session, pas d’historique de conversation.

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

Le résultat est un `ExecResult` : `.text`, `.status` (`"success"`/`"error"`), `.ok`, `.error`, `.duration_ms` et `.images`. Un échec de l’outil ne lève jamais d’exception : un plantage dans l’outil revient avec `status="error"`, comme lorsque la boucle LLM signale les erreurs d’outils pour réessayer.

**Limité par la liste blanche de l’agent distant.** Ce que `call()` peut exécuter correspond à la liste blanche `permissions:` du fichier `.co/host.yaml` de l’agent distant, celle qu’utilise son propre flux d’approbation LLM : une seule liste, avec le même sens dans les deux cas. Absent de la liste → refusé avec un résultat d’erreur, jamais exécuté.

Depuis le shell, sans écrire de Python : `co call 0x3d40... co status`. Voir [co call](/cli/call).

## Cas concret : un workflow distribué

Un orchestrateur local qui utilise des agents distants spécialisés :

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

## Configuration

### Relais par défaut (production)

```python
# Uses wss://oo.openonion.ai/ws/announce by default
agent = connect("0x7a8f...")
```

### Relais local (développement)

```python
# Connect to local relay server
agent = connect("0x7a8f...", relay_url="ws://localhost:8000/ws/announce")
```

### Selon l’environnement

```python
import os

relay_url = os.getenv(
    "RELAY_URL",
    "wss://oo.openonion.ai/ws/announce"
)

agent = connect("0x7a8f...", relay_url=relay_url)
```

## Agents locaux et agents distants

### Agent local

```python
from connectonion import Agent

agent = Agent("local",
    tools=[search, calculate])

result = agent.input("task")
```

- + Aucune latence réseau
- + Fonctionne hors ligne
- − Limité à une seule machine
- − Pas de partage

### Agent distant

```python
from connectonion import connect

agent = connect("0x7a8f...")

result = agent.input("task")
```

- + Accessible de partout
- + Partageable avec toute l’équipe
- − Latence réseau
- − Nécessite une connexion

## Clients TypeScript

Le paquet npm `connectonion` fournit la même interface `connect()` pour TypeScript et JavaScript :

```bash
npm install connectonion
```

### Utilisation de base

```typescript
import { connect } from 'connectonion'

// Connect to a hosted agent
const agent = connect("0x3d4017c3e843...")

// Send a message and get a response
const response = await agent.input("What is Python?")
console.log(response.text)
```

### Connexion directe (agents déployés)

```typescript
import { connect } from 'connectonion'

// Connect directly to a deployed agent (bypasses relay)
const agent = connect("my-agent", {
  directUrl: "https://my-agent.example.com"
})

const response = await agent.input("Hello!")
console.log(response.text)
```

## Événements en streaming

Pendant que l’agent travaille, les événements arrivent en temps réel dans la propriété `ui`. Chaque événement est un `ChatItem` :

| Type d’événement | Description |
| --- | --- |
| user | Message de l’utilisateur |
| agent | Texte de la réponse de l’agent |
| thinking | Réflexion/raisonnement du LLM |
| tool_call | Exécution d’un outil : nom, arguments, résultat |
| ask_user | L’agent pose une question (avec des options) |
| approval_needed | L’outil doit être approuvé par l’utilisateur avant de s’exécuter |
| plan_review | L’agent présente un plan à relire |

## Hook React : useAgentForHuman()

Les applications React doivent utiliser `@connectonion/react`. Depuis la version 0.3.0, ce paquet inclut la couche de connexion du navigateur, la gestion de l’état et la persistance dans localStorage ; React est sa seule peer dependency, et l’ancien cœur TypeScript `connectonion` n’est donc pas nécessaire :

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

**Persistance de la session :** le hook enregistre automatiquement l’état de la conversation dans `localStorage` à l’aide du sessionId. Après un rechargement de la page, toute la conversation est restaurée.

## Fonctions interactives

Les agents peuvent poser des questions, demander une approbation pour des outils dangereux et présenter des plans à relire. Voici comment gérer chaque cas :

### Question à l’utilisateur

L’agent a besoin d’une information de l’utilisateur :

```typescript
// Agent sends: { type: 'ask_user', text: 'Which city?', options: ['Sydney', 'Tokyo'] }

// Respond with:
respond("Sydney")

// Or multiple selections:
respond(["Sydney", "Tokyo"])
```

### Approbation d’un outil

L’agent veut lancer un outil qui demande une autorisation :

```typescript
// Agent sends: { type: 'approval_needed', tool: 'shell', arguments: { cmd: 'rm -rf /tmp' } }

// Approve once:
respondToApproval(true, 'once')

// Approve for entire session:
respondToApproval(true, 'session')

// Reject with feedback:
respondToApproval(false, 'once', 'reject_explain', 'Too dangerous')
```

### Relecture d’un plan

L’agent présente un plan avant de l’exécuter :

```typescript
// Agent sends: { type: 'plan_review', plan_content: '1. Research\n2. Analyze\n3. Report' }

// Approve and continue:
respondToPlanReview("Looks good, proceed")

// Request changes:
respondToPlanReview("Skip step 2, go straight to report")
```

## Envoyer des fichiers

Tous les SDK permettent d’envoyer des fichiers avec les prompts. Les fichiers sont encodés en base64 et transmis directement sous forme de data URL.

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

### Type FileAttachment

```typescript
interface FileAttachment {
  name: string      // Filename (e.g. "report.pdf")
  type: string      // MIME type (e.g. "application/pdf")
  size: number      // File size in bytes
  dataUrl: string   // Base64 data URL: "data:<mime>;base64,..."
}
```

### Fonctionnement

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

**Limites des fichiers :** par défaut, 10 Mo par fichier et 10 fichiers par requête. Vérifiez les limites de l’agent via `GET /info` → `accepted_inputs.files`. Côté serveur, les fichiers sont enregistrés dans `.co/uploads/` et l’agent les lit avec ses outils. Voir [host()](/host) pour les détails côté serveur.

## oo-chat : client de référence open source

[oo-chat](https://github.com/openonion/oo-chat) est un client de chat Next.js open source bâti sur `@connectonion/react`. C’est un exemple complet et fonctionnel d’interface de chat pour les agents ConnectOnion.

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

### Comment oo-chat se connecte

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

Architecture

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

## Prêt à utiliser des agents distants ?

Python, TypeScript ou React : connectez-vous à n’importe quel agent en un seul appel de fonction.

[Hébergez vos agents](/host) [En savoir plus sur les agents](/agent)
