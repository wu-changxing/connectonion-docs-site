---
title: "image_result_formatter 플러그인 | ConnectOnion"
description: "비전 모델이 도구 결과에 담긴 이미지를 볼 수 있게 합니다. ConnectOnion에서 image_result_formatter를 쓰는 방법을 Python 예제와 설정 안내로 알아보세요."
heading: "image_result_formatter"
lead: "비전 모델이 도구 결과에 담긴 이미지를 볼 수 있게 합니다"
source: "0796460ca1db"
anchors: ["what-it-does","detects-base64-images","uploads-to-oo-api-keeps-a-short-url","converts-to-vision-format","quick-start","without-vs-with-plugin","without-plugin","with-plugin","how-it-works","supported-formats","use-cases","events-used","source"]
---

## 하는 일

도구가 base64로 인코딩된 이미지(스크린샷, 생성된 이미지 등)를 반환하면 이 플러그인은 다음을 수행합니다.

### base64 이미지 감지

data URL(`data:image/png;base64,...`)과 일반 base64 문자열을 인식합니다.

### oo-api에 업로드하고 짧은 URL만 유지

이미지 데이터는 oo-api(콘텐츠 주소 기반 저장소)로 보내고 메시지 기록에는 약 70바이트의 `/img` URL만 남깁니다. 그래서 스크린샷 때문에 다시 재생되는 컨텍스트가 커지지 않습니다. `OPENONION_API_KEY`가 필요합니다(`co init`이 설정합니다).

### 비전 형식으로 변환

LLM이 이미지를 눈으로 볼 수 있도록 도구 결과를 OpenAI 비전 API 형식으로 바꿉니다.

## 빠른 시작

```python
from connectonion import Agent
from connectonion.useful_plugins import image_result_formatter

def take_screenshot(url: str) -> str:
    """Take a screenshot of a webpage."""
    # Returns base64-encoded PNG
    return capture_screenshot(url)

agent = Agent(
    "vision_assistant",
    tools=[take_screenshot],
    plugins=[image_result_formatter],
    model="gpt-4o"  # Use a vision model
)

agent.input("Take a screenshot of example.com and describe what you see")
```

```text
[Tool: take_screenshot("example.com")]
🖼️  Formatted 'take_screenshot' result as image
The screenshot shows a simple webpage with the heading "Example Domain"...
```

원하는 대로 수정하고 싶으신가요? [`co copy image_result_formatter`](/cli)를 실행해 편집할 수 있는 사본을 받으세요.

## 플러그인을 쓰지 않을 때와 쓸 때

### 플러그인을 쓰지 않을 때

LLM은 가공되지 않은 base64 텍스트를 받습니다.

`Tool result: "iVBORw0KGgoAAAANSUhEUgAAA..."`

LLM은 이것을 이미지로 해석할 수 없습니다!

### 플러그인을 쓸 때

LLM은 짧은 URL이 담긴 올바른 이미지 메시지를 받습니다.

`{type: "image_url", url: "https://oo.openonion.ai/img/a3f9..."}`

LLM이 이미지를 볼 수 있고, 기록은 스크린샷당 약 70바이트로 유지됩니다!

## 동작 방식

```python
def _format_image_result(agent):
    """Runs on after_tools: replace base64 tool results with an image message."""
    for trace_entry in agent.current_session['trace']:
        is_image, mime_type, base64_data = _is_base64_image(trace_entry.get('result'))
        if not is_image:
            continue

        # Upload bytes to oo-api; only a short URL enters the history
        image_url = _upload_to_oo_api(base64_data, mime_type)

        # Shorten the tool message (save tokens)
        tool_msg['content'] = "Tool returned an image (provided below)"

        # Insert a user message the vision model can see
        messages.insert(tool_index + 1, {
            "role": "user",
            "content": [
                {"type": "text", "text": f"Here is the image from '{tool_name}':"},
                {"type": "image_url", "image_url": {"url": image_url}}
            ]
        })

        if agent.io:
            agent.io.send_image(image_url)  # real-time display in oo-chat


def _upload_to_oo_api(base64_data, mime_type):
    """POST bytes to oo-api, get back a stable /img URL."""
    base = os.getenv("OPENONION_API_URL", "https://oo.openonion.ai")
    resp = requests.post(
        f"{base}/api/v1/images",
        headers={"Authorization": f"Bearer {os.environ['OPENONION_API_KEY']}"},
        files={"file": ("screenshot", base64.b64decode(base64_data), mime_type)},
        timeout=30,
    )
    resp.raise_for_status()
    return resp.json()["url"]
```

## 지원 형식

| 형식 | 예시 |
| --- | --- |
| PNG | `data:image/png;base64,...` |
| JPEG | `data:image/jpeg;base64,...` |
| WebP | `data:image/webp;base64,...` |
| GIF | `data:image/gif;base64,...` |
| 일반 base64 | 긴 base64 문자열(기본적으로 PNG로 처리) |

## 활용 사례

- **스크린샷:** 페이지를 캡처하는 브라우저 자동화 도구
- **이미지 생성:** 이미지를 만드는 도구(차트, 다이어그램)
- **시각 분석:** LLM이 해석할 시각 데이터를 반환하는 모든 도구

## 사용하는 이벤트

| 이벤트 | 핸들러 | 목적 |
| --- | --- | --- |
| `after_tools` | _format_image_result | base64를 비전 형식으로 변환 |

메시지는 모든 도구가 끝난 뒤에 수정해야 하므로 `after_each_tool`이 아니라 `after_tools`를 사용합니다.

## 소스

`connectonion/useful_plugins/image_result_formatter.py`

```python
# The plugin is just a list with one event handler
image_result_formatter = [after_tools(_format_image_result)]
```
