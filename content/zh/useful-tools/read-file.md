---
title: "read_file：读取文本、图片、PDF、音视频 | ConnectOnion"
description: "一个可以复制的工具，能读取任何文件：文本、图片、PDF、PowerPoint、Word、音频、视频，并把提取的内容交给智能体。"
heading: "read_file"
lead: "一个可以复制的工具，能读取任何文件：文本、图片、PDF、PowerPoint、Word、音频、视频，并把提取的内容交给智能体。"
source: "8f3512a99a68"
anchors: ["quick-start","supported-formats","supersedes-the-built-in-readfile","how-images-reach-the-vision-model","dependencies","see-also"]
---

给它一个文件路径，就能拿到内容，怎么用由智能体决定。图片甚至会进入模型的视觉，让它真正*看到*并描述图片。

## 快速开始

`read_file` 是一个需要复制的工具，不能从包里导入。把它复制到你的项目里：

```bash
co copy read_file        # → ./tools/read_file.py
```

把它传给智能体。加上 [image_result_formatter](/useful-plugins/image-result-formatter) 插件，图片才能传给视觉模型：

```python
from connectonion import Agent
from connectonion.useful_plugins import image_result_formatter
from tools.read_file import read_file

agent = Agent(
    "assistant",
    tools=[read_file],
    plugins=[image_result_formatter],   # required so images reach the vision model
)

agent.input("What's in report.pdf?")
agent.input("Describe diagram.png")     # the model actually sees the image
```

## 支持的格式

一个工具，按文件扩展名处理：

| 扩展名 | 返回 |
| --- | --- |
| .txt .md .csv .json .tex + 代码 | 文件的原文（UTF-8，中文也支持 GB18030） |
| .png .jpg .jpeg .gif .webp | 视觉模型能看到的 `data:image/…;base64,…` URL |
| .pdf | 提取的文本，每页一节 |
| .pptx | 每张幻灯片的文本 |
| .docx | 文档的文本 |
| .mp3 .wav .m4a …（音频） | 转写文本（通过 `transcribe()`） |
| .mp4 .mov .mkv …（视频） | **音轨**的转写文本（ffmpeg → `transcribe()`） |

旧的二进制 `.ppt` / `.doc`、扫描版（没有文本的）PDF，以及缺少 `ffmpeg` 时，会返回可以据此处理的 `Error: …` 字符串。视频只读取音频，没有声音的录屏没有内容可转写。

### 取代内置的 read_file

这个工具和 [FileTools](/useful-tools/file-tools) 里轻量的内置文本读取器（文本 + 行号）同名，都叫 `read_file`。需要更复杂的格式时，就把这个复制进来；两个只传一个，不要同时传。

## 图片怎么传给视觉模型

读取图片时，这个工具**不会**做 OCR 或生成图片描述。`read_file` 只产出图片*数据*，由另一个插件把它变成模型能真正看到的内容：

```text
read_file("diagram.png")
      │  returns  "data:image/png;base64,iVBORw0KGgo…"   (raw image bytes, base64)
      ▼
tool result  →  a normal text tool-message in the conversation
      ▼
image_result_formatter plugin        (runs on the after_tools event)
      │  1. detects the  data:image/…;base64,…  URL in the result
      │  2. uploads the bytes to oo-api → gets back a short /img URL
      │  3. replaces the tool message with a short placeholder
      │  4. inserts a user message: { "type": "image_url", "image_url": {"url": "…/img/…"} }
      ▼
next LLM call  →  the model SEES the image (vision), not base64 text
```

进入消息历史的只有约 70 字节的 `/img` URL，从来不是 base64，所以截图不会撑大回放的上下文或会话日志。上传需要 `OPENONION_API_KEY`（由 `co init` 设置）；oo-api 保存图片内容，并在调用时按服务商的需要提供（例如 Gemini 不能抓取 URL，就直接内嵌图片）。

**为什么用插件，而不是由 read_file 自己做**？工具的返回值只能变成*文本*的工具消息。要把图片放进对话，就得修改消息列表，而这只有在 `after_tools` 事件上才安全，所以由插件来做。浏览器截图走的也是同一条路。

**由此带来的结果**：只有智能体带有 [image_result_formatter](/useful-plugins/image-result-formatter) 插件，图片才能传到模型。`minimal` 模板默认启用它；单独的 `Agent(...)` 没有启用，请加上 `plugins=[image_result_formatter]`。

## 依赖

Python 包随 connectonion 一起安装（没有延迟导入，也没有“缺少软件包”的备用处理，它们是真正的依赖）：

- `pypdf`：PDF 文本
- `python-pptx`：PowerPoint 幻灯片文本
- `python-docx`：Word 文档文本
- `charset-normalizer`：检测文本编码

系统工具：`PATH` 里要有 **ffmpeg**，只有视频需要（它不是 pip 包，请用 `brew install ffmpeg` / `apt install ffmpeg` 安装）。音频和视频的转写使用基于 Gemini 的 `transcribe()`，需要 `co auth`（托管 key）；音频不需要 ffmpeg。

## 另见

- [image_result_formatter](/useful-plugins/image-result-formatter)：把图片 data URL 变成视觉模型能看到的真正图片
- [FileTools](/useful-tools/file-tools)：内置的轻量文本 read_file（行号、先读后改）
