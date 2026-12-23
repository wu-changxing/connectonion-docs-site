---
title: "用 HTTP 和 WebSocket 托管 Python AI 智能体 | ConnectOnion"
description: "调用 host()，就能通过 HTTP、WebSocket 和 P2P 中继对外提供本地智能体，不用另外搭建网络服务。"
heading: "host()"
lead: "让你的智能体可以通过网络访问。一次函数调用，就有 HTTP、WebSocket 和 P2P 中继。"
source: "b74f14747047"
anchors: ["60-second-quick-start","what-you-get","worker-isolation","publish-your-own-http-routes","http-api","post-input-submit-a-task","multi-turn-conversations","sending-images-files","get-sessionssessionid-fetch-results","get-sessions-list-sessions","get-health-health-check","get-info-agent-info","websocket-api","connect-server","input-agent","output-agent","stream-agent","error-agent","trust-access-control","trust-levels","access-lists","natural-language-policy","configuration","all-parameters","development-vs-production","development","production","hostyaml-configuration","basic-setup","configuration-priority","agent-metadata","trust-levels-2","advanced-trust-configuration","access-control-lists","server-settings","file-upload-limits","image-processing","video-analysis","document-processing","complete-example","best-practices","api-reference","deployment","with-uvicorngunicorn","docker","docker-compose","systemd-service","ready-to-host-your-agents"]
---

**为什么用 host()**？把本地智能体变成网络服务。HTTP API、WebSocket、P2P 中继，一次函数调用全都有。

## 60 秒快速开始

创建一个智能体，调用 `host(agent)`，就这么简单：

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

### 你会得到

- **HTTP API** → POST /input、GET /sessions、GET /health
- **WebSocket** → 在 /ws 实时流式传输
- **交互界面** → 在 /docs 测试你的智能体
- **P2P 中继** → 在任何地方通过中继连接（断线后按退避策略自动重连）
- **执行中途输入** → 智能体还在工作时，用户也能发消息；服务器会把消息排队，智能体在下一个迭代边界取走
- **重连补发** → 客户端在 CONNECT 里带上 `last_msg_id`，就能拿回 WS 断线期间错过的事件

### 工作进程隔离

每个请求都会得到智能体的一份**全新深拷贝**：

- 并发请求之间**没有共享状态**
- **有状态的工具能正常工作**（浏览器、文件句柄）
- **完全隔离**：一个请求不会影响另一个

## 发布你自己的 HTTP 路由

提供订阅源和 H5 API，不需要经过 LLM。用哪个路由组，在代码和最终 URL 里都能看出面向谁。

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

| 路由组 | URL | 面向 |
| --- | --- | --- |
| http.public | /public/* | 任何人 |
| http.contacts | /contacts/* | 联系人、白名单、管理员 |
| http.admin | /admin/* | 仅管理员 |

- **安全设置是路由的元数据**。前缀说明了策略，但 ConnectOnion 不会从字符串推断权限。
- 受保护的请求会绑定方法、路径、查询参数、请求体摘要、时间戳、请求 ID 和接收方。签名只能用一次。
- 不要把管理员私钥写进浏览器 JavaScript。日历客户端通常不能添加签名请求头，所以订阅源应该用公开 URL。

## HTTP API

### POST /input：提交任务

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

### 多轮对话

把响应里的 `session` 传回去，就能继续对话：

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

### 发送图片和文件

HTTP 和 WebSocket 都可以随文本提示词一起接收图片和文件：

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

- **图片**会作为视觉内容直接传给 LLM（多模态）。
- **文件**从 base64 解码后保存到 `.co/uploads/`，智能体再用 `read_file` 这类工具读取。
- **限制**：默认每个文件 10MB，每次请求 10 个文件。可以在 `.co/host.yaml` 里或通过 `host()` 的参数设置。

### GET /sessions/{session_id}：获取结果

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

### GET /sessions：列出会话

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

### GET /health：健康检查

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

### GET /info：智能体信息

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

`accepted_inputs` 字段告诉客户端智能体支持哪些输入类型，以及文件大小限制。只有使用托管 `co/*` key 的智能体才会带上 `balance_usd`；用自己的服务商 API key 的智能体不会有这个字段。它也会随 ANNOUNCE 资料发给中继，用于发现智能体。

## WebSocket API

支持流式传输的实时通信：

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

#### CONNECT → 服务器

认证，并查找或创建会话（新建和恢复用同一条消息）

#### INPUT → 智能体

发送提示词（在 CONNECT 之后）

#### OUTPUT ← 智能体

接收最终结果

#### STREAM ← 智能体

流式数据块

#### ERROR ← 智能体

错误消息

## 信任与访问控制

控制谁可以访问你的智能体：

### 信任级别

```python
host(agent, trust="open")      # Accept all (development)
host(agent, trust="careful")   # Recommend signature (default)
host(agent, trust="strict")    # Require signature (production)
```

### 访问列表

```python
host(agent,
    blacklist=["0xbad..."],   # Always reject
    whitelist=["0xgood..."]   # Always accept
)
```

### 自然语言策略

```python
host(agent, trust="""
I trust requests that:
- Come from known contacts with good history
- Have valid signatures
- Are on my whitelist OR from local network
""")
```

## 配置

### 全部参数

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

### 开发环境与生产环境

#### 开发

```python
host(agent, reload=True, trust="open")
```

#### 生产

```python
host(agent, workers=4, trust="strict")
```

## host.yaml 配置

把配置写进 YAML 文件，不用写成代码参数。这个文件由 `co init` 或 `co create` 生成。

### 基本设置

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

### 配置优先级

设置按以下顺序加载（优先级从高到低）：

1. **代码参数**：`host(agent, port=9000)`

2. **配置文件**：`.co/host.yaml`

### 智能体元数据

`/info` 接口和 ANNOUNCE 消息用它来发现智能体：

每次连接中继的第一条 ANNOUNCE 里，host 还会发布一份展示资料，包含名称、工具、模型，以及**仅限项目级的技能**（`.co/skills/`）。来自 `~/.co/skills` 的技能和内置技能绝不会离开这台机器。中继会保存这份资料，并和智能体记录一起提供，所以即使智能体离线，目录里也能显示名称和技能。

```yaml
# Natural language description
summary: I translate text between 100+ languages with cultural context

# 2-5 example prompts
examples:
  - "Translate 'hello' to Spanish"
  - "What language is '你好' in?"
  - "Translate this paragraph to French"
```

### 信任级别

| 级别 | 行为 | 适用场景 |
| --- | --- | --- |
| open | 接受所有请求 | 开发 |
| careful | 建议签名，也接受未签名的请求 | 预发布/默认 |
| strict | 必须有有效签名 | 生产 |

```yaml
# Simple trust level
trust: careful  # "open", "careful", or "strict"
```

### 高级信任配置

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

陌生人的 CONNECT 到达门口时，host 会发送 `ONBOARD_REQUIRED`，并把这个 CONNECT 暂存起来。`ONBOARD_SUBMIT`（邀请码或付款）验证通过后，host 会自己完成那个 CONNECT 并发送 `CONNECTED`，客户端等待中的输入会自动继续。不需要第二次 CONNECT，也不用重新发送。完整顺序见[协议页面](/websocket-protocol)。

### 访问控制列表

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

### 服务器设置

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

### 文件上传限制

控制 `/input` 接口和 `/ws` WebSocket 的上传文件大小：

```yaml
# Maximum file size in MB (default: 10)
# Good for screenshots, docs, images
max_file_size: 10

# Maximum number of files in one request (default: 10)
max_files_per_request: 10
```

#### 图片处理

```yaml
max_file_size: 5
max_files_per_request: 20
```

#### 视频分析

```yaml
max_file_size: 500
max_files_per_request: 5
```

#### 文档处理

```yaml
max_file_size: 10
max_files_per_request: 50
```

### 完整示例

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

### 最佳实践

- **✓ 要**：把 `host.yaml` 提交到版本控制
- **✗ 不要**：把密钥写进 `host.yaml`，请放在 `.env` 里
- **✓ 要**：从简单开始，需要时再增加复杂度
- **✗ 不要**：把 `whitelist.txt` 或 `blacklist.txt` 提交到 git

## API 参考

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| agent | Agent | 必填 | 要托管的智能体 |
| trust | str \| Agent | "careful" | 信任级别、策略或智能体 |
| blacklist | list | None | 始终拒绝的地址 |
| whitelist | list | None | 始终接受的地址 |
| port | int | 8000 | HTTP 服务器端口 |
| workers | int | 1 | 工作进程数量 |
| result_ttl | int | 86400 | 结果保存时间（默认 24 小时） |
| relay_url | str | production | P2P 中继服务器 URL |
| reload | bool | False | 代码变动时自动重新加载 |

## 部署

### 使用 Uvicorn/Gunicorn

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

### systemd 服务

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

## 准备好托管你的智能体了吗？

调用 `host(agent)`，你的智能体就上线了。

[连接智能体](/connect) [了解智能体](/agent)
