---
title: "Python 터미널 UI 자동 완성 프로바이더 | ConnectOnion"
description: "Input과 CommandPalette의 자동 완성에 쓰는 데이터 프로바이더입니다. ConnectOnion에서 자동 완성 프로바이더를 쓰는 방법을 Python 예제와 설정 안내로 알아보세요."
heading: "자동 완성 프로바이더"
lead: "Input과 CommandPalette의 자동 완성에 쓰는 데이터 프로바이더"
source: "12576c9f962a"
anchors: ["quick-start","staticprovider","simple-display-value","with-descriptions","with-icons","fileprovider","custom-provider","provider-protocol","built-in-providers","fileprovider-2","staticprovider-2","related"]
---

## 빠른 시작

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

고정된 항목 목록을 제공하는 프로바이더입니다.

### 단순(display, value)

```python
from connectonion.tui import StaticProvider

provider = StaticProvider([
    ("/today", "/today"),
    ("/inbox", "/inbox"),
])
```

### 설명 추가

```python
provider = StaticProvider([
    ("/today", "/today", "Daily email briefing"),
    ("/inbox", "/inbox", "Show recent emails"),
])
```

### 아이콘 추가

```python
provider = StaticProvider([
    ("/today", "/today", "Daily briefing", "📅"),
    ("/inbox", "/inbox", "Show emails", "📥"),
])
```

## FileProvider

파일 시스템 자동 완성을 위한 프로바이더입니다.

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

## 사용자 지정 프로바이더

Provider 프로토콜을 구현하세요.

```python
from connectonion.tui import DropdownItem

class MyProvider:
    def search(self, query: str) -> list[DropdownItem]:
        # Return matching items
        return [
            DropdownItem(display="Result", value="result"),
        ]
```

## Provider 프로토콜

```python
class Provider(Protocol):
    def search(self, query: str) -> list[DropdownItem]:
        ...
```

`DropdownItem` 목록이나 튜플 `(display, value, score, positions)` 목록을 반환합니다.

## 내장 프로바이더

### FileProvider

유형별 아이콘과 함께 파일 시스템을 탐색합니다

### StaticProvider

메타데이터를 선택적으로 붙일 수 있는 고정된 옵션 목록

## 관련 문서

**Input**

트리거 기반 자동 완성을 갖춘 텍스트 입력

**Dropdown**

결과를 표시하는 드롭다운 컴포넌트
