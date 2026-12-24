---
title: "pick：Python 终端单选菜单 | ConnectOnion"
description: "用键盘操作的单选菜单。附 Python 示例和配置说明，了解怎么在 ConnectOnion 里使用 pick。"
heading: "pick"
lead: "用键盘操作的单选菜单"
source: "d49e678727a7"
anchors: ["quick-start","options","simple-list","with-descriptions","with-other-option","keyboard-controls","api","example-output"]
---

## 快速开始

```python
from connectonion.tui import pick

choice = pick("Pick a color", ["Red", "Green", "Blue"])
# Press 1 → "Red", 2 → "Green", 3 → "Blue"
# Or use arrow keys + Enter
```

```text
Pick a color

  ❯ 1  Red
    2  Green
    3  Blue

↑↓ navigate  1-9 jump  Enter select
```

## 选项

### 简单列表

```python
choice = pick("Select model", ["gpt-4", "claude-3", "gemini"])
# Returns: "gpt-4" (selected string)
```

### 带说明

```python
choice = pick("Send email?", [
    ("Yes, send it", "Send immediately"),
    ("Auto approve", "Skip approval for this recipient"),
    ("No", "Cancel"),
])
```

### 带 "Other" 选项

```python
choice = pick("Continue?", ["Yes", "No"], other=True)
# Adds "Other..." option for custom text input
```

## 键盘操作

| 按键 | 操作 |
| --- | --- |
| `↑/↓` | 上下移动 |
| `1-9` | 跳到对应选项 |
| `Enter` | 确认选择 |
| `Ctrl+C` | 取消（抛出 KeyboardInterrupt；不处理 Esc） |

## API

```python
pick(
    title: str,           # Question to display
    options: list,        # Strings or (label, description) tuples
    other: bool = False,  # Add "Other..." option
    console: Console = None
) -> str                  # Returns selected label
```

## 输出示例

```
Pick a color

  ❯ 1  Red
    2  Green
    3  Blue

↑↓ navigate  1-9 jump  Enter select
```
