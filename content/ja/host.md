---
title: "Python の AI エージェントを HTTP・WebSocket で公開 | ConnectOnion"
description: "host() を呼び出すだけで、手元のエージェントを HTTP、WebSocket、P2P リレーで公開できます。別のネットワークサービスを作る必要はありません。"
heading: "host()"
lead: "エージェントにネットワーク経由でアクセスできるようにします。関数を 1 回呼び出すだけで、HTTP、WebSocket、P2P リレーに対応します。"
source: "b74f14747047"
anchors: ["60-second-quick-start","what-you-get","worker-isolation","publish-your-own-http-routes","http-api","post-input-submit-a-task","multi-turn-conversations","sending-images-files","get-sessionssessionid-fetch-results","get-sessions-list-sessions","get-health-health-check","get-info-agent-info","websocket-api","connect-server","input-agent","output-agent","stream-agent","error-agent","trust-access-control","trust-levels","access-lists","natural-language-policy","configuration","all-parameters","development-vs-production","development","production","hostyaml-configuration","basic-setup","configuration-priority","agent-metadata","trust-levels-2","advanced-trust-configuration","access-control-lists","server-settings","file-upload-limits","image-processing","video-analysis","document-processing","complete-example","best-practices","api-reference","deployment","with-uvicorngunicorn","docker","docker-compose","systemd-service","ready-to-host-your-agents"]
---

**なぜ host() なのか？** 手元のエージェントをネットワークサービスに変えられます。HTTP API、WebSocket、P2P リレーのすべてが、関数を 1 回呼び出すだけで使えます。

## 60 秒クイックスタート

エージェントを作って `host(agent)` を呼び出します。これだけです。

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

### 使えるようになるもの

- **HTTP API** → POST /input、GET /sessions、GET /health
- **WebSocket** → /ws でリアルタイムのストリーミング
- **対話式 UI** → /docs でエージェントを試せる
- **P2P リレー** → リレー経由でどこからでも接続できる（切断時は間隔を空けながら自動で再接続）
- **実行中の入力** → エージェントの作業中でもユーザーはメッセージを送れる。サーバーがキューに入れ、エージェントは次のイテレーションの区切りで受け取る
- **再接続時の再送** → クライアントが CONNECT で `last_msg_id` を渡すと、WebSocket の切断中に逃したイベントを受け取れる

### ワーカーの分離

リクエストごとに、エージェントの**新しいディープコピー**が作られます。

- 同時に処理するリクエストの間で**状態を共有しない**
- **状態を持つツールが正しく動く**（ブラウザ、ファイルハンドル）
- **完全に分離される**：あるリクエストが別のリクエストに影響することはない

## 独自の HTTP ルートを公開する

LLM を経由せずに、フィードや H5 の API を提供できます。ルートのグループを見れば、コードでも最終的な URL でも、誰に公開しているのかがわかります。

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

| グループ | URL | 公開範囲 |
| --- | --- | --- |
| http.public | /public/* | 誰でも |
| http.contacts | /contacts/* | 連絡先、許可リスト、管理者 |
| http.admin | /admin/* | 管理者のみ |

- **セキュリティはルートのメタデータで決まります。** プレフィックスはポリシーを説明するもので、Connectonion が文字列から権限を推測することはありません。
- 保護されたリクエストの署名には、メソッド、パス、クエリ、本文のダイジェスト、タイムスタンプ、リクエスト ID、宛先が結び付けられます。署名は 1 回しか使えません。
- 管理者の秘密鍵をブラウザの JavaScript に埋め込まないでください。カレンダーのクライアントは通常、署名ヘッダーを付けられないので、購読用のフィードには public の URL を使ってください。

## HTTP API

### POST /input - タスクを送る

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

### 複数ターンの会話

続けるには、レスポンスの `session` を渡します。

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

### 画像とファイルを送る

HTTP でも WebSocket でも、テキストのプロンプトと一緒に画像やファイルを送れます。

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

- **画像**は、視覚的なコンテンツとして LLM に直接渡されます（マルチモーダル）。
- **ファイル**は base64 からデコードされて `.co/uploads/` に保存され、エージェントが `read_file` などのツールで読み取ります。
- **制限：** デフォルトは 1 ファイル 10MB、1 リクエスト 10 ファイルまでです。`.co/host.yaml` または `host()` の引数で設定できます。

### GET /sessions/{session_id} - 結果を取得する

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

### GET /sessions - セッションを一覧にする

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

### GET /health - ヘルスチェック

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

### GET /info - エージェントの情報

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

`accepted_inputs` フィールドは、エージェントが対応する入力の種類とファイルサイズの制限をクライアントに伝えます。`balance_usd` が含まれるのは、マネージドの `co/*` キーで動くエージェントだけです。プロバイダーの API キーを自分で用意しているエージェントでは省略されます。この情報は、検出のためにリレーへ送る ANNOUNCE のプロフィールでも公開されます。

## WebSocket API

ストリーミングに対応したリアルタイム通信です。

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

#### CONNECT → サーバー

認証し、セッションを探すか新しく作ります（新規でも再開でも、メッセージは 1 つ）

#### INPUT → エージェント

プロンプトを送ります（CONNECT の後）

#### OUTPUT ← エージェント

最終結果を受け取ります

#### STREAM ← エージェント

ストリーミングのチャンク

#### ERROR ← エージェント

エラーメッセージ

## 信頼とアクセス制御

誰がエージェントにアクセスできるかを制御します。

### 信頼レベル

```python
host(agent, trust="open")      # Accept all (development)
host(agent, trust="careful")   # Recommend signature (default)
host(agent, trust="strict")    # Require signature (production)
```

### アクセスリスト

```python
host(agent,
    blacklist=["0xbad..."],   # Always reject
    whitelist=["0xgood..."]   # Always accept
)
```

### 自然な文章で書くポリシー

```python
host(agent, trust="""
I trust requests that:
- Come from known contacts with good history
- Have valid signatures
- Are on my whitelist OR from local network
""")
```

## 設定

### すべてのパラメーター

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

### 開発環境と本番環境

#### 開発環境

```python
host(agent, reload=True, trust="open")
```

#### 本番環境

```python
host(agent, workers=4, trust="strict")
```

## host.yaml による設定

コードの引数の代わりに、YAML ファイルに設定を保存できます。このファイルは `co init` または `co create` で生成されます。

### 基本の設定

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

### 設定の優先順位

設定は次の順に読み込まれます（優先順位の高い順）。

1.**コードの引数** - `host(agent, port=9000)`

2.**設定ファイル** - `.co/host.yaml`

### エージェントのメタデータ

`/info` エンドポイントと、エージェントの検出に使う ANNOUNCE メッセージで使われます。

リレーに接続するたびに、ホストは最初の ANNOUNCE で表示用のプロフィールも公開します。内容は、名前、ツール、モデル、そして**プロジェクト単位のスキルだけ**（`.co/skills/`）です。`~/.co/skills` のスキルと組み込みスキルがマシンの外に出ることはありません。リレーはこのプロフィールを保存し、エージェントのレコードと一緒に配信するので、エージェントがオフラインでも、ディレクトリには名前とスキルが表示されます。

```yaml
# Natural language description
summary: I translate text between 100+ languages with cultural context

# 2-5 example prompts
examples:
  - "Translate 'hello' to Spanish"
  - "What language is '你好' in?"
  - "Translate this paragraph to French"
```

### 信頼レベル

| レベル | 動作 | 用途 |
| --- | --- | --- |
| open | すべてのリクエストを受け入れる | 開発 |
| careful | 署名を推奨し、署名なしも受け入れる | ステージング・デフォルト |
| strict | 有効な署名を必須にする | 本番 |

```yaml
# Simple trust level
trust: careful  # "open", "careful", or "strict"
```

### 高度な信頼設定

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

知らない相手の CONNECT が届くと、ホストは `ONBOARD_REQUIRED` を送り、その CONNECT を保留します。`ONBOARD_SUBMIT`（招待コードまたは支払い）が確認されると、ホストが自分でその CONNECT を完了し、`CONNECTED` を送ります。クライアントの保留中の入力は自動で再開されます。CONNECT をやり直したり、送り直したりする必要はありません。全体の流れは[プロトコルのページ](/websocket-protocol)をご覧ください。

### アクセス制御リスト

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

### サーバーの設定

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

### ファイルアップロードの制限

`/input` エンドポイントと `/ws` WebSocket で受け付けるファイルのサイズを制御します。

```yaml
# Maximum file size in MB (default: 10)
# Good for screenshots, docs, images
max_file_size: 10

# Maximum number of files in one request (default: 10)
max_files_per_request: 10
```

#### 画像処理

```yaml
max_file_size: 5
max_files_per_request: 20
```

#### 動画の分析

```yaml
max_file_size: 500
max_files_per_request: 5
```

#### 文書の処理

```yaml
max_file_size: 10
max_files_per_request: 50
```

### 完全な例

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

### ベストプラクティス

- **✓ する：** `host.yaml` をバージョン管理にコミットする
- **✗ しない：** `host.yaml` にシークレットを書く。代わりに `.env` を使う
- **✓ する：** シンプルに始め、必要に応じて複雑にする
- **✗ しない：** `whitelist.txt` や `blacklist.txt` を git にコミットする

## API リファレンス

| パラメーター | 型 | デフォルト | 説明 |
| --- | --- | --- | --- |
| agent | Agent | 必須 | ホストするエージェント |
| trust | str \| Agent | "careful" | 信頼レベル、ポリシー、またはエージェント |
| blacklist | list | None | 常に拒否するアドレス |
| whitelist | list | None | 常に受け入れるアドレス |
| port | int | 8000 | HTTP サーバーのポート |
| workers | int | 1 | ワーカープロセスの数 |
| result_ttl | int | 86400 | 結果の保存期間（TTL、デフォルトは 24 時間） |
| relay_url | str | 本番用 | P2P リレーサーバーの URL |
| reload | bool | False | コードの変更時に自動で再読み込みする |

## デプロイ

### Uvicorn/Gunicorn を使う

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

### systemd サービス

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

## エージェントをホストする準備はできましたか？

`host(agent)` を呼び出すだけで、エージェントが公開されます。

[エージェントに接続する](/connect) [エージェントについて学ぶ](/agent)
