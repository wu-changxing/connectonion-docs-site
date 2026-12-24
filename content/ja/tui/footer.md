---
title: "Footer：Python ターミナルのキー操作ヒント | ConnectOnion"
description: "connectonion.tui の Footer コンポーネントで、ターミナルの表示内容の下に、好きなヒントやキーボードショートカットを表示します。"
heading: "Footer"
lead: "ヒントを表示するシンプルなフッター"
source: "b5939ebe0887"
anchors: ["quick-start","api","methods","usage-with-input","example-output"]
---

## クイックスタート

```python
from connectonion.tui import Footer
from rich.console import Console

console = Console()

footer = Footer(["? help", "/ commands", "@ contacts"])
console.print(footer.render())
```

```text
? help  / commands  @ contacts
```

## API

```python
Footer(tips: list[str])
```

### メソッド

```python
footer.render() -> Text  # Returns Rich Text object
```

## Input と組み合わせる

```python
from connectonion.tui import Input, Footer

# Footer tips shown below input
text = Input(
    hints=["? help", "/ commands", "Enter submit"]
).run()
```

## 出力例

```
? help  / commands  @ contacts
```
