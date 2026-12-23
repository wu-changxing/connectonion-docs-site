---
title: "Python 터미널 푸터와 키보드 힌트 | ConnectOnion"
description: "connectonion.tui의 Footer 컴포넌트로 터미널 콘텐츠 아래에 팁과 키보드 단축키를 원하는 대로 표시하세요."
heading: "Footer"
lead: "팁과 힌트를 보여 주는 간단한 푸터"
source: "b5939ebe0887"
anchors: ["quick-start","api","methods","usage-with-input","example-output"]
---

## 빠른 시작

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

### 메서드

```python
footer.render() -> Text  # Returns Rich Text object
```

## Input과 함께 쓰기

```python
from connectonion.tui import Input, Footer

# Footer tips shown below input
text = Input(
    hints=["? help", "/ commands", "Enter submit"]
).run()
```

## 출력 예시

```
? help  / commands  @ contacts
```
