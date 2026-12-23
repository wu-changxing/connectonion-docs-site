---
title: "Python 终端自动补全的数据来源 | ConnectOnion"
description: "为 Input 和 CommandPalette 的自动补全提供数据。附 Python 示例和配置说明，了解怎么在 ConnectOnion 里使用自动补全 provider。"
heading: "自动补全 provider"
lead: "为 Input 和 CommandPalette 的自动补全提供数据"
source: "12576c9f962a"
anchors: ["quick-start","staticprovider","simple-display-value","with-descriptions","with-icons","fileprovider","custom-provider","provider-protocol","built-in-providers","fileprovider-2","staticprovider-2","related"]
---

## 快速开始

```python
from connectonion.tui import Input, FileProvider, StaticProvider

# File autocomplete
text = Input(triggers={"@": FileProvider()}).run()

# Command autocomplete
commands = StaticProvider([
    ("/today", "/today", "Daily briefing"),
    ("/inbox", "/inbox", "Show emails"),
])
text = Input(triggers={"/": commands}).run()
```

## StaticProvider

提供固定的条目列表：

### 简单形式 (display, value)

```python
from connectonion.tui import StaticProvider

provider = StaticProvider([
    ("/today", "/today"),
    ("/inbox", "/inbox"),
])
```

### 带说明

```python
provider = StaticProvider([
    ("/today", "/today", "Daily email briefing"),
    ("/inbox", "/inbox", "Show recent emails"),
])
```

### 带图标

```python
provider = StaticProvider([
    ("/today", "/today", "Daily briefing", "📅"),
    ("/inbox", "/inbox", "Show emails", "📥"),
])
```

## FileProvider

为文件系统提供自动补全：

```python
from connectonion.tui import FileProvider

# Default: current directory
provider = FileProvider()

# Custom root
provider = FileProvider(root="src/")

# Results include:
# - Folders with 📁 icon
# - Files with type-specific icons
# - Fuzzy matched against query
```

## 自定义 provider

实现 Provider 协议：

```python
from connectonion.tui import DropdownItem

class MyProvider:
    def search(self, query: str) -> list[DropdownItem]:
        # Return matching items
        return [
            DropdownItem(display="Result", value="result"),
        ]
```

## Provider 协议

```python
class Provider(Protocol):
    def search(self, query: str) -> list[DropdownItem]:
        ...
```

返回 `DropdownItem` 列表，或元组 `(display, value, score, positions)`。

## 内置 provider

### FileProvider

浏览文件系统，不同类型有不同图标

### StaticProvider

固定的选项列表，可以附带元数据

## 相关内容

**Input**

用触发字符启动自动补全的文本输入

**Dropdown**

显示结果的下拉组件
