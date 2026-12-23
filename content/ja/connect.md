---
title: "リモートの AI エージェントに接続する | ConnectOnion"
description: "どこにあるどのエージェントでも、手元にあるかのように使えます。リモートエージェントのプロキシを作り、同じインターフェースで操作する方法を説明します。"
heading: "エージェントに接続する"
lead: "どこにあるどのエージェントでも、手元にあるかのように使えます。リモートエージェントのプロキシを作れば、インターフェースは同じです。"
source: "b6e0543b3aad"
anchors: ["60-second-quick-start","complete-example-two-terminals","terminal-1-host-an-agent","terminal-2-connect-and-use","common-patterns","1-connect-to-multiple-agents","2-retry-on-connection-failure","3-agent-pool-load-balancing","multi-turn-conversations","direct-tool-execution-remotecall","real-world-distributed-workflow","configuration","default-relay-production","local-relay-development","environment-based","local-vs-remote-agents","local-agent","remote-agent","typescript-clients","basic-usage","direct-connection-deployed-agents","streaming-events","react-hook-useagentforhuman","interactive-features","ask-user","tool-approval","plan-review","sending-files","python","typescript","react-useagentforhuman","fileattachment-type","how-it-works","oo-chat-open-source-reference-client","how-oo-chat-connects","ready-to-use-remote-agents"]
---

**なぜ接続するのか？** 専門のエージェントにどこからでもアクセスし、分散ワークフローを組み、複数のマシンに水平スケールできます。

## 60 秒クイックスタート

関数を 1 回呼び出すだけで、リモートエージェントに接続できます。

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

何が起きたのか

- **プロキシのエージェントを作成** → ローカルの Agent インスタンスと同じように振る舞います
- **リレーに接続** → `wss://oo.openonion.ai/ws/announce` に WebSocket で接続します
- **INPUT メッセージを送信** → リモートエージェントに転送されます
- **OUTPUT を受信** → 結果が戻ってきます

## 完全な例：2 つのターミナル

### ターミナル 1：エージェントをホストする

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

### ターミナル 2：接続して使う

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

## よくあるパターン

### 1. 複数のエージェントに接続する

専門のリモートエージェントを組み合わせてワークフローを作ります。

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

### 2. 接続に失敗したら再試行する

ネットワーク障害に適切に対処します。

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

### 3. エージェントプール（負荷分散）

同じ構成の複数のエージェントに負荷を分散します。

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

## 複数ターンの会話

リモートエージェントは、`input()` を何度呼び出しても会話の状態を保ちます。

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

## ツールを直接実行する：remote.call()

`input(prompt)` は、リモートエージェントの **LLM** にタスクを送ります。LLM が考えてツールを選び、タスク全体が終わると戻ってきます。使うツールと引数がはっきりしていて、結果だけが欲しいときは、`call(tool, **args)` が近道です。推論もセッションも会話履歴もありません。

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

結果は `ExecResult` で、`.text`、`.status`（`"success"`/`"error"`）、`.ok`、`.error`、`.duration_ms`、`.images` を持ちます。ツールが失敗しても例外は発生しません。ツール内でクラッシュが起きると `status="error"` として返ります。LLM のループが再試行のためにツールのエラーを報告するのと同じ形です。

**リモート側の許可リストで制限されます。** `call()` で実行できるものを決めるのは、リモートの `.co/host.yaml` にある `permissions:` の許可リストです。リモート自身の LLM の承認フローが使うものと同じで、リストは 1 つ、意味もどちらでも同じです。リストにないものは拒否されてエラーの結果が返り、実行されることはありません。

Python を書かずにシェルから使うこともできます：`co call 0x3d40... co status`。詳しくは [co call](/cli/call) をご覧ください。

## 実践例：分散ワークフロー

ローカルのオーケストレーターが、専門のリモートエージェントを使う例です。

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

## 設定

### デフォルトのリレー（本番）

```python
# Uses wss://oo.openonion.ai/ws/announce by default
agent = connect("0x7a8f...")
```

### ローカルのリレー（開発）

```python
# Connect to local relay server
agent = connect("0x7a8f...", relay_url="ws://localhost:8000/ws/announce")
```

### 環境変数で切り替える

```python
import os

relay_url = os.getenv(
    "RELAY_URL",
    "wss://oo.openonion.ai/ws/announce"
)

agent = connect("0x7a8f...", relay_url=relay_url)
```

## ローカルとリモートのエージェントの比較

### ローカルエージェント

```python
from connectonion import Agent

agent = Agent("local",
    tools=[search, calculate])

result = agent.input("task")
```

- + ネットワークの遅延がない
- + オフラインで動く
- − 1 台のマシンに限られる
- − 共有できない

### リモートエージェント

```python
from connectonion import connect

agent = connect("0x7a8f...")

result = agent.input("task")
```

- + どこからでもアクセスできる
- + チームで共有できる
- − ネットワークの遅延がある
- − 接続が必要

## TypeScript クライアント

npm パッケージの `connectonion` では、TypeScript と JavaScript から同じ `connect()` インターフェースを使えます。

```bash
npm install connectonion
```

### 基本的な使い方

```typescript
import { connect } from 'connectonion'

// Connect to a hosted agent
const agent = connect("0x3d4017c3e843...")

// Send a message and get a response
const response = await agent.input("What is Python?")
console.log(response.text)
```

### 直接接続（デプロイ済みのエージェント）

```typescript
import { connect } from 'connectonion'

// Connect directly to a deployed agent (bypasses relay)
const agent = connect("my-agent", {
  directUrl: "https://my-agent.example.com"
})

const response = await agent.input("Hello!")
console.log(response.text)
```

## イベントのストリーミング

エージェントが動いている間、`ui` プロパティを通してイベントがリアルタイムに届きます。各イベントは `ChatItem` です。

| イベントの種類 | 説明 |
| --- | --- |
| user | ユーザーのメッセージ |
| agent | エージェントの応答テキスト |
| thinking | LLM の思考・推論 |
| tool_call | ツールの実行（名前、引数、結果） |
| ask_user | エージェントからの質問（選択肢付き） |
| approval_needed | ツールの実行前にユーザーの承認が必要 |
| plan_review | エージェントが計画を示し、確認を求める |

## React フック：useAgentForHuman()

React アプリでは `@connectonion/react` を使ってください。バージョン 0.3.0 からは、ブラウザの接続レイヤー、状態管理、localStorage への保存が含まれています。ピア依存は React だけなので、従来の TypeScript コアの `connectonion` は不要です。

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

**セッションの保存：** このフックは、sessionId を使って会話の状態を `localStorage` に自動で保存します。ページを再読み込みすると、会話全体が復元されます。

## 対話機能

エージェントは、質問する、危険なツールの承認を求める、計画を示して確認を求める、といったことができます。それぞれの扱い方を説明します。

### ユーザーへの質問

エージェントがユーザーの情報を必要としている場合：

```typescript
// Agent sends: { type: 'ask_user', text: 'Which city?', options: ['Sydney', 'Tokyo'] }

// Respond with:
respond("Sydney")

// Or multiple selections:
respond(["Sydney", "Tokyo"])
```

### ツールの承認

許可の必要なツールをエージェントが実行しようとしている場合：

```typescript
// Agent sends: { type: 'approval_needed', tool: 'shell', arguments: { cmd: 'rm -rf /tmp' } }

// Approve once:
respondToApproval(true, 'once')

// Approve for entire session:
respondToApproval(true, 'session')

// Reject with feedback:
respondToApproval(false, 'once', 'reject_explain', 'Too dangerous')
```

### 計画の確認

エージェントが実行前に計画を示す場合：

```typescript
// Agent sends: { type: 'plan_review', plan_content: '1. Research\n2. Analyze\n3. Report' }

// Approve and continue:
respondToPlanReview("Looks good, proceed")

// Request changes:
respondToPlanReview("Skip step 2, go straight to report")
```

## ファイルを送る

どの SDK でも、プロンプトと一緒にファイルを送れます。ファイルは base64 でエンコードされ、data URL としてインラインで送られます。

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

### React（useAgentForHuman）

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

### FileAttachment 型

```typescript
interface FileAttachment {
  name: string      // Filename (e.g. "report.pdf")
  type: string      // MIME type (e.g. "application/pdf")
  size: number      // File size in bytes
  dataUrl: string   // Base64 data URL: "data:<mime>;base64,..."
}
```

### 仕組み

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

**ファイルの制限：** デフォルトは 1 ファイル 10MB、1 リクエスト 10 ファイルまでです。エージェントの制限は `GET /info` → `accepted_inputs.files` で確認できます。サーバー側ではファイルが `.co/uploads/` に保存され、エージェントはツールを使って読み取ります。サーバー側の詳細は [host()](/host) をご覧ください。

## oo-chat：オープンソースのリファレンスクライアント

[oo-chat](https://github.com/openonion/oo-chat) は、`@connectonion/react` で作られたオープンソースの Next.js 製チャットクライアントです。ConnectOnion のエージェント向けチャット UI の作り方がわかる、実際に動く完全な例です。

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

### oo-chat の接続の流れ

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

アーキテクチャ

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

## リモートエージェントを使う準備はできましたか？

Python、TypeScript、React のどれでも、関数を 1 回呼び出すだけでどのエージェントにも接続できます。

[エージェントをホストする](/host) [エージェントについて学ぶ](/agent)
