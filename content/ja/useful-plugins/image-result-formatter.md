---
title: "image_result_formatter プラグイン | ConnectOnion"
description: "ツールの結果に含まれる画像を、ビジョンモデルが見られるようにします。ConnectOnion での image_result_formatter の使い方を、Python の例と設定方法とあわせて説明します。"
heading: "image_result_formatter"
lead: "ツールの結果に含まれる画像を、ビジョンモデルが見られるようにします"
source: "0796460ca1db"
anchors: ["what-it-does","detects-base64-images","uploads-to-oo-api-keeps-a-short-url","converts-to-vision-format","quick-start","without-vs-with-plugin","without-plugin","with-plugin","how-it-works","supported-formats","use-cases","events-used","source"]
---

## 機能

ツールが base64 でエンコードした画像（スクリーンショット、生成した画像など）を返すと、このプラグインは次の処理をします。

### base64 画像を検出する

data URL（`data:image/png;base64,...`）と、base64 だけの文字列を認識します。

### oo-api にアップロードし、短い URL だけを残す

画像のデータは oo-api（内容でアドレスが決まるストレージ）に送られます。メッセージ履歴に残るのは約 70 バイトの `/img` URL だけなので、スクリーンショットで再送されるコンテキストが膨らむことはありません。`OPENONION_API_KEY`（`co init` で設定されます）が必要です。

### ビジョン用の形式に変換する

ツールの結果を OpenAI のビジョン API の形式に変換し、LLM が画像を視覚的に見られるようにします。

## クイックスタート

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

カスタマイズしたいときは、[`co copy image_result_formatter`](/cli) を実行すると、編集できるコピーが手に入ります。

## プラグインの有無による違い

### プラグインなし

LLM が受け取るのは、base64 のテキストそのものです。

`Tool result: "iVBORw0KGgoAAAANSUhEUgAAA..."`

LLM はこれを画像として解釈できません。

### プラグインあり

LLM は、短い URL の入った正しい画像メッセージを受け取ります。

`{type: "image_url", url: "https://oo.openonion.ai/img/a3f9..."}`

LLM は画像を見ることができ、履歴はスクリーンショット 1 枚につき約 70 バイトで済みます。

## 仕組み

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

## 対応する形式

| 形式 | 例 |
| --- | --- |
| PNG | `data:image/png;base64,...` |
| JPEG | `data:image/jpeg;base64,...` |
| WebP | `data:image/webp;base64,...` |
| GIF | `data:image/gif;base64,...` |
| base64 のみ | 長い base64 の文字列（PNG とみなす） |

## 使いどころ

- **スクリーンショット：** ページを撮影するブラウザ自動化ツール
- **画像の生成：** 画像（グラフ、図）を作るツール
- **視覚的な分析：** LLM に解釈させる視覚データを返すツール全般

## 使うイベント

| イベント | ハンドラー | 目的 |
| --- | --- | --- |
| `after_tools` | _format_image_result | base64 をビジョン用の形式に変換する |

メッセージの変更は、すべてのツールが完了した後に行う必要があります。そのため、`after_each_tool` ではなく `after_tools` を使います。

## ソース

`connectonion/useful_plugins/image_result_formatter.py`

```python
# The plugin is just a list with one event handler
image_result_formatter = [after_tools(_format_image_result)]
```
