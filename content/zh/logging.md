---
title: "Python 智能体日志与会话记录 | ConnectOnion"
description: "配置 Agent 的 log 和 quiet 选项；在 .co/logs 查看纯文本活动日志，在 .co/evals 查看每次运行的会话记录。"
heading: "日志"
lead: "自动记录活动，方便调试和分析。"
source: "195fe8cace56"
anchors: ["quick-start","logging-modes","log-locations","plain-text-format-cologs","session-yaml-format-coevals","use-cases","view-logs","watch-plain-text-logs-in-real-time","search-for-errors","see-all-tool-calls","list-sessions","environment-variable","git-ignore","parameters"]
---

## 快速开始

python

```python
# Default: logs to .co/logs/{name}.log + .co/evals/{input_slug}.yaml
agent = Agent("assistant")

# Quiet mode: no console output, but sessions still recorded
agent = Agent("assistant", quiet=True)

# Disable all logging
agent = Agent("assistant", log=False)

# Custom log file path
agent = Agent("assistant", log="debug.log")
```

## 日志模式

| quiet | log | 控制台 | 纯文本 | 会话 | 适用场景 |
| --- | --- | --- | --- | --- | --- |
| False | True/None | 有 | 有 | 有 | 开发（默认） |
| True | True/None | 无 | 无 | 有 | 评测/测试 |
| False | False | 有 | 无 | 无 | 基准测试 |
| False | "path" | 有 | 自定义 | 有 | 自定义日志路径 |

## 日志位置

# shell

```bash
.co/
├── logs/
│   └── assistant.log        # Plain text logs
└── evals/
    ├── what_should_i_do.yaml       # Session YAML (one per unique first input)
    └── what_should_i_do/
        └── run_1.yaml               # Per-run metadata + full messages
```

## 纯文本格式（.co/logs/）

python

```log
============================================================
Session started: 2024-12-02 10:32:14
============================================================

[10:32:14] INPUT: Generate a Python function...
[10:32:14] -> LLM Request (co/gemini-3.7-flash) • 2 msgs • 3 tools
[10:32:15] <- LLM Response (1.1s) • 1 tools • 1.2k tokens • $0.0012
[10:32:15] -> Tool: generate_code({"language": "python"})
[10:32:15] <- Result (0.05s): def hello(): print("Hi")...
[10:32:16] [OK] Complete (2.3s)
```

## 会话 YAML 格式（.co/evals/）

会话保存为 YAML，用于回放和评测：

yaml

```yaml
name: assistant
timestamp: 2024-12-02 10:32:14

turns:
  - input: "Generate a Python function"
    model: "co/gemini-3.7-flash"
    duration_ms: 2300
    tokens: 1234
    cost: 0.0012
    tools_called: [generate_code]
    result: "Here's a Python function..."
    messages: '[{"role":"system",...}]'
```

在继续进行的会话里，每一轮的 `tools_called`、token 和费用，都从这一轮对应的 `user_input` 轨迹边界开始计算。消息历史仍然是累积的，方便回放，所以之前的工作会作为上下文保留，但不会重复计数或重复记到这一轮。

### 用途

- 会话回放：从保存的会话恢复上下文
- 回归测试：对比预期结果和实际结果
- 开发对比：看看修改提示词之后有什么变化

## 查看日志

### 实时查看纯文本日志

```bash
tail -f .co/logs/assistant.log
```

### 搜索错误

```bash
grep ERROR .co/logs/assistant.log
```

### 查看所有工具调用

```bash
grep "Tool:" .co/logs/assistant.log
```

### 列出会话

```bash
ls -la .co/evals/
```

## 环境变量

用环境变量覆盖日志文件（优先级最高）：

```bash
CONNECTONION_LOG=debug.log python agent.py
```

## Git 忽略

加到你的 `.gitignore`：

python

```gitignore
.co/logs/
.co/evals/
*.log
```

## 参数

`quiet`（bool）：不在控制台输出，会话仍会记录。默认：`False`

`log`（bool|str|Path）：控制文件日志

- `None`/`True`：默认的 `.co/logs/{name}.log`
- `False`：关闭所有日志
- `"path/to/file.log"`：自定义日志路径
