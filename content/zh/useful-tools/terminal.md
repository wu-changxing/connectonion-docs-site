---
title: "Python 终端交互：选择菜单与确认提示 | ConnectOnion"
description: "用智能体可以调用的 Terminal 工具，做选择菜单、是/否确认和行内自动补全。"
heading: "Terminal"
lead: "交互式终端工具：选择菜单、是/否确认和行内自动补全。"
source: "91502b212057"
anchors: ["usage","quick-start","pick","yesno","autocomplete","keyboard-controls","customizing"]
---

## 用法

方式一：直接导入

```python
from connectonion import pick, yes_no, autocomplete
```

方式二：复制后自行修改

```bash
co copy terminal
```

```python
from tools.terminal import pick, yes_no, autocomplete  # Your local copy
```

## 快速开始

```python
from connectonion import pick, yes_no, autocomplete

# Selection menu
choice = pick("Pick a color", ["Red", "Green", "Blue"])

# Yes/No confirmation
ok = yes_no("Are you sure?")

# Inline autocomplete dropdown (you supply the candidates)
files = ["agent.py", "main.py", "utils.py"]
selected = autocomplete(files)
if selected:
    print(f"Selected: {selected}")
```

想自己修改？运行 [`co copy terminal`](/cli)，得到一份可以编辑的副本。

## pick()

用键盘操作的单选菜单。

```python
# List options (press 1, 2, 3 or arrow keys)
choice = pick("Apply this command?", [
    "Yes, apply",
    "Yes for same command",
    "No, tell agent how"
])

# Dict options (returns key)
choice = pick("Continue?", {
    "y": "Yes, continue",
    "n": "No, cancel",
})
```

## yes_no()

简单的是/否确认。

```python
ok = yes_no("Delete this file?")
# Press y → True, n → False
```

## autocomplete()

行内下拉列表，用方向键在你提供的列表里移动。它是纯粹的界面组件，过滤/搜索由调用方负责。

```python
selected = autocomplete(["agent.py", "main.py", "utils.py"], max_visible=5)
# Arrow keys to navigate, Enter to select
# Returns the chosen string, or None if cancelled (Esc)
```

搭配 `connectonion.tui.Input` 使用，就有了内置 `@` 触发文件自动补全的文本输入框。

## 键盘操作

| 按键 | 操作 |
| --- | --- |
| ↑/↓ | 在选项间移动（pick、autocomplete） |
| 1-9 / 字母 | 按键快速选择（pick，列表或字典选项） |
| Enter | 确认选择 |
| Esc | 取消（仅 autocomplete；pick() 不处理 Esc，请用 Ctrl+C） |
| Ctrl+C / Ctrl+D | 取消并抛出 KeyboardInterrupt（pick、yes_no） |
| y / n | 直接回答（yes_no） |

## 自行修改

想修改终端工具？把源代码复制到你的项目里：

```bash
co copy terminal
```

然后从本地副本导入：

```python
# from connectonion import pick, yes_no  # Before
from tools.terminal import pick, yes_no   # After - customize freely!
```
