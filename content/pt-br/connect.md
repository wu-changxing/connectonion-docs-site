---
title: "Conectar a agentes de IA remotos em Python | ConnectOnion"
description: "Use qualquer agente, de qualquer lugar, como se fosse local. Crie um proxy para um agente remoto com a mesma interface."
heading: "Conectar a agentes"
lead: "Use qualquer agente, de qualquer lugar, como se fosse local. Crie um proxy para um agente remoto com a mesma interface."
source: "b6e0543b3aad"
anchors: ["60-second-quick-start","complete-example-two-terminals","terminal-1-host-an-agent","terminal-2-connect-and-use","common-patterns","1-connect-to-multiple-agents","2-retry-on-connection-failure","3-agent-pool-load-balancing","multi-turn-conversations","direct-tool-execution-remotecall","real-world-distributed-workflow","configuration","default-relay-production","local-relay-development","environment-based","local-vs-remote-agents","local-agent","remote-agent","typescript-clients","basic-usage","direct-connection-deployed-agents","streaming-events","react-hook-useagentforhuman","interactive-features","ask-user","tool-approval","plan-review","sending-files","python","typescript","react-useagentforhuman","fileattachment-type","how-it-works","oo-chat-open-source-reference-client","how-oo-chat-connects","ready-to-use-remote-agents"]
---

**Por que conectar?** Acesse agentes especializados de qualquer lugar, monte fluxos de trabalho distribuídos e escale horizontalmente em várias máquinas.

## Início rápido em 60 segundos

Conecte-se a um agente remoto com uma única chamada de função:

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

O que acabou de acontecer?

- **Criou um agente proxy** → Funciona como uma instância local de Agent
- **Conectou-se ao relay** → WebSocket em `wss://oo.openonion.ai/ws/announce`
- **Enviou a mensagem INPUT** → Encaminhada ao agente remoto
- **Recebeu OUTPUT** → O resultado voltou

## Exemplo completo: dois terminais

### Terminal 1: hospedar um agente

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

### Terminal 2: conectar e usar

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

## Padrões comuns

### 1. Conectar a vários agentes

Monte fluxos de trabalho com agentes remotos especializados:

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

### 2. Tentar de novo quando a conexão falhar

Trate as falhas de rede sem quebrar o fluxo:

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

### 3. Pool de agentes (balanceamento de carga)

Distribua a carga entre vários agentes idênticos:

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

## Conversas com vários turnos

Os agentes remotos mantêm o estado da conversa entre várias chamadas de `input()`:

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

## Execução direta de ferramentas: remote.call()

`input(prompt)` envia uma tarefa ao **LLM** do agente remoto: ele raciocina, escolhe ferramentas e responde quando a tarefa inteira termina. Quando você já sabe exatamente qual ferramenta e quais argumentos usar e só quer o resultado, `call(tool, **args)` é o caminho rápido: sem raciocínio, sem sessão, sem histórico de conversa.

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

O resultado é um `ExecResult`: `.text`, `.status` (`"success"`/`"error"`), `.ok`, `.error`, `.duration_ms` e `.images`. Ele nunca lança exceção por falha de ferramenta: um travamento dentro da ferramenta volta como `status="error"`, do mesmo jeito que o loop do LLM informa erros de ferramenta para tentar de novo.

**Controlado pela lista de permitidos do agente remoto.** O que pode ser executado via `call()` é definido pela mesma lista `permissions:` do `.co/host.yaml` remoto que o fluxo de aprovação do próprio LLM usa: uma só lista, com o mesmo significado nos dois casos. Se não está na lista, é recusado com um resultado de erro e nunca é executado.

No shell, sem escrever Python: `co call 0x3d40... co status`. Veja [co call](/cli/call).

## No mundo real: fluxo de trabalho distribuído

Orquestrador local que usa agentes remotos especializados:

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

## Configuração

### Relay padrão (produção)

```python
# Uses wss://oo.openonion.ai/ws/announce by default
agent = connect("0x7a8f...")
```

### Relay local (desenvolvimento)

```python
# Connect to local relay server
agent = connect("0x7a8f...", relay_url="ws://localhost:8000/ws/announce")
```

### Conforme o ambiente

```python
import os

relay_url = os.getenv(
    "RELAY_URL",
    "wss://oo.openonion.ai/ws/announce"
)

agent = connect("0x7a8f...", relay_url=relay_url)
```

## Agentes locais e remotos

### Agente local

```python
from connectonion import Agent

agent = Agent("local",
    tools=[search, calculate])

result = agent.input("task")
```

- + Sem latência de rede
- + Funciona offline
- − Limitado a uma máquina
- − Sem compartilhamento

### Agente remoto

```python
from connectonion import connect

agent = connect("0x7a8f...")

result = agent.input("task")
```

- + Acesso de qualquer lugar
- + Compartilhado com a equipe
- − Latência de rede
- − Exige conexão

## Clientes TypeScript

O pacote npm `connectonion` oferece a mesma interface `connect()` para TypeScript e JavaScript:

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

### Conexão direta (agentes implantados)

```typescript
import { connect } from 'connectonion'

// Connect directly to a deployed agent (bypasses relay)
const agent = connect("my-agent", {
  directUrl: "https://my-agent.example.com"
})

const response = await agent.input("Hello!")
console.log(response.text)
```

## Streaming de eventos

Enquanto o agente trabalha, os eventos chegam em tempo real pela propriedade `ui`. Cada evento é um `ChatItem`:

| Tipo de evento | Descrição |
| --- | --- |
| user | Mensagem do usuário |
| agent | Texto da resposta do agente |
| thinking | Pensamento/raciocínio do LLM |
| tool_call | Execução de ferramenta com nome, argumentos e resultado |
| ask_user | O agente faz uma pergunta (com opções) |
| approval_needed | A ferramenta precisa da aprovação do usuário antes de rodar |
| plan_review | O agente apresenta um plano para revisão |

## Hook do React: useAgentForHuman()

Aplicações React devem usar `@connectonion/react`. Desde a versão 0.3.0, o pacote inclui a camada de conexão do navegador, o gerenciamento de estado e a persistência em localStorage. O React é a única dependência peer, então o núcleo TypeScript legado `connectonion` não é necessário:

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

**Persistência da sessão:** o hook salva automaticamente o estado da conversa em `localStorage` usando o sessionId. Ao atualizar a página, a conversa inteira é restaurada.

## Recursos interativos

Os agentes podem fazer perguntas, pedir aprovação para ferramentas perigosas e apresentar planos para revisão. Veja como lidar com cada caso:

### Perguntar ao usuário

O agente precisa de uma informação do usuário:

```typescript
// Agent sends: { type: 'ask_user', text: 'Which city?', options: ['Sydney', 'Tokyo'] }

// Respond with:
respond("Sydney")

// Or multiple selections:
respond(["Sydney", "Tokyo"])
```

### Aprovação de ferramentas

O agente quer executar uma ferramenta que precisa de permissão:

```typescript
// Agent sends: { type: 'approval_needed', tool: 'shell', arguments: { cmd: 'rm -rf /tmp' } }

// Approve once:
respondToApproval(true, 'once')

// Approve for entire session:
respondToApproval(true, 'session')

// Reject with feedback:
respondToApproval(false, 'once', 'reject_explain', 'Too dangerous')
```

### Revisão do plano

O agente apresenta um plano antes de executar:

```typescript
// Agent sends: { type: 'plan_review', plan_content: '1. Research\n2. Analyze\n3. Report' }

// Approve and continue:
respondToPlanReview("Looks good, proceed")

// Request changes:
respondToPlanReview("Skip step 2, go straight to report")
```

## Envio de arquivos

Todos os SDKs permitem enviar arquivos junto com os prompts. Os arquivos são codificados em base64 e enviados inline como data URLs.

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

### Como funciona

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

**Limites de arquivos:** por padrão, 10MB por arquivo e 10 arquivos por solicitação. Consulte os limites do agente via `GET /info` → `accepted_inputs.files`. No servidor, os arquivos são salvos em `.co/uploads/` e o agente os lê por meio de ferramentas. Veja [host()](/host) para os detalhes do lado do servidor.

## oo-chat: cliente de referência de código aberto

O [oo-chat](https://github.com/openonion/oo-chat) é um cliente de chat de código aberto em Next.js, feito com `@connectonion/react`. É um exemplo completo e funcional de como criar uma interface de chat para agentes do ConnectOnion.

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

### Como o oo-chat se conecta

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

Arquitetura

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

## Tudo pronto para usar agentes remotos?

Python, TypeScript ou React: conecte-se a qualquer agente com uma única chamada de função.

[Hospede seus agentes](/host) [Saiba mais sobre agentes](/agent)
