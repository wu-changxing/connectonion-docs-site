---
title: "提示词文件格式：.md、.txt、.yaml、.json | ConnectOnion"
description: "任何文本文件格式都可以，ConnectOnion 只读取内容。附 Python 示例和配置说明，了解怎么在 ConnectOnion 里使用提示词文件。"
heading: "提示词文件格式"
source: "63fcd6c96202"
anchors: ["why-this-matters","format-details"]
---

任何文本文件格式都可以，ConnectOnion 只读取内容。

要点

ConnectOnion 不解析格式，只读取文本并交给 LLM。团队喜欢什么格式，就用什么格式。

支持的格式

```python
# All of these work - ConnectOnion just reads the text content:

agent = Agent("bot", system_prompt="""You are helpful...""")     # Direct string
agent = Agent("bot", system_prompt="prompts/assistant.md")       # Markdown
agent = Agent("bot", system_prompt="prompts/assistant.txt")      # Plain text
agent = Agent("bot", system_prompt="prompts/assistant.yaml")     # YAML
agent = Agent("bot", system_prompt="prompts/assistant.json")     # JSON
agent = Agent("bot", system_prompt="prompts/assistant")          # No extension
```

## 这为什么重要

- ✓ **不被绑定**：团队习惯什么格式，就用什么格式
- ✓ **面向未来**：新格式自动可用，不用改代码
- ✓ **简单**：不需要复杂的解析、schema 或转换器

## 格式说明

- .md Markdown：最易读，支持标题和列表
- .txt 纯文本：简单通用
- .yaml YAML：适合在提示词旁边放结构化元数据
- .json JSON：机器可读，方便用程序生成
- (none) 没有扩展名：任何文本文件都可以
