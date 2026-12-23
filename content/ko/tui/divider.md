---
title: "Rich Text로 그리는 Python 터미널 구분선 | ConnectOnion"
description: "Divider(width=20).render()로 가로 구분선을 그리고, 출력된 Rich Text를 터미널 상태 컴포넌트와 조합하세요."
heading: "Divider"
lead: "간단한 가로 구분선"
source: "6c512262cd72"
anchors: ["quick-start","configuration","api","methods","usage-example"]
---

## 빠른 시작

```python
from connectonion.tui import Divider
from rich.console import Console

console = Console()

divider = Divider()
console.print(divider.render())
```

```text
────────────────────────────────────────
```

## 설정

```python
# Custom width
divider = Divider(width=20)

# Custom character
divider = Divider(char="═")

# Custom style
divider = Divider(style="bold cyan")
```

## API

```python
Divider(
    width: int = 40,
    char: str = "─",
    style: str = "dim",
)
```

### 메서드

```python
divider.render() -> Text  # Returns Rich Text object
```

## 사용 예제

```python
from connectonion.tui import Divider, StatusBar
from rich.console import Console

console = Console()

console.print(Divider().render())
console.print(StatusBar([("🤖", "gpt-4", "magenta")]).render())
console.print(Divider().render())
```

```text
────────────────────────────────────────
🤖 gpt-4
────────────────────────────────────────
```
