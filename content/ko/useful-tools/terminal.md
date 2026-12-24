---
title: "Python 대화형 터미널 프롬프트와 메뉴 | ConnectOnion"
description: "에이전트에서 쓸 수 있는 Terminal 유틸리티로 선택 메뉴, 예/아니요 프롬프트, 인라인 자동 완성을 만드세요."
heading: "Terminal"
lead: "대화형 터미널 유틸리티: 선택 메뉴, 예/아니요 프롬프트, 인라인 자동 완성."
source: "91502b212057"
anchors: ["usage","quick-start","pick","yesno","autocomplete","keyboard-controls","customizing"]
---

## 사용법

방법 1: 바로 import하기

```python
from connectonion import pick, yes_no, autocomplete
```

방법 2: 복사해서 수정하기

```bash
co copy terminal
```

```python
from tools.terminal import pick, yes_no, autocomplete  # Your local copy
```

## 빠른 시작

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

원하는 대로 수정하고 싶으신가요? [`co copy terminal`](/cli)을 실행해 편집할 수 있는 사본을 받으세요.

## pick()

키보드로 이동하는 단일 선택 메뉴입니다.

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

예/아니요를 묻는 간단한 확인입니다.

```python
ok = yes_no("Delete this file?")
# Press y → True, n → False
```

## autocomplete()

넘겨준 목록을 화살표 키로 이동하는 인라인 드롭다운입니다. 순수한 UI 컴포넌트이므로 필터링과 검색은 호출하는 쪽에서 처리합니다.

```python
selected = autocomplete(["agent.py", "main.py", "utils.py"], max_visible=5)
# Arrow keys to navigate, Enter to select
# Returns the chosen string, or None if cancelled (Esc)
```

`@`로 파일 자동 완성을 띄우는 텍스트 필드가 필요하면 `connectonion.tui.Input`과 함께 쓰세요.

## 키보드 조작

| 키 | 동작 |
| --- | --- |
| ↑/↓ | 옵션 이동(pick, autocomplete) |
| 1-9 / 문자 | 키로 빠르게 선택(pick, 목록 또는 dict 옵션) |
| Enter | 선택 확정 |
| Esc | 취소(autocomplete만. pick()은 Esc를 처리하지 않으므로 Ctrl+C를 쓰세요) |
| Ctrl+C / Ctrl+D | KeyboardInterrupt로 취소(pick, yes_no) |
| y / n | 바로 대답(yes_no) |

## 원하는 대로 수정하기

터미널 유틸리티를 바꾸고 싶으신가요? 소스를 프로젝트에 복사하세요.

```bash
co copy terminal
```

그런 다음 복사한 파일에서 import하세요.

```python
# from connectonion import pick, yes_no  # Before
from tools.terminal import pick, yes_no   # After - customize freely!
```
