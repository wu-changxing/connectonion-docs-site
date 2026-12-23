---
title: "tool_approval 插件：网页审批危险工具 | ConnectOnion"
description: "通过 WebSocket，在网页上审批危险工具。附 Python 示例和配置说明，了解怎么在 ConnectOnion 里使用 tool_approval。"
heading: "tool_approval"
lead: "通过 WebSocket，在网页上审批危险工具"
source: "3bae4d0c8b78"
anchors: ["quick-start","lifecycle","rejection-modes","rejectsoft-skip","rejecthard-stop","tool-classification","safe-tools-no-approval","dangerous-tools-require-approval","unknown-tools","config-based-auto-approval","configuration-example","pattern-types","simple-tool-name","exact-bash-command","wildcard-bash-command","parameter-matching","priority-order","bash-command-chain-permissions","all-permitted","partial-permission","supported-syntax","security","client-protocol","server-sends","client-responds","approval-scopes","see-also","permissions-system","skills-plugin","shellapproval"]
---

## 快速开始

```python
from connectonion import Agent, bash
from connectonion.useful_plugins import tool_approval

agent = Agent("assistant", tools=[bash], plugins=[tool_approval])
agent.io = my_websocket_io  # Required for web mode

agent.input("Install dependencies")
# → Client receives: {"type": "approval_needed", "tool": "bash", "arguments": {"command": "npm install"}}
# → Client responds: {"approved": true, "scope": "session"}
# ✓ bash approved (session)
```

## 生命周期

```
User sends prompt
    ↓
Agent calls LLM
    ↓
LLM returns tool_calls batch: [bash("npm install"), write("config.json"), bash("npm build")]
    ↓
tool_executor iterates sequentially:
    ↓
┌─ Tool #1: bash("npm install")
│   before_each_tool fires → check_approval()
│   → Is it safe? No (bash is DANGEROUS)
│   → Already approved for session? No
│   → Send to client:
│       {
│         "type": "approval_needed",
│         "tool": "bash",
│         "arguments": {"command": "npm install"},
│         "batch_remaining": [
│           {"tool": "write", "arguments": "{...}"},
│           {"tool": "bash", "arguments": "{\"command\": \"npm build\"}"}
│         ]
│       }
│   → BLOCK — wait for client response
│   ↓
│   Client responds: {"approved": true, "scope": "session"}
│   → Execute bash("npm install")
│   → Save "bash" as session-approved
│
├─ Tool #2: write("config.json")
│   before_each_tool fires → check_approval()
│   → Is it safe? No (write is DANGEROUS)
│   → Send approval_needed (batch_remaining: [bash(...)])
│   → Client responds: {"approved": false, "mode": "reject_soft"}
│   → Skip this tool, continue to next
│
├─ Tool #3: bash("npm build")
│   before_each_tool fires → check_approval()
│   → bash is session-approved → skip approval, execute immediately
│
└─ Done. Return results to LLM.
```

## 拒绝模式

客户端拒绝一个工具时，`mode` 字段决定接下来会怎样：

### reject_soft（跳过）

跳过这个工具，智能体循环继续。LLM 会收到提示，去问用户更希望怎么做。

```json
{"approved": false, "mode": "reject_soft", "feedback": "Don't write that file"}
```

- 跳过当前工具（抛出 ValueError）
- 这一批里的下一个工具照常执行
- LLM 收到："User rejected tool 'write'. Feedback: Don't write that file\n\n[System reminder: Ask the user...]"

### reject_hard（停止）

跳过这个工具，**以及**这一批里剩下的所有工具。智能体循环停止，等待新的用户输入。

```json
{"approved": false, "mode": "reject_hard", "feedback": "Wrong approach entirely"}
```

- 跳过当前工具（抛出 ValueError）
- 在会话里设置 `stop_signal` 标记
- 这一批里剩下的所有工具都自动拒绝
- 智能体循环停止，LLM **不会**再得到一轮
- 用户必须发送新消息才能继续

没有提供 `mode` 时的默认模式：`reject_hard`

## 工具分类

### 安全工具（不需要批准）

从不修改状态的只读操作：

read, read_file, glob, grep, search list_files, get_file_info, task, load_guide enter_plan_mode, exit_plan_mode, write_plan task_output, ask_user

### 危险工具（需要批准）

可能修改文件或有副作用的操作：

bash, shell, run, run_in_dir write, edit, multi_edit run_background, kill_task send_email, post, delete, remove

### 未知工具

不在任何一个列表里的工具，会被当作安全工具（不需要批准）。

## 基于配置的自动批准

通过 `host.yaml` 配置，永久自动批准安全命令。配置权限永不过期，并适用于所有会话。

### 配置示例

```yaml
# .co/host.yaml
permissions:
  # Simple tool name - matches any call
  "read_file":
    allowed: true
    source: config
    reason: safe read operation
    expires:
      type: never

  # Exact bash command
  "Bash(git status)":
    allowed: true
    source: config
    reason: safe git read
    expires:
      type: never

  # Wildcard - matches command prefix
  "Bash(git diff *)":
    allowed: true
    source: config
    reason: safe git diff
    expires:
      type: never

  # Parameter matching - file pattern
  "write":
    allowed: true
    source: config
    reason: safe doc edits
    when:
      file_path: "*.md"
    expires:
      type: never
```

### 匹配类型

#### 简单工具名

匹配对该工具的任何调用

`"read_file"`

#### 精确的 Bash 命令

只匹配完全相同的命令

`"Bash(git status)"`

#### 通配的 Bash 命令

匹配命令前缀

`"Bash(git diff *)"`

#### 参数匹配

用 'when' 字段做细粒度控制

`when: {file_path: "*.md"}`

### 优先顺序

1. **安全工具**：始终批准（不在 DANGEROUS_TOOLS 里的任何工具）
2. **配置权限**：从 host.yaml 加载（`source: config`）
3. **技能权限**：临时，只在一轮内有效（`source: skill`）
4. **会话批准**：用户在本次会话里批准（`source: user`）
5. **运行时批准**：询问用户（以上都不匹配时）

## Bash 命令链的权限

用 **bashlex** 解析并验证命令链，**所有**命令都必须得到许可。

### 全部许可

```yaml
# Config:
permissions:
  "Bash(pwd)": {allowed: true}
  "Bash(ls *)": {allowed: true}

# Command:
pwd && ls -F

# Result: Auto-approved ⚡
```

### 部分许可

```yaml
# Config:
permissions:
  "Bash(pwd)": {allowed: true}
  # rm is NOT whitelisted

# Command:
pwd && rm -rf /

# Result: Requires approval ⚠️
```

### 支持的语法

| 语法 | 示例 | 提取的命令 |
| --- | --- | --- |
| `&&` | `pwd && ls` | `["pwd", "ls"]` |
| `\|\|` | `test -f file \|\| echo no` | `["test", "echo"]` |
| `\|` | `cat file \| grep test` | `["cat", "grep"]` |
| `;` | `echo a; echo b` | `["echo", "echo"]` |

#### 安全性

**白名单优先**：只要有一条危险命令，整条命令链都会被拒绝。

# ❌ 会被拒绝，即使 pwd 是安全的 pwd && rm -rf /

## 客户端协议

### 服务器发送

```json
{
  "type": "approval_needed",
  "tool": "bash",
  "arguments": {"command": "npm install"},
  "batch_remaining": [{"tool": "write", "arguments": "..."}]
}
```

### 客户端响应

```json
{"approved": true, "scope": "once"}
```

```json
{"approved": true, "scope": "session"}
```

```json
{"approved": false, "mode": "reject_soft", "feedback": "Use yarn instead"}
```

```json
{"approved": false, "mode": "reject_hard", "feedback": "Wrong approach"}
```

### 批准范围

| 范围 | 行为 |
| --- | --- |
| `once` | 只批准这一次调用 |
| `session` | 本次会话剩余时间都批准（保存在内存里） |

## 另见

### 权限系统

权限系统的完整概览

### 技能插件

预先打包的流程，权限有限定范围

### shell_approval

在终端里审批 shell 命令
