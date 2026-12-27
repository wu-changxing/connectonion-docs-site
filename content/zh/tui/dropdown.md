---
title: "Dropdown：Python 终端下拉菜单 | ConnectOnion"
description: "用于自动补全菜单的选择列表组件。附 Python 示例和配置说明，了解怎么在 ConnectOnion 里使用 Dropdown。"
heading: "Dropdown"
lead: "用于自动补全菜单的选择列表组件"
source: "b96274b63592"
anchors: ["quick-start","dropdownitem","simple-item","with-description","contact-style","api","dropdownitem-2","dropdown","file-icons"]
---

## 快速开始

```python
from connectonion.tui import Dropdown, DropdownItem

# Create items
items = [
    DropdownItem(display="/today", value="/today", description="Daily briefing"),
    DropdownItem(display="/inbox", value="/inbox", description="Show emails"),
]

# Create dropdown and set its items
dropdown = Dropdown(max_visible=5, show_icons=True)
dropdown.set_items(items)
```

## DropdownItem

带丰富元数据的结构化条目：

### 简单条目

```python
from connectonion.tui import DropdownItem

# Simple item
item = DropdownItem(display="/today", value="/today")
```

### 带说明

```python
item = DropdownItem(
    display="/today",
    value="/today",
    description="Daily email briefing",
    icon="📅"
)
```

### 联系人样式

```python
item = DropdownItem(
    display="Davis Baer",
    value="davis@oneupapp.io",
    description="davis@oneupapp.io",
    subtitle="OneUp · founder",
    icon="👤"
)
```

## API

### DropdownItem

```python
DropdownItem(
    display: str,          # Main text to show
    value: Any,            # Value returned when selected
    score: int = 0,        # Match score for sorting
    positions: list = [],  # Matched char positions (for highlighting)
    description: str = "", # Secondary text
    subtitle: str = "",    # Third line
    icon: str = "",        # Left icon (emoji)
    style: str = "",       # Rich style
)
```

### Dropdown

```python
Dropdown(
    max_visible: int = 8,   # Max items shown at once
    show_icons: bool = True,
)

# Populate/replace items after construction:
dropdown.set_items(items: list[DropdownItem])
dropdown.clear()

# Navigate and read selection:
dropdown.down() / dropdown.up()
dropdown.selected_value      # currently selected item's value
dropdown.selected_display    # currently selected item's display text
dropdown.is_empty            # True if no items
```

## 文件图标

常见文件类型的内置图标：

| 图标 | 类型 |
| --- | --- |
| 📁 | 文件夹 |
| 📄 | 文件（默认） |
| 🐍 | .py |
| 📜 | .js, .jsx |
| 📘 | .ts, .tsx |
| 📋 | .json |
| 📝 | .md, .mdx |
| ⚙️ | .yml, .yaml |
