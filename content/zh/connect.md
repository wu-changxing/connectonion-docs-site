---
title: "连接远程 AI 智能体：connect() 用法 | ConnectOnion"
description: "不管智能体在哪里，用起来都像在本地。为远程智能体创建一个代理，接口完全相同。"
heading: "连接智能体"
lead: "不管智能体在哪里，用起来都像在本地。为远程智能体创建一个代理，接口完全相同。"
source: "b6e0543b3aad"
anchors: ["60-second-quick-start","complete-example-two-terminals","terminal-1-host-an-agent","terminal-2-connect-and-use","common-patterns","1-connect-to-multiple-agents","2-retry-on-connection-failure","3-agent-pool-load-balancing","multi-turn-conversations","direct-tool-execution-remotecall","real-world-distributed-workflow","configuration","default-relay-production","local-relay-development","environment-based","local-vs-remote-agents","local-agent","remote-agent","typescript-clients","basic-usage","direct-connection-deployed-agents","streaming-events","react-hook-useagentforhuman","interactive-features","ask-user","tool-approval","plan-review","sending-files","python","typescript","react-useagentforhuman","fileattachment-type","how-it-works","oo-chat-open-source-reference-client","how-oo-chat-connects","ready-to-use-remote-agents"]
---

**为什么要连接**？在任何地方使用专门的智能体，搭建分布式流程，在多台机器上横向扩展。

## 60 秒快速开始

一次函数调用就能连上远程智能体：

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

刚才发生了什么？

- **创建代理智能体** → 用起来就像本地的 Agent 实例
- **连接中继** → WebSocket 地址是 `wss://oo.openonion.ai/ws/announce`
- **发送 INPUT 消息** → 转发给远程智能体
- **收到 OUTPUT** → 拿回结果

## 完整示例：两个终端

### 终端 1：托管一个智能体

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

### 终端 2：连接并使用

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

## 常见模式

### 1. 连接多个智能体

用各有专长的远程智能体搭建流程：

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

### 2. 连接失败时重试

妥善处理网络故障：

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

### 3. 智能体池（负载均衡）

把负载分摊到多个相同的智能体上：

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

## 多轮对话

多次调用 `input()` 时，远程智能体会保持对话状态：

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

## 直接执行工具：remote.call()

`input(prompt)` 把任务发给远程智能体的 **LLM**，由它推理、选择工具，等整个任务完成后再返回。如果你已经知道要用哪个工具和哪些参数，只想拿到结果，`call(tool, **args)` 就是捷径：没有推理，没有会话，也没有对话历史。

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

结果是一个 `ExecResult`，包含 `.text`、`.status`（`"success"`/`"error"`）、`.ok`、`.error`、`.duration_ms` 和 `.images`。工具失败时它从不抛出异常：工具内部崩溃会以 `status="error"` 返回，和 LLM 循环为了重试而报告工具错误的方式一样。

**受远程端白名单限制**。哪些工具可以通过 `call()` 运行，由远程端 `.co/host.yaml` 里的 `permissions:` 白名单决定，它自己的 LLM 审批流程用的也是这一份：同一个列表，两种方式含义相同。不在列表里的会被拒绝，返回错误结果，绝不会执行。

不写 Python，直接在 shell 里用：`co call 0x3d40... co status`，见 [co call](/cli/call)。

## 实际案例：分布式流程

本地编排器调用各有专长的远程智能体：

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

## 配置

### 默认中继（生产环境）

```python
# Uses wss://oo.openonion.ai/ws/announce by default
agent = connect("0x7a8f...")
```

### 本地中继（开发环境）

```python
# Connect to local relay server
agent = connect("0x7a8f...", relay_url="ws://localhost:8000/ws/announce")
```

### 按环境配置

```python
import os

relay_url = os.getenv(
    "RELAY_URL",
    "wss://oo.openonion.ai/ws/announce"
)

agent = connect("0x7a8f...", relay_url=relay_url)
```

## 本地智能体与远程智能体对比

### 本地智能体

```python
from connectonion import Agent

agent = Agent("local",
    tools=[search, calculate])

result = agent.input("task")
```

- + 没有网络延迟
- + 可以离线使用
- − 只限一台机器
- − 不能共享

### 远程智能体

```python
from connectonion import connect

agent = connect("0x7a8f...")

result = agent.input("task")
```

- + 在任何地方都能访问
- + 可以团队共享
- − 有网络延迟
- − 需要联网

## TypeScript 客户端

npm 包 `connectonion` 为 TypeScript 和 JavaScript 提供了同样的 `connect()` 接口：

```bash
npm install connectonion
```

### 基本用法

```typescript
import { connect } from 'connectonion'

// Connect to a hosted agent
const agent = connect("0x3d4017c3e843...")

// Send a message and get a response
const response = await agent.input("What is Python?")
console.log(response.text)
```

### 直接连接（已部署的智能体）

```typescript
import { connect } from 'connectonion'

// Connect directly to a deployed agent (bypasses relay)
const agent = connect("my-agent", {
  directUrl: "https://my-agent.example.com"
})

const response = await agent.input("Hello!")
console.log(response.text)
```

## 流式事件

智能体工作时，事件会通过 `ui` 属性实时推送。每个事件都是一个 `ChatItem`：

| 事件类型 | 说明 |
| --- | --- |
| user | 用户消息 |
| agent | 智能体的回复文本 |
| thinking | LLM 的思考/推理 |
| tool_call | 工具执行，包含名称、参数和结果 |
| ask_user | 智能体向用户提问（带选项） |
| approval_needed | 工具运行前需要用户批准 |
| plan_review | 智能体提交计划供审阅 |

## React Hook：useAgentForHuman()

React 应用应该使用 `@connectonion/react`。从 0.3.0 版开始，它自带浏览器连接层、状态管理和 localStorage 持久化；唯一的 peer dependency 是 React，所以不需要旧的 `connectonion` TypeScript 核心包：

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

**会话持久化**：这个 hook 会用 sessionId 自动把对话状态保存到 `localStorage`。刷新页面后，完整对话会恢复。

## 交互功能

智能体可以提问、为危险工具请求批准，也可以提交计划供审阅。下面是各种情况的处理方法：

### 向用户提问

智能体需要用户提供信息：

```typescript
// Agent sends: { type: 'ask_user', text: 'Which city?', options: ['Sydney', 'Tokyo'] }

// Respond with:
respond("Sydney")

// Or multiple selections:
respond(["Sydney", "Tokyo"])
```

### 工具审批

智能体想运行一个需要许可的工具：

```typescript
// Agent sends: { type: 'approval_needed', tool: 'shell', arguments: { cmd: 'rm -rf /tmp' } }

// Approve once:
respondToApproval(true, 'once')

// Approve for entire session:
respondToApproval(true, 'session')

// Reject with feedback:
respondToApproval(false, 'once', 'reject_explain', 'Too dangerous')
```

### 计划审阅

智能体在执行前先提交计划：

```typescript
// Agent sends: { type: 'plan_review', plan_content: '1. Research\n2. Analyze\n3. Report' }

// Approve and continue:
respondToPlanReview("Looks good, proceed")

// Request changes:
respondToPlanReview("Skip step 2, go straight to report")
```

## 发送文件

所有 SDK 都支持随提示词一起发送文件。文件用 base64 编码，以 data URL 的形式内联发送。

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

### FileAttachment 类型

```typescript
interface FileAttachment {
  name: string      // Filename (e.g. "report.pdf")
  type: string      // MIME type (e.g. "application/pdf")
  size: number      // File size in bytes
  dataUrl: string   // Base64 data URL: "data:<mime>;base64,..."
}
```

### 工作原理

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

**文件限制**：默认每个文件 10MB，每次请求 10 个文件。智能体的具体限制可以通过 `GET /info` → `accepted_inputs.files` 查看。在服务端，文件保存到 `.co/uploads/`，智能体用工具读取。服务端的细节见 [host()](/host)。

## oo-chat：开源参考客户端

[oo-chat](https://github.com/openonion/oo-chat) 是基于 `@connectonion/react` 的开源 Next.js 聊天客户端，完整演示了怎么为 ConnectOnion 智能体做一个聊天界面。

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

### oo-chat 怎么连接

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

架构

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

## 准备好使用远程智能体了吗？

Python、TypeScript 或 React，一次函数调用就能连上任何智能体。

[托管你的智能体](/host) [了解智能体](/agent)
