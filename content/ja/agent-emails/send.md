---
title: "Python のエージェントからメールを送信する | ConnectOnion"
description: "エージェントのメールボックスからメールを送ります。失敗の原因を追跡でき、安全に再試行できます。ConnectOnion でのメール送信を、Python の例と設定方法とあわせて説明します。"
heading: "メールを送る"
lead: "エージェントのメールボックスからメールを送ります。失敗の原因を追跡でき、安全に再試行できます。"
source: "96ff9a8192cd"
anchors: ["usage","quick-debug","quick-start","core-concept","what-you-get","the-function-signature","examples","basic-notification","verification-code","status-update","html-content-automatic","your-email-address","check-your-email-address","email-activation-lifecycle","two-ways-to-activate","want-a-custom-name","return-values","success","failure","common-errors","using-with-an-agent","real-world-monitoring-example","complete-example","the-details","quotas","rate-limiting","content-types","from-address","behind-the-scenes","troubleshooting","check-the-effective-credential-source","check-for-errors","sent-mailbox-says-it-is-unavailable","philosophy"]
---

## 使い方

方法 1：そのままインポートする

```python
from connectonion import send_email

agent = Agent("assistant", tools=[send_email])
```

方法 2：コピーしてカスタマイズする

```bash
co copy send_email
```

```python
from tools.send_email import send_email  # Your local copy
```

## すばやくデバッグする

実際に使われている認証情報の取得元を確認し、ユーザーが実行するのと同じ CLI の経路を試します。

```bash
# 1. Shows which project/global credential source wins, without printing secrets
co doctor

# 2. Test the managed agent mailbox
co email send your@email.com "Test" "It works"

# 3. Confirm the accepted send after the oo-api Sent endpoint is deployed
co email sent
```

送信がタイムアウトしたり 5xx の応答が返ったりしたときは、表示された安全な再試行キーを控えておき、`--idempotency-key` に指定して使い回してください。新しいキーで再試行してはいけません。最初のリクエストがすでに受け付けられている可能性があります。

## クイックスタート

最初のメールまで 30 秒

1 行だけです。

```python
from connectonion import send_email

send_email("alice@example.com", "Welcome!", "Thanks for joining us!")
```

実行します。

コード

```python
>>> send_email("alice@example.com", "Welcome!", "Thanks for joining us!")
```

結果

```
{'success': True, 'message_id': 'msg_123', 'from': '0x1234abcd@mail.openonion.ai'}
```

メールが送信されました。これで完了です。

## 基本の考え方

### 使えるもの

- **シンプルな関数**：`send_email(to, subject, message)`
- **認証情報の管理**：`co auth` で一度認証するだけ
- **専用のメールアドレス**：エージェントごとに固有のアドレス
- **確実な配信**：評価の高い送信元と安定性

### 関数のシグネチャ

```python
def send_email(
    to: str,
    subject: str,
    message: str,
    idempotency_key: str | None = None,
) -> dict:
    """Send an email and return correlation data for safe retries."""
```

引数は 3 つ。それだけです。

## 例

### 基本的な通知

コード

```python
send_email("user@example.com", "Order shipped", "Track it: ABC123")
```

結果

```
{'success': True, 'message_id': 'msg_124'}
```

### 確認コード

コード

```python
send_email("bob@example.com", "Your code: 456789", "Verify your account")
```

結果

```
{'success': True, 'message_id': 'msg_125'}
```

### 状況の報告

コード

```python
send_email("team@example.com", "Build passed", "All tests green")
```

結果

```
{'success': True, 'message_id': 'msg_126'}
```

### HTML コンテンツ（自動判定）

コード

```python
send_email(
    "alice@example.com",
    "Weekly Report",
    "<h1>Progress</h1><p>3 features shipped!</p>"
)
```

結果

```
{'success': True, 'message_id': 'msg_127'}
```

## メールアドレス

どのエージェントにも、メールアドレスが自動で割り当てられます。

0x1234abcd@mail.openonion.ai

- 公開鍵の先頭 10 文字をもとに作成
- 評価の高い、信頼できるドメイン
- `co init` の実行時に生成
- `co auth` で有効化

### メールアドレスを確認する

`co doctor` を使うと、認証情報を表示せずに、実際に使われている取得元（プロジェクトかグローバルか）を確認できます。

```bash
co doctor
# Reports the effective agent email and whether email is active
```

### メールが有効になるまでの流れ

- **生成**：`co init` の実行時にメールアドレスが作られます
- **有効化の確認**：エージェントのメールを有効にするか尋ねられます
- **有効**：認証が済むと、メールのすべての機能が使えます

#### 有効にする方法は 2 つ

方法 1：すぐに有効にする（おすすめ）

```bash
co init
```

```
Agent email: 0x1234abcd@mail.openonion.ai (inactive) Your agent can send emails! Would you like to activate your agent's email now? [Y/n]: y Email activated! Your agent can now send emails.
```

方法 2：あとで有効にする

```bash
co auth
```

### 好きな名前を使いたいとき

$0.99 でカスタムのメールアドレスにアップグレードできます。

- mybot@mail.openonion.ai
- ai-assistant@mail.openonion.ai
- support@mail.openonion.ai

## 戻り値

### ✓ 成功

```python
{
    'success': True,
    'message_id': 'msg_123',
    'from': '0x1234abcd@mail.openonion.ai',
    'request_id': 'send-7f6c...',
    'idempotency_key': 'send-7f6c...'
}
```

### ✗ 失敗

```python
{
    'success': False,
    'error': 'Request timed out. Retry with the same idempotency key.',
    'request_id': 'send-7f6c...',
    'idempotency_key': 'send-7f6c...'
}
```

### よくあるエラー

- `"Rate limit exceeded"` - 送信枠の上限に達しました
- `"Invalid email address"` - 宛先を確認してください
- `"Authentication failed"` - トークンの期限切れです。`co auth` を実行してください
- `"Email not activated"` - `co auth` を実行して有効にしてください

## エージェントで使う

エージェントがメールを送れるようにします。

```python
from connectonion import Agent, send_email

# Create an agent with email capability
agent = Agent(
    "customer_support",
    tools=[send_email],
    system_prompt="You help users and send them email confirmations"
)

# The agent can now send emails autonomously
response = agent.input("Send a welcome email to alice@example.com")
# Agent sends: send_email("alice@example.com", "Welcome!", "Thanks for joining...")
```

### 実践的な監視の例

```python
from connectonion import Agent, send_email
import time

def check_system_status() -> dict:
    """Check if the system is running properly."""
    cpu_usage = 95  # Simulated high CPU
    return {"status": "warning", "cpu": cpu_usage}

# Create monitoring agent
monitor = Agent(
    "system_monitor",
    tools=[check_system_status, send_email],
    system_prompt="Monitor system health and alert admin@example.com if issues"
)

# Agent checks system and sends alerts
monitor.input("Check the system and alert if there are problems")
# Agent will:
# 1. Call check_system_status() 
# 2. See high CPU (95%)
# 3. Call send_email("admin@example.com", "Alert: High CPU", "CPU at 95%...")
```

## 完全な例

いろいろな種類のメールを送る実践的な例です。

```python
from connectonion import send_email

# Welcome email
result = send_email(
    "new_user@example.com",
    "Welcome to our platform!",
    "We're excited to have you. Check out our docs to get started."
)
print(f"Welcome email: {result['success']}")

# Alert notification
result = send_email(
    "admin@example.com",
    "🚨 High CPU usage detected",
    "Server CPU at 95% for the last 5 minutes"
)
print(f"Alert sent: {result['success']}")

# Daily report with HTML
result = send_email(
    "team@example.com",
    "Daily Summary",
    """
    <h2>Today's Metrics</h2>
    <ul>
        <li>Users: 1,234</li>
        <li>Revenue: $5,678</li>
        <li>Uptime: 99.9%</li>
    </ul>
    """
)
print(f"Report sent: {result['success']}")
```

## 詳細

### 送信枠

- Free プラン：月 100 通
- Plus プラン：月 10,000 通
- Pro プラン：月 50,000 通

### レート制限

自動のレート制限で不正利用を防ぎます。

- 上限を超えるとエラーを返す
- 毎月リセットされる
- 設定は不要

### コンテンツの種類

- プレーンテキスト
  文字列を渡すだけです
- HTML
  タグから自動で判定します
- 混在
  HTML に、プレーンテキストの代替版が付きます

### 送信元アドレス

- Free プラン：
  0x{key_prefix}@mail.openonion.ai
- カスタム名：
  yourname@mail.openonion.ai

### 内部の仕組み

- `co auth` で認証する
- `co doctor` が認証情報の優先順位を安全に表示する
- 配信には Resend API を使う
- 同じキーを使い回せば、再試行しても重複しない
- サポートや追跡に使える Request ID を返す
- SPF/DKIM は設定済み

## トラブルシューティング

### 実際に使われている認証情報の取得元を確認する

```bash
co doctor
# Reports project/global precedence and email activation without exposing tokens
```

認証情報がない、または期限切れなら、`co auth` を実行してから、もう一度 doctor を実行してください。

### エラーを確認する

```python
result = send_email("test@example.com", "Test", "Testing")
if not result['success']:
    print(f"Error: {result['error']}")
    print(f"Request ID: {result['request_id']}")
    print(f"Safe retry key: {result['idempotency_key']}")
```

サポートには Request ID を伝えてください。同じ冪等性キーを使い回すのは、まったく同じメールを再試行するときだけにしてください。

### 送信済みメールボックスが利用できないと表示される

メールの送信と送信済みメールの一覧は、バックエンドでは別の機能です。段階的に公開している間は、送信が成功しても、`co email sent` がエンドポイントはまだデプロイされていないと報告することがあります。

```bash
co email sent
# If unavailable, deploy the matching oo-api release before the client release.
```

## 設計思想

1 つの関数に 1 つの目的：メールを送る

覚えるテンプレートも、設定ファイルも、複雑な API もありません。

使うのは `send_email(to, subject, message)` だけです。

簡単なことは簡単なままに。
