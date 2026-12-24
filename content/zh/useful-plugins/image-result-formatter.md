---
title: "image_result_formatter：让模型看到图片 | ConnectOnion"
description: "让视觉模型看到工具结果里的图片。附 Python 示例和配置说明，了解怎么在 ConnectOnion 里使用 image_result_formatter。"
heading: "image_result_formatter"
lead: "让视觉模型看到工具结果里的图片"
source: "0796460ca1db"
anchors: ["what-it-does","detects-base64-images","uploads-to-oo-api-keeps-a-short-url","converts-to-vision-format","quick-start","without-vs-with-plugin","without-plugin","with-plugin","how-it-works","supported-formats","use-cases","events-used","source"]
---

## 它做什么

工具返回 base64 编码的图片（截图、生成的图片等）时，这个插件会：

### 识别 base64 图片

识别 data URL（`data:image/png;base64,...`）和普通的 base64 字符串。

### 上传到 oo-api，只保留短 URL

图片内容上传到 oo-api（按内容寻址的存储）；消息历史里只保留一个约 70 字节的 `/img` URL，所以截图不会撑大回放的上下文。需要 `OPENONION_API_KEY`（由 `co init` 设置）。

### 转成视觉格式

把工具结果转成 OpenAI 视觉 API 的格式，让 LLM 能真正看到图片。

## 快速开始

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

想自己修改？运行 [`co copy image_result_formatter`](/cli)，得到一份可以编辑的副本。

## 不用插件与使用插件的区别

### 不用插件

LLM 收到的是原始 base64 文本：

`Tool result: "iVBORw0KGgoAAAANSUhEUgAAA..."`

LLM 没法把它当成图片来理解！

### 使用插件

LLM 收到的是带短 URL 的正式图片消息：

`{type: "image_url", url: "https://oo.openonion.ai/img/a3f9..."}`

LLM 能看到图片，而且每张截图在历史里只占约 70 字节！

## 工作原理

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

## 支持的格式

| 格式 | 示例 |
| --- | --- |
| PNG | `data:image/png;base64,...` |
| JPEG | `data:image/jpeg;base64,...` |
| WebP | `data:image/webp;base64,...` |
| GIF | `data:image/gif;base64,...` |
| 普通 base64 | 长的 base64 字符串（默认当作 PNG） |

## 用途

- **截图**：截取页面的浏览器自动化工具
- **生成图片**：创建图片的工具（图表、示意图）
- **视觉分析**：任何返回视觉数据、需要 LLM 解读的工具

## 使用的事件

| 事件 | 处理函数 | 用途 |
| --- | --- | --- |
| `after_tools` | _format_image_result | 把 base64 转成视觉格式 |

这里用的是 `after_tools`（不是 `after_each_tool`），因为必须等所有工具完成后才能修改消息。

## 源代码

`connectonion/useful_plugins/image_result_formatter.py`

```python
# The plugin is just a list with one event handler
image_result_formatter = [after_tools(_format_image_result)]
```
