---
title: "用 Python 让智能体发送邮件 | ConnectOnion"
description: "用智能体自己的邮箱发送邮件，失败可以追踪，重试不会重复发送。附 Python 示例和配置说明。"
heading: "发送邮件"
lead: "用智能体自己的邮箱发信，失败可追踪，重试也安全。"
source: "96ff9a8192cd"
anchors: ["usage","quick-debug","quick-start","core-concept","what-you-get","the-function-signature","examples","basic-notification","verification-code","status-update","html-content-automatic","your-email-address","check-your-email-address","email-activation-lifecycle","two-ways-to-activate","want-a-custom-name","return-values","success","failure","common-errors","using-with-an-agent","real-world-monitoring-example","complete-example","the-details","quotas","rate-limiting","content-types","from-address","behind-the-scenes","troubleshooting","check-the-effective-credential-source","check-for-errors","sent-mailbox-says-it-is-unavailable","philosophy"]
---

## 用法

方式一：直接导入

```python
from connectonion import send_email

agent = Agent("assistant", tools=[send_email])
```

方式二：复制后自行修改

```bash
co copy send_email
```

```python
from tools.send_email import send_email  # Your local copy
```

## 快速排查

先查看实际生效的凭据来源，再测试用户会走的同一条 CLI 路径：

```bash
# 1. Shows which project/global credential source wins, without printing secrets
co doctor

# 2. Test the managed agent mailbox
co email send your@email.com "Test" "It works"

# 3. Confirm the accepted send after the oo-api Sent endpoint is deployed
co email sent
```

如果发送超时或返回 5xx，请保留输出里的安全重试 key，重试时用 `--idempotency-key` 带上它。不要换一个新 key 重试：第一次请求可能已经被接受了。

## 快速开始

30 秒发出第一封邮件

一行代码就够了。

```python
from connectonion import send_email

send_email("alice@example.com", "Welcome!", "Thanks for joining us!")
```

运行它：

代码

```python
>>> send_email("alice@example.com", "Welcome!", "Thanks for joining us!")
```

结果

```
{'success': True, 'message_id': 'msg_123', 'from': '0x1234abcd@mail.openonion.ai'}
```

邮件发出去了，完成。

## 核心概念

### 你会得到：

- **简单的函数**：`send_email(to, subject, message)`
- **托管的凭据**：用 `co auth` 认证一次就行
- **自己的邮箱**：每个智能体都有专属地址
- **专业的投递**：信誉好，稳定可靠

### 函数签名

```python
def send_email(
    to: str,
    subject: str,
    message: str,
    idempotency_key: str | None = None,
) -> dict:
    """Send an email and return correlation data for safe retries."""
```

三个参数，没有别的。

## 示例

### 基本通知

代码

```python
send_email("user@example.com", "Order shipped", "Track it: ABC123")
```

结果

```
{'success': True, 'message_id': 'msg_124'}
```

### 验证码

代码

```python
send_email("bob@example.com", "Your code: 456789", "Verify your account")
```

结果

```
{'success': True, 'message_id': 'msg_125'}
```

### 状态更新

代码

```python
send_email("team@example.com", "Build passed", "All tests green")
```

结果

```
{'success': True, 'message_id': 'msg_126'}
```

### HTML 内容（自动识别）

代码

```python
send_email(
    "alice@example.com",
    "Weekly Report",
    "<h1>Progress</h1><p>3 features shipped!</p>"
)
```

结果

```
{'success': True, 'message_id': 'msg_127'}
```

## 你的邮箱地址

每个智能体都会自动得到一个邮箱地址：

0x1234abcd@mail.openonion.ai

- 由你的公钥生成（前 10 个字符）
- 专业域名，信誉良好
- 在 `co init` 时生成
- 用 `co auth` 激活

### 查看你的邮箱地址

用 `co doctor` 查看实际生效的是项目配置还是全局配置，不会打印凭据：

```bash
co doctor
# Reports the effective agent email and whether email is active
```

### 邮箱激活流程

- **已生成**：运行 `co init` 时创建邮箱地址
- **提示激活**：会询问你是否激活智能体的邮箱
- **已激活**：认证后邮箱的全部功能都可以使用

#### 两种激活方式：

方式一：立即激活（推荐）

```bash
co init
```

```
Agent email: 0x1234abcd@mail.openonion.ai (inactive) Your agent can send emails! Would you like to activate your agent's email now? [Y/n]: y Email activated! Your agent can now send emails.
```

方式二：以后再激活

```bash
co auth
```

### 想要自定义名称？

花 $0.99 升级成自定义邮箱：

- mybot@mail.openonion.ai
- ai-assistant@mail.openonion.ai
- support@mail.openonion.ai

## 返回值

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

### ✗ 失败

```python
{
    'success': False,
    'error': 'Request timed out. Retry with the same idempotency key.',
    'request_id': 'send-7f6c...',
    'idempotency_key': 'send-7f6c...'
}
```

### 常见错误：

- `"Rate limit exceeded"`：配额用完了
- `"Invalid email address"`：检查收件人地址
- `"Authentication failed"`：令牌已过期，请运行 `co auth`
- `"Email not activated"`：运行 `co auth` 激活

## 配合智能体使用

让你的智能体能够发送邮件：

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

### 真实的监控示例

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

## 完整示例

下面是一个贴近实际的例子，会发送不同类型的邮件：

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

## 细节

### 配额

- 免费版：每月 100 封邮件
- Plus 版：每月 10,000 封邮件
- Pro 版：每月 50,000 封邮件

### 频率限制

自动限流，防止滥用：

- 超出限制时返回错误
- 每月重置
- 不需要配置

### 内容类型

- 纯文本
  直接传一个字符串
- HTML
  根据标签自动识别
- 混合
  HTML，附带纯文本备用版本

### 发件地址

- 免费版：
  0x{key_prefix}@mail.openonion.ai
- 自定义名称：
  yourname@mail.openonion.ai

### 背后的实现

- 用 `co auth` 认证
- `co doctor` 会安全地报告凭据的优先级
- 使用 Resend API 投递
- 重复使用同一个 key 时，重试是幂等的
- 返回 Request ID，方便寻求支持和追踪
- 已配置 SPF/DKIM

## 故障排查

### 检查实际生效的凭据来源

```bash
co doctor
# Reports project/global precedence and email activation without exposing tokens
```

如果凭据缺失或过期，先运行 `co auth`，再重新运行 doctor。

### 检查错误

```python
result = send_email("test@example.com", "Test", "Testing")
if not result['success']:
    print(f"Error: {result['error']}")
    print(f"Request ID: {result['request_id']}")
    print(f"Safe retry key: {result['idempotency_key']}")
```

把 Request ID 提供给支持人员。只有重试完全相同的那封邮件时，才重复使用同一个幂等 key。

### 已发送邮箱提示不可用

发送邮件和列出已发送邮件是后端的两项独立能力。在分批上线期间，可能出现邮件发送成功，而 `co email sent` 提示它的接口还没部署的情况。

```bash
co email sent
# If unavailable, deploy the matching oo-api release before the client release.
```

## 设计理念

一个函数，一个用途：发送邮件

没有模板要学，没有配置文件，也没有复杂的 API。

只有 `send_email(to, subject, message)`。

让简单的事保持简单。
