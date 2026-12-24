---
title: "技能（Skills）：/斜杠命令流程 | ConnectOnion"
description: "ConnectOnion 技能：可重复使用的 /斜杠命令流程，自动限定工具权限，兼容 Claude Code。用 co copy ship-feature 复制技能，用 /skill-name 调用。"
heading: "技能"
lead: "预先打包的流程，用快照/恢复管理权限"
source: "f68821263866"
anchors: ["quick-start","what-skills-do","instant-invocation","snapshotrestore","security","unified-permission-structure","snapshotrestore-flow","snapshot","grant","execute","restore","result-user-approvals-never-lost","example-skill","permission-patterns","exact-match","wildcard-args","command-prefix","tool-name","security-model-one-turn-only","turn-based-expiration","creating-skills","project-level-coskills","user-level-coskills","related","permissions","skills-concepts"]
---

## 快速开始

```python
from connectonion import Agent
from connectonion.useful_tools import FileTools
from connectonion.useful_plugins import skills, tool_approval

file_tools = FileTools()
agent = Agent(
    "assistant",
    tools=[file_tools],
    plugins=[skills, tool_approval]  # skills must come before tool_approval
)

# User types: /commit
# → Skills plugin loads commit skill
# → Takes snapshot of current permissions
# → Grants temporary git permissions
# → Agent executes with auto-approved tools
# → Restores snapshot when turn ends
```

## 技能能做什么

### 即时调用

在 @after_user_input 里识别 /command，没有 LLM 开销

### 快照/恢复

授予临时权限的同时，保留用户的批准

### 安全性

这一轮完成后，权限自动清除

## 统一的权限结构

技能和其他权限来源一样，都用 4 字段的权限结构：

- **allowed**：True，允许使用这个工具
- **source**："skill"，来自技能调用
- **reason**："commit skill (turn 5)"
- **expires**：{"type": "turn_end"}

```python
# Skills grant permissions like this:
session['permissions']['Bash(git status)'] = {
    'allowed': True,
    'source': 'skill',
    'reason': 'commit skill (turn 5)',
    'expires': {'type': 'turn_end'}
}
```

## 快照/恢复流程

技能用**快照 → 授予 → 恢复**的方式保留用户的批准：

1

### 📸 快照

授予技能权限之前，先保存当前状态：

snapshot = deepcopy(session['permissions'])

2

### ➕ 授予

把技能权限加到现有权限里：

session['permissions']['Bash(git *)'] = {...}

3

### ⚡ 执行

智能体运行时，用户权限和技能权限同时有效

4

### 🔄 恢复

这一轮结束时，恢复快照：

session['permissions'] = snapshot

### 结果：用户的批准不会丢失

- 多次调用技能，用户在会话里的批准都会保留
- 技能权限的增加和移除都干净利落
- 不同轮次之间的权限不会互相污染
- 权限的生命周期可以预测，也可以测试

## 技能示例

```yaml
---
name: commit
description: Create git commits with good messages
tools:
  - Bash(git status)
  - Bash(git diff *)
  - Bash(git commit *)
  - Bash(git add *)
  - read_file
  - glob
---

Create a well-formatted git commit for staged changes.

1. Check status: `git status`
2. Review changes: `git diff --staged`
3. Create commit with descriptive message
```

用户输入 `/commit` → git 命令自动批准 → 创建提交 → 权限恢复

## 权限匹配写法

技能支持灵活的工具权限匹配：

### 精确匹配

`Bash(git status)`

只匹配 "git status"

### 通配参数

`Bash(git diff *)`

任何 git diff 命令

### 命令前缀

`Bash(git *)`

所有 git 命令

### 工具名

`read_file`

任何 read_file 调用

```yaml
tools:
  - Bash(git status)         # Exact: only "git status"
  - Bash(git diff *)         # Wildcard: any git diff command
  - Bash(git *)              # Prefix: all git commands
  - read_file                # Tool name (any arguments)
  - glob                     # Tool name
  - grep                     # Tool name
```

## 安全模型：只在一轮内有效

### 按轮次过期

第 3 轮：用户在会话里批准 write（工具级）

permissions['write'] = {source: 'user', expires: 'session_end'}

- 第 5 轮：调用 /commit 技能
- → 生成快照（write 已保存）
- → 授予：permissions['bash'] = {source: 'skill', when: {command: 'git *'}, expires: 'turn_end'}

- 第 5 轮进行中：
- → git status ✓（技能权限，when:{command: 'git *'}）
- → write("foo.txt") ✓（用户权限，工具级）

- 第 5 轮结束（@on_complete）：
- → 恢复快照
- → bash 权限已清除 ✓
- → write 保留 ✓

- 第 6 轮：正常运行
- → bash 命令需要批准 ✗
- → write 仍然可用 ✓

## 创建技能

### 项目级（.co/skills/）

```bash
mkdir -p .co/skills/deploy
cat > .co/skills/deploy/SKILL.md <<'EOF'
---
name: deploy
description: Deploy to PyPI
tools:
  - Bash(pytest *)
  - Bash(python -m build)
  - Bash(python -m twine *)
---

Deploy package to PyPI after running tests.

1. Run tests to ensure quality
2. Build the package
3. Upload to PyPI
EOF
```

### 用户级（~/.co/skills/）

```bash
mkdir -p ~/.co/skills/review
cat > ~/.co/skills/review/SKILL.md <<'EOF'
---
name: review
description: Code review workflow
tools:
  - Bash(git diff *)
  - Bash(git log *)
  - read_file
  - glob
  - grep
---

Review recent code changes and provide feedback.

1. Check recent commits
2. Review diffs
3. Identify issues and suggestions
EOF
```

## 相关内容

### 权限

权限系统的完整概览

### 技能概念

详细的技能文档
