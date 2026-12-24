---
title: "read_file：PDF・Word・画像・音声も読むツール | ConnectOnion"
description: "テキスト、画像、PDF、PowerPoint、Word、音声、動画など、どんなファイルも読めるツールです。コピーして使い、取り出した内容をエージェントに渡せます。"
heading: "read_file"
lead: "テキスト、画像、PDF、PowerPoint、Word、音声、動画など、どんなファイルも読めるツールです。コピーして使い、取り出した内容をエージェントに渡せます。"
source: "8f3512a99a68"
anchors: ["quick-start","supported-formats","supersedes-the-built-in-readfile","how-images-reach-the-vision-model","dependencies","see-also"]
---

ファイルのパスを渡すと、内容が返ってきます。それをどう使うかはエージェントが決めます。画像はモデルの視覚に直接届くので、エージェントが画像を*見て*説明できます。

## クイックスタート

`read_file` はコピーして使うツールで、パッケージからはインポートしません。プロジェクトにコピーしてください。

```bash
co copy read_file        # → ./tools/read_file.py
```

エージェントに渡します。画像がビジョンモデルに届くように、[image_result_formatter](/useful-plugins/image-result-formatter) プラグインも追加します。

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

## 対応する形式

ツールは 1 つで、ファイルの拡張子によって処理が決まります。

| 拡張子 | 返す内容 |
| --- | --- |
| .txt .md .csv .json .tex + コード | ファイルのテキストをそのまま（UTF-8、中国語の場合は GB18030） |
| .png .jpg .jpeg .gif .webp | ビジョンモデルが見る `data:image/…;base64,…` URL |
| .pdf | 抽出したテキスト（1 ページにつき 1 セクション） |
| .pptx | 各スライドのテキスト |
| .docx | 文書のテキスト |
| .mp3 .wav .m4a …（音声） | 文字起こし（`transcribe()` を使用） |
| .mp4 .mov .mkv …（動画） | **音声**トラックの文字起こし（ffmpeg → `transcribe()`） |

古いバイナリ形式の `.ppt` / `.doc`、スキャンされた（テキストのない）PDF の場合や、`ffmpeg` がない場合は、対処方法のわかる `Error: …` の文字列を返します。動画で読むのは音声だけなので、無音の画面録画からは何も書き起こせません。

### 組み込みの read_file の置き換え

このツールは、[FileTools](/useful-tools/file-tools) に組み込まれた軽量なテキスト読み取り（テキスト + 行番号）と同じ `read_file` という名前です。重い形式を扱う必要があるときに、こちらをコピーして使ってください。渡すのはどちらか一方だけで、両方は渡さないでください。

## 画像がビジョンモデルに届く仕組み

画像を読むといっても、このツールが OCR や画像の説明をするわけでは**ありません**。`read_file` は画像の*データ*を作るだけです。それをモデルが実際に見られる形に変えるのは、別のプラグインです。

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

メッセージ履歴に入るのは約 70 バイトの `/img` URL だけで、base64 が入ることはありません。そのため、スクリーンショットで再送されるコンテキストやセッションのログが膨らむことはありません。アップロードには `OPENONION_API_KEY`（`co init` で設定されます）が必要です。oo-api はデータを保存し、呼び出し時にプロバイダーに合わせた形で渡します（たとえば、URL を取得できない Gemini にはインラインで埋め込みます）。

**なぜ read_file 自体ではなく、プラグインなのか？** ツールの戻り値は、*テキスト*のツールメッセージにしかなりません。会話に画像を入れるにはメッセージのリストを変更する必要があり、それを安全に行えるのは `after_tools` イベントのときだけです。そのため、プラグインが担当します。ブラウザのスクリーンショットも同じ経路を使います。

**その結果：** 画像がモデルに届くのは、エージェントに [image_result_formatter](/useful-plugins/image-result-formatter) プラグインがある場合だけです。`minimal` テンプレートではデフォルトで有効ですが、素の `Agent(...)` では有効になりません。`plugins=[image_result_formatter]` を追加してください。

## 依存関係

Python パッケージは connectonion に同梱されています（遅延インポートも、「パッケージがない」場合の代替処理もない、正式な依存関係です）。

- `pypdf`：PDF のテキスト
- `python-pptx`：PowerPoint のスライドのテキスト
- `python-docx`：Word 文書のテキスト
- `charset-normalizer`：テキストの文字コードの判定

システムツール：動画の場合だけ、`PATH` に **ffmpeg** が必要です（pip パッケージではありません。`brew install ffmpeg` / `apt install ffmpeg`）。音声と動画の文字起こしには Gemini ベースの `transcribe()` を使い、`co auth`（マネージドキー）が必要です。音声に ffmpeg は不要です。

## 関連項目

- [image_result_formatter](/useful-plugins/image-result-formatter)：画像の data URL を、ビジョンモデルが見られる本物の画像に変える
- [FileTools](/useful-tools/file-tools)：組み込みの軽量なテキスト用 read_file（行番号、編集前の読み取りの検証）
