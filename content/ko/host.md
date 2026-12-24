---
title: "HTTP와 WebSocket으로 Python AI 에이전트 호스팅하기 | ConnectOnion"
description: "host()를 호출하면 별도의 네트워크 서비스를 만들지 않고도 로컬 에이전트를 HTTP, WebSocket, P2P 릴레이로 공개할 수 있습니다."
heading: "host()"
lead: "에이전트를 네트워크에서 접근할 수 있게 만드세요. 함수 호출 한 번으로 HTTP, WebSocket, P2P 릴레이까지 됩니다."
source: "b74f14747047"
anchors: ["60-second-quick-start","what-you-get","worker-isolation","publish-your-own-http-routes","http-api","post-input-submit-a-task","multi-turn-conversations","sending-images-files","get-sessionssessionid-fetch-results","get-sessions-list-sessions","get-health-health-check","get-info-agent-info","websocket-api","connect-server","input-agent","output-agent","stream-agent","error-agent","trust-access-control","trust-levels","access-lists","natural-language-policy","configuration","all-parameters","development-vs-production","development","production","hostyaml-configuration","basic-setup","configuration-priority","agent-metadata","trust-levels-2","advanced-trust-configuration","access-control-lists","server-settings","file-upload-limits","image-processing","video-analysis","document-processing","complete-example","best-practices","api-reference","deployment","with-uvicorngunicorn","docker","docker-compose","systemd-service","ready-to-host-your-agents"]
---

**왜 host()인가요?** 로컬 에이전트를 네트워크 서비스로 바꿉니다. HTTP API, WebSocket, P2P 릴레이를 함수 호출 한 번으로 모두 제공합니다.

## 60초 빠른 시작

에이전트를 만들고 `host(agent)`를 호출하세요. 그게 전부입니다.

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

### 제공되는 것

- **HTTP API** → POST /input, GET /sessions, GET /health
- **WebSocket** → /ws에서 실시간 스트리밍
- **대화형 UI** → /docs에서 에이전트 테스트
- **P2P 릴레이** → 릴레이를 통해 어디서나 연결(끊기면 간격을 늘려 가며 자동 재연결)
- **실행 중 입력** → 에이전트가 일하는 동안에도 사용자가 메시지를 보낼 수 있습니다. 서버가 대기열에 넣고, 에이전트가 다음 반복 경계에서 가져갑니다
- **재연결 시 재생** → 클라이언트가 CONNECT에 `last_msg_id`를 넘기면 WS가 끊긴 동안 놓친 이벤트를 다시 받습니다

### 워커 격리

요청마다 에이전트의 **새로운 깊은 복사본**을 받습니다.

- 동시 요청 사이에 **공유 상태가 없습니다**
- **상태를 유지하는 도구도 올바르게 동작합니다**(브라우저, 파일 핸들)
- **완전히 격리됩니다.** 한 요청이 다른 요청에 영향을 줄 수 없습니다

## 나만의 HTTP 라우트 공개하기

LLM을 거치지 않고 피드와 H5 API를 제공하세요. 라우트 그룹을 쓰면 누가 접근할 수 있는지가 코드와 최종 URL 양쪽에 드러납니다.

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

| 그룹 | URL | 대상 |
| --- | --- | --- |
| http.public | /public/* | 누구나 |
| http.contacts | /contacts/* | 연락처, 허용 목록, 관리자 |
| http.admin | /admin/* | 관리자만 |

- **보안은 라우트 메타데이터로 정해집니다.** 접두사는 정책을 설명할 뿐이며, Connectonion은 문자열에서 권한을 추론하지 않습니다.
- 보호된 요청은 메서드, 경로, 쿼리, 본문 다이제스트, 타임스탬프, 요청 ID, 수신자를 묶어 서명합니다. 서명은 한 번만 쓸 수 있습니다.
- 브라우저 JavaScript에 관리자 개인 키를 넣지 마세요. 캘린더 클라이언트는 보통 서명 헤더를 추가할 수 없으므로 구독 피드에는 공개 URL을 써야 합니다.

## HTTP API

### POST /input - 작업 제출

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

### 여러 턴에 걸친 대화

응답에 담긴 `session`을 넘기면 대화를 이어 갈 수 있습니다.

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

### 이미지와 파일 보내기

HTTP와 WebSocket 모두 텍스트 프롬프트와 함께 이미지와 파일을 받습니다.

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

- **이미지**는 시각 콘텐츠로 LLM에 바로 전달됩니다(멀티모달).
- **파일**은 base64에서 디코딩되어 `.co/uploads/`에 저장되고, 에이전트가 `read_file` 같은 도구로 읽습니다.
- **제한:** 기본값은 파일당 10MB, 요청당 파일 10개입니다. `.co/host.yaml`이나 `host()` 매개변수로 설정하세요.

### GET /sessions/{session_id} - 결과 가져오기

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

### GET /sessions - 세션 목록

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

### GET /health - 상태 확인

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

### GET /info - 에이전트 정보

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

`accepted_inputs` 필드는 에이전트가 지원하는 입력 유형과 파일 크기 제한을 클라이언트에 알려 줍니다. `balance_usd`는 관리형 `co/*` 키로 실행되는 에이전트에만 포함되며, 자체 제공업체 API 키를 쓰는 에이전트에는 나오지 않습니다. 탐색을 위해 릴레이로 보내는 ANNOUNCE 프로필에도 공개됩니다.

## WebSocket API

스트리밍을 지원하는 실시간 통신:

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

#### CONNECT → 서버

인증하고 세션을 찾거나 만듭니다(새 세션과 이어 하기 모두 메시지 하나로)

#### INPUT → 에이전트

프롬프트를 보냅니다(CONNECT 이후)

#### OUTPUT ← 에이전트

최종 결과를 받습니다

#### STREAM ← 에이전트

스트리밍 조각

#### ERROR ← 에이전트

오류 메시지

## 신뢰와 접근 제어

누가 에이전트에 접근할 수 있는지 통제하세요.

### 신뢰 수준

```python
host(agent, trust="open")      # Accept all (development)
host(agent, trust="careful")   # Recommend signature (default)
host(agent, trust="strict")    # Require signature (production)
```

### 접근 목록

```python
host(agent,
    blacklist=["0xbad..."],   # Always reject
    whitelist=["0xgood..."]   # Always accept
)
```

### 자연어 정책

```python
host(agent, trust="""
I trust requests that:
- Come from known contacts with good history
- Have valid signatures
- Are on my whitelist OR from local network
""")
```

## 설정

### 전체 매개변수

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

### 개발과 프로덕션

#### 개발

```python
host(agent, reload=True, trust="open")
```

#### 프로덕션

```python
host(agent, workers=4, trust="strict")
```

## host.yaml 설정

코드 매개변수 대신 YAML 파일에 설정을 저장하세요. `co init`이나 `co create`가 만들어 줍니다.

### 기본 설정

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

### 설정 우선순위

설정은 다음 순서로 불러옵니다(우선순위가 높은 것부터).

1.**코드 매개변수** - `host(agent, port=9000)`

2.**설정 파일** - `.co/host.yaml`

### 에이전트 메타데이터

에이전트 탐색을 위해 `/info` 엔드포인트와 ANNOUNCE 메시지에서 사용합니다.

호스트는 릴레이에 연결할 때마다 첫 ANNOUNCE와 함께 표시용 프로필도 공개합니다. 이름, 도구, 모델, 그리고 **프로젝트 수준의 스킬만**(`.co/skills/`) 들어갑니다. `~/.co/skills`의 스킬과 내장 스킬은 머신 밖으로 나가지 않습니다. 릴레이는 이 프로필을 저장해 에이전트 레코드와 함께 제공하므로, 에이전트가 오프라인이어도 디렉터리에 이름과 스킬이 표시됩니다.

```yaml
# Natural language description
summary: I translate text between 100+ languages with cultural context

# 2-5 example prompts
examples:
  - "Translate 'hello' to Spanish"
  - "What language is '你好' in?"
  - "Translate this paragraph to French"
```

### 신뢰 수준

| 수준 | 동작 | 용도 |
| --- | --- | --- |
| open | 모든 요청 수락 | 개발 |
| careful | 서명을 권장하되 서명 없는 요청도 수락 | 스테이징/기본값 |
| strict | 유효한 서명 필수 | 프로덕션 |

```yaml
# Simple trust level
trust: careful  # "open", "careful", or "strict"
```

### 고급 신뢰 설정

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

모르는 상대의 CONNECT가 관문에 도달하면 호스트는 `ONBOARD_REQUIRED`를 보내고 그 CONNECT를 보관해 둡니다. `ONBOARD_SUBMIT`(초대 코드 또는 결제)이 확인되면 호스트가 그 CONNECT를 직접 완료하고 `CONNECTED`를 보냅니다. 클라이언트의 대기 중인 입력은 자동으로 재개됩니다. CONNECT를 두 번 보낼 필요도, 다시 보낼 필요도 없습니다. 전체 순서는 [프로토콜 페이지](/websocket-protocol)를 참고하세요.

### 접근 제어 목록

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

### 서버 설정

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

### 파일 업로드 제한

`/input` 엔드포인트와 `/ws` WebSocket의 파일 업로드 크기를 제어하세요.

```yaml
# Maximum file size in MB (default: 10)
# Good for screenshots, docs, images
max_file_size: 10

# Maximum number of files in one request (default: 10)
max_files_per_request: 10
```

#### 이미지 처리

```yaml
max_file_size: 5
max_files_per_request: 20
```

#### 영상 분석

```yaml
max_file_size: 500
max_files_per_request: 5
```

#### 문서 처리

```yaml
max_file_size: 10
max_files_per_request: 50
```

### 전체 예제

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

### 권장 사항

- **✓ 하세요:** `host.yaml`을 버전 관리에 커밋하세요
- **✗ 하지 마세요:** `host.yaml`에 시크릿을 넣지 마세요. 대신 `.env`를 쓰세요
- **✓ 하세요:** 간단하게 시작하고 필요할 때 복잡도를 더하세요
- **✗ 하지 마세요:** `whitelist.txt`나 `blacklist.txt`를 git에 커밋하지 마세요

## API 레퍼런스

| 매개변수 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| agent | Agent | 필수 | 호스팅할 에이전트 |
| trust | str \| Agent | "careful" | 신뢰 수준, 정책 또는 에이전트 |
| blacklist | list | None | 항상 거부할 주소 |
| whitelist | list | None | 항상 수락할 주소 |
| port | int | 8000 | HTTP 서버 포트 |
| workers | int | 1 | 워커 프로세스 수 |
| result_ttl | int | 86400 | 결과 보관 TTL(기본 24시간) |
| relay_url | str | production | P2P 릴레이 서버 URL |
| reload | bool | False | 코드가 바뀌면 자동으로 다시 로드 |

## 배포

### Uvicorn/Gunicorn 사용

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

### systemd 서비스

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

## 에이전트를 호스팅할 준비가 되셨나요?

`host(agent)`만 호출하면 에이전트가 온라인이 됩니다.

[에이전트에 연결하기](/connect) [에이전트 알아보기](/agent)
