---
title: "원격 AI 에이전트에 연결하기 | ConnectOnion"
description: "어디에 있는 어떤 에이전트든 로컬처럼 사용하세요. 원격 에이전트에 연결하는, 인터페이스가 똑같은 프록시를 만듭니다."
heading: "에이전트에 연결하기"
lead: "어디에 있는 어떤 에이전트든 로컬처럼 사용하세요. 원격 에이전트에 연결하는, 인터페이스가 똑같은 프록시를 만듭니다."
source: "b6e0543b3aad"
anchors: ["60-second-quick-start","complete-example-two-terminals","terminal-1-host-an-agent","terminal-2-connect-and-use","common-patterns","1-connect-to-multiple-agents","2-retry-on-connection-failure","3-agent-pool-load-balancing","multi-turn-conversations","direct-tool-execution-remotecall","real-world-distributed-workflow","configuration","default-relay-production","local-relay-development","environment-based","local-vs-remote-agents","local-agent","remote-agent","typescript-clients","basic-usage","direct-connection-deployed-agents","streaming-events","react-hook-useagentforhuman","interactive-features","ask-user","tool-approval","plan-review","sending-files","python","typescript","react-useagentforhuman","fileattachment-type","how-it-works","oo-chat-open-source-reference-client","how-oo-chat-connects","ready-to-use-remote-agents"]
---

**왜 연결하나요?** 전문 에이전트를 어디서나 쓰고, 분산 워크플로를 만들고, 여러 머신으로 수평 확장할 수 있습니다.

## 60초 빠른 시작

함수 호출 한 번으로 원격 에이전트에 연결하세요.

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

방금 무슨 일이 일어났나요?

- **프록시 에이전트 생성** → 로컬 Agent 인스턴스처럼 동작합니다
- **릴레이에 연결** → `wss://oo.openonion.ai/ws/announce`의 WebSocket
- **INPUT 메시지 전송** → 원격 에이전트로 라우팅됩니다
- **OUTPUT 수신** → 결과를 돌려받았습니다

## 전체 예제: 터미널 두 개

### 터미널 1: 에이전트 호스팅하기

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

### 터미널 2: 연결해서 사용하기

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

## 자주 쓰는 패턴

### 1. 여러 에이전트에 연결하기

전문 원격 에이전트들로 워크플로를 만듭니다.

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

### 2. 연결 실패 시 재시도하기

네트워크 장애를 매끄럽게 처리합니다.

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

### 3. 에이전트 풀(부하 분산)

똑같은 에이전트 여러 개에 부하를 나눕니다.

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

## 여러 턴에 걸친 대화

원격 에이전트는 `input()`을 여러 번 호출해도 대화 상태를 유지합니다.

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

## 도구 직접 실행: remote.call()

`input(prompt)`는 원격 에이전트의 **LLM**에 작업을 보냅니다. LLM이 추론하고 도구를 고른 뒤, 작업 전체가 끝나면 결과가 돌아옵니다. 어떤 도구를 어떤 인자로 부를지 이미 정확히 알고 결과만 필요하다면 `call(tool, **args)`가 빠른 길입니다. 추론도, 세션도, 대화 기록도 없습니다.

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

결과는 `ExecResult`입니다. `.text`, `.status`(`"success"`/`"error"`), `.ok`, `.error`, `.duration_ms`, `.images`가 들어 있습니다. 도구가 실패해도 예외를 일으키지 않습니다. 도구 안에서 난 크래시는 `status="error"`로 돌아오며, 이는 LLM 루프가 재시도를 위해 도구 오류를 알리는 방식과 같습니다.

**원격의 허용 목록으로 통제됩니다.** `call()`로 실행할 수 있는 것은 원격의 `.co/host.yaml`에 있는 `permissions:` 허용 목록이 정하며, 원격 에이전트의 LLM 승인 절차도 같은 목록을 씁니다. 목록은 하나이고 어느 쪽에서든 의미가 같습니다. 목록에 없으면 → 오류 결과와 함께 거부되고 절대 실행되지 않습니다.

Python을 쓰지 않고 셸에서 실행하려면 `co call 0x3d40... co status`를 쓰세요. [co call](/cli/call)을 참고하세요.

## 실제 사례: 분산 워크플로

로컬 오케스트레이터가 전문 원격 에이전트들을 사용하는 예입니다.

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

## 설정

### 기본 릴레이(프로덕션)

```python
# Uses wss://oo.openonion.ai/ws/announce by default
agent = connect("0x7a8f...")
```

### 로컬 릴레이(개발)

```python
# Connect to local relay server
agent = connect("0x7a8f...", relay_url="ws://localhost:8000/ws/announce")
```

### 환경에 따라 설정하기

```python
import os

relay_url = os.getenv(
    "RELAY_URL",
    "wss://oo.openonion.ai/ws/announce"
)

agent = connect("0x7a8f...", relay_url=relay_url)
```

## 로컬 에이전트와 원격 에이전트 비교

### 로컬 에이전트

```python
from connectonion import Agent

agent = Agent("local",
    tools=[search, calculate])

result = agent.input("task")
```

- + 네트워크 지연 없음
- + 오프라인에서 동작
- − 머신 한 대로 제한됨
- − 공유할 수 없음

### 원격 에이전트

```python
from connectonion import connect

agent = connect("0x7a8f...")

result = agent.input("task")
```

- + 어디서나 접근 가능
- + 팀 전체가 공유
- − 네트워크 지연
- − 네트워크 연결 필요

## TypeScript 클라이언트

npm 패키지 `connectonion`은 TypeScript와 JavaScript에도 똑같은 `connect()` 인터페이스를 제공합니다.

```bash
npm install connectonion
```

### 기본 사용법

```typescript
import { connect } from 'connectonion'

// Connect to a hosted agent
const agent = connect("0x3d4017c3e843...")

// Send a message and get a response
const response = await agent.input("What is Python?")
console.log(response.text)
```

### 직접 연결(배포된 에이전트)

```typescript
import { connect } from 'connectonion'

// Connect directly to a deployed agent (bypasses relay)
const agent = connect("my-agent", {
  directUrl: "https://my-agent.example.com"
})

const response = await agent.input("Hello!")
console.log(response.text)
```

## 이벤트 스트리밍

에이전트가 일하는 동안 `ui` 속성을 통해 이벤트가 실시간으로 스트리밍됩니다. 각 이벤트는 `ChatItem`입니다.

| 이벤트 유형 | 설명 |
| --- | --- |
| user | 사용자 메시지 |
| agent | 에이전트 응답 텍스트 |
| thinking | LLM의 사고/추론 |
| tool_call | 이름, 인자, 결과가 담긴 도구 실행 |
| ask_user | 에이전트가 하는 질문(선택지 포함) |
| approval_needed | 도구를 실행하기 전에 사용자 승인이 필요함 |
| plan_review | 에이전트가 검토를 받으려고 제시하는 계획 |

## React 훅: useAgentForHuman()

React 애플리케이션은 `@connectonion/react`를 쓰세요. 버전 0.3.0부터 브라우저 연결 계층, 상태 관리, localStorage 저장이 포함되어 있습니다. 피어 의존성은 React뿐이므로 기존 `connectonion` TypeScript 코어는 필요 없습니다.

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

**세션 유지:** 이 훅은 sessionId를 사용해 대화 상태를 `localStorage`에 자동으로 저장합니다. 페이지를 새로 고쳐도 대화 전체가 복원됩니다.

## 대화형 기능

에이전트는 질문을 하고, 위험한 도구의 승인을 요청하고, 계획을 제시해 검토를 받을 수 있습니다. 각각 처리하는 방법은 다음과 같습니다.

### 사용자에게 질문하기

에이전트가 사용자에게서 정보를 얻어야 할 때:

```typescript
// Agent sends: { type: 'ask_user', text: 'Which city?', options: ['Sydney', 'Tokyo'] }

// Respond with:
respond("Sydney")

// Or multiple selections:
respond(["Sydney", "Tokyo"])
```

### 도구 승인

에이전트가 권한이 필요한 도구를 실행하려고 할 때:

```typescript
// Agent sends: { type: 'approval_needed', tool: 'shell', arguments: { cmd: 'rm -rf /tmp' } }

// Approve once:
respondToApproval(true, 'once')

// Approve for entire session:
respondToApproval(true, 'session')

// Reject with feedback:
respondToApproval(false, 'once', 'reject_explain', 'Too dangerous')
```

### 계획 검토

에이전트가 실행하기 전에 계획을 제시할 때:

```typescript
// Agent sends: { type: 'plan_review', plan_content: '1. Research\n2. Analyze\n3. Report' }

// Approve and continue:
respondToPlanReview("Looks good, proceed")

// Request changes:
respondToPlanReview("Skip step 2, go straight to report")
```

## 파일 보내기

모든 SDK가 프롬프트와 함께 파일을 보내는 기능을 지원합니다. 파일은 base64로 인코딩되어 data URL로 메시지 안에 담겨 전송됩니다.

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

### React(useAgentForHuman)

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

### FileAttachment 타입

```typescript
interface FileAttachment {
  name: string      // Filename (e.g. "report.pdf")
  type: string      // MIME type (e.g. "application/pdf")
  size: number      // File size in bytes
  dataUrl: string   // Base64 data URL: "data:<mime>;base64,..."
}
```

### 동작 방식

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

**파일 제한:** 기본값은 파일당 10MB, 요청당 파일 10개입니다. 에이전트의 제한은 `GET /info` → `accepted_inputs.files`에서 확인하세요. 서버에서는 파일이 `.co/uploads/`에 저장되고 에이전트가 도구로 읽습니다. 서버 쪽 세부 사항은 [host()](/host)를 참고하세요.

## oo-chat: 오픈소스 참고용 클라이언트

[oo-chat](https://github.com/openonion/oo-chat)은 `@connectonion/react`로 만든 오픈소스 Next.js 채팅 클라이언트입니다. ConnectOnion 에이전트용 채팅 UI를 만드는 방법을 보여 주는, 완전히 동작하는 예제입니다.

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

### oo-chat이 연결하는 방식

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

아키텍처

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

## 원격 에이전트를 쓸 준비가 되셨나요?

Python, TypeScript, React 중 무엇을 쓰든 함수 호출 한 번으로 어떤 에이전트에든 연결할 수 있습니다.

[에이전트 호스팅하기](/host) [에이전트 알아보기](/agent)
