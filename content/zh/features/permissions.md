---
title: "智能体权限管理：统一权限系统 | ConnectOnion"
description: "控制智能体可以使用哪些工具和命令。ConnectOnion 的统一权限系统提供允许/拒绝列表和审批流程。"
heading: "权限"
lead: "用统一的权限系统兼顾安全和自动化"
source: "052c82cd3b2f"
anchors: ["permission-layers","quick-start","unified-permission-structure","config-files-use-bash-pattern","user-facing-config-cohostyaml","runtime-format-internal","tool-level-vs-granular-permissions","critical-difference","configskill-permissions-granular","user-approvals-tool-level","why-tool-level","security","snapshotrestore-preserving-user-approvals","turn-3-user-approves","turn-5-commit-skill","turn-6-continue","security-benefits","1-safe-tools-always-auto-approved","example","2-skills-temporary-scoped-permissions","turn-based","auto-cleanup","secure","4-session-memory-remember-user-decisions","related","skills-plugin","skills-concepts"]
---

## 权限层级

```
┌─────────────────────────────────────────────────────────────┐
│ 1. Safe tools - Always auto-approved                        │
│    Any tool NOT in DANGEROUS_TOOLS (read, glob, grep, ls...) │
│    Classification is implicit — safety is the default        │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│ 2. Config Permissions - Project-level auto-approve         │
│    host.yaml: Bash(git status), write(*.md), etc.          │
│    Stored as: source='config', expires='never'             │
│    Pattern: Bash() → 'bash' with when:{command: '...'}     │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│ 3. Skills - Temporary scoped permissions (one turn)         │
│    /commit → auto-approve git commands for this turn only  │
│    Stored as: source='skill', expires='turn_end'           │
│    Preserves user approvals via snapshot/restore           │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│ 4. User Approvals - Tool-level session memory              │
│    User approves 'bash' once → ALL bash commands allowed   │
│    Stored as: source='user', expires='session_end'         │
│    TOOL-LEVEL: Approving "bash npm" = approve ALL bash     │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│ 5. Tool Approval - Ask user for dangerous operations       │
│    bash, edit, write → require explicit user approval      │
│    If no permission in unified dict → ask user             │
└─────────────────────────────────────────────────────────────┘
```

## 快速开始

```python
from connectonion import Agent
from connectonion.useful_tools import FileTools
from connectonion.useful_plugins import skills, tool_approval

file_tools = FileTools()
agent = Agent(
    "assistant",
    tools=[file_tools],
    plugins=[skills, tool_approval]
)

# Safe tools - auto-approved
agent.input("Read the README")
# → read_file auto-approved ✓

# Skills - scoped permissions
# User types: /commit
# → git commands auto-approved for this turn only ✓
# → Turn ends, permissions cleared ✓
```

## 统一的权限结构

所有权限都用同样的 4 字段结构，保存在 `session['permissions']` 里

- **allowed**：True/False，是否允许这个工具
- **source**："safe" | "skill" | "user"
- **reason**：人能读懂的说明
- **expires**："never" | "turn_end" | "session_end"

```python
# Unified permission format - all sources use same structure:
session['permissions'] = {
    "read_file": {
        "allowed": True,
        "source": "safe",
        "reason": "read-only operation",
        "expires": {"type": "never"}
    },
    "bash": {
        "allowed": True,
        "source": "skill",
        "reason": "commit skill (turn 5)",
        "when": {"command": "git *"},  # Granular: only git commands
        "expires": {"type": "turn_end"}
    },
    "write": {
        "allowed": True,
        "source": "user",
        "reason": "approved for session",
        # NO 'when' field → matches ALL write calls (tool-level)
        "expires": {"type": "session_end"}
    }
}
```

## 配置文件使用 Bash() 写法

给用户编辑的配置文件（`.co/host.yaml`）使用好读的 `Bash()` 写法，运行时会自动转换成统一格式：

### 用户编辑的配置（.co/host.yaml）

```yaml
permissions:
  "Bash(git status)":  # ← Natural pattern
    allowed: true
    source: config
    reason: safe git read
    expires:
      type: never
```

### 运行时格式（内部）

```python
session['permissions']['bash'] = {
    "allowed": True,
    "source": "config",
    "reason": "safe git read",
    "when": {"command": "git status"},
    "expires": {"type": "never"}
}
```

**自动转换**：你在配置里写 `Bash(git status)`，运行时它会变成带 `when:{command: "git status"}` 的 `bash`。

## 工具级权限与细粒度权限

### 关键区别

用户批准是**工具级**的，不针对具体命令。这和配置/技能的权限不同。

#### 配置/技能权限：细粒度

```python
# Can use 'when' field for parameter matching
session['permissions']['bash'] = {
    "source": "config",
    "when": {"command": "git status"}  # Only "git status"
}
```

#### 用户批准：工具级

```python
# When user approves "bash npm install" → Stored as:
session['permissions']['bash'] = {
    "source": "user",
    "reason": "approved for session"
    # NO 'when' field → matches ALL bash commands
}
```

### 为什么用工具级？

- 方便开发流程
- 不用每条 npm/pytest/git 命令都重新批准
- 意图清楚：“这次会话里我信任 bash”

### 安全性

- 配置使用细粒度的 'when' 字段
- 技能使用细粒度的 'when' 字段
- 用户批准更简单

## 快照/恢复：保留用户的批准

技能采用**快照 → 授予 → 恢复**的方式，确保用户的批准不会丢失：

1

### 第 3 轮：用户批准

用户在本次会话里批准 `write`（工具级批准）

2

### 第 5 轮：/commit 技能

- 📸 **快照**：保存当前权限（write 已保存）
- ➕ **授予**：加上技能权限（增加带 when:{command: "git *"} 的 bash）
- ⚡ **执行**：同时用用户权限和技能权限运行工具
- 🔄 **恢复**：这一轮结束时恢复快照

3

### 第 6 轮：继续

`write` 仍然可用（用户的批准保留了下来）

`bash` 需要批准（技能权限已清除）

```python
# Turn 3: User approved write for session (tool-level)
session['permissions'] = {
    "write": {
        "allowed": True,
        "source": "user",
        "reason": "approved for session",
        # NO 'when' field → all write calls allowed
        "expires": {"type": "session_end"}
    }
}

# Turn 5: User types /commit
# Step 1: Take snapshot
snapshot = deepcopy(session['permissions'])  # write saved ✓

# Step 2: Grant skill permissions (with 'when' field for granular matching)
session['permissions']['bash'] = {
    "allowed": True,
    "source": "skill",
    "reason": "commit skill (turn 5)",
    "when": {"command": "git *"},  # Only git commands
    "expires": {"type": "turn_end"}
}

# During turn 5:
# → git status - auto-approved ✓ (skill permission matches "git *")
# → write("foo.txt") - auto-approved ✓ (user permission, no 'when' field)
# → pytest - BLOCKED ✗ (no permission for pytest)

# Turn 5 ends
# Step 3: Restore snapshot
session['permissions'] = snapshot  # User's write preserved ✓
```

### 安全上的好处

- 用户的批准不会被技能覆盖
- 技能只是增加临时权限，不会替换原有权限
- 生命周期清晰，快照/恢复的结果可以预测
- 不会跨轮次提升权限

## 1. 安全工具：始终自动批准

没有专门的“安全”白名单，默认就是安全的。任何*不在* `DANGEROUS_TOOLS` 里的工具都会自动批准：

```python
DANGEROUS_TOOLS = {
    # Shell execution
    'bash', 'shell', 'run', 'run_in_dir',
    # File modification
    'write', 'edit', 'multi_edit',
    # Background tasks
    'run_background',
    # Task control
    'kill_task',
    # External communication
    'send_email', 'post',
    # Deletion
    'delete', 'remove',
}
# Everything else — read, glob, grep, ls, etc. — is auto-approved
```

**不需要批准**：`DANGEROUS_TOOLS` 之外的工具始终可以安全执行。

### 示例

```python
agent.input("Find all Python files and read main.py")
# → glob("**/*.py") - auto-approved ✓ (not in DANGEROUS_TOOLS)
# → read("main.py") - auto-approved ✓ (not in DANGEROUS_TOOLS)
```

## 2. 技能：限定范围的临时权限

技能提供只在一轮内有效的自动批准，并会自动清理。非常适合 git 提交、部署或审查这类流程。

### 按轮次生效

权限绑定到特定的轮次编号

### 自动清理

这一轮完成后清除

### 安全

不会跨轮次提升权限

[进一步了解技能 →](/useful-plugins/skills)

## 4. 会话记忆：记住用户的决定

批准工具时，你可以选择在本次会话里记住它：

```python
agent.input("Run tests")
# → bash approval needed (first time)
# → User approves for "session"
# → Future bash calls auto-approved ✓
```

## 相关内容

### 技能插件

预先打包的流程，自带权限

### 技能概念

完整的技能文档
