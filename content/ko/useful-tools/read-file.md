---
title: "read_file: 모든 파일을 읽는 에이전트 도구 | ConnectOnion"
description: "텍스트, 이미지, PDF, PowerPoint, Word, 오디오, 영상까지 어떤 파일이든 읽어 추출한 내용을 에이전트에 넘기는, 복사해서 쓰는 도구입니다."
heading: "read_file"
lead: "텍스트, 이미지, PDF, PowerPoint, Word, 오디오, 영상까지 어떤 파일이든 읽어 추출한 내용을 에이전트에 넘기는, 복사해서 쓰는 도구입니다."
source: "8f3512a99a68"
anchors: ["quick-start","supported-formats","supersedes-the-built-in-readfile","how-images-reach-the-vision-model","dependencies","see-also"]
---

파일 경로를 주면 내용을 돌려받습니다. 그 내용으로 무엇을 할지는 에이전트가 정합니다. 이미지는 모델의 비전 입력으로도 들어가므로 모델이 직접 *보고* 설명할 수 있습니다.

## 빠른 시작

`read_file`은 복사해서 쓰는 도구라 패키지에서 import하지 않습니다. 프로젝트에 복사하세요.

```bash
co copy read_file        # → ./tools/read_file.py
```

에이전트에 넘기세요. 이미지가 비전 모델에 전달되도록 [image_result_formatter](/useful-plugins/image-result-formatter) 플러그인을 추가하세요.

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

## 지원 형식

도구 하나가 파일 확장자에 따라 알맞게 처리합니다.

| 확장자 | 반환값 |
| --- | --- |
| .txt .md .csv .json .tex + 코드 | 파일의 텍스트 그대로(UTF-8, 중국어는 GB18030) |
| .png .jpg .jpeg .gif .webp | 비전 모델이 보는 `data:image/…;base64,…` URL |
| .pdf | 추출한 텍스트, 페이지마다 한 섹션 |
| .pptx | 각 슬라이드의 텍스트 |
| .docx | 문서의 텍스트 |
| .mp3 .wav .m4a …(오디오) | 받아쓴 텍스트(`transcribe()` 사용) |
| .mp4 .mov .mkv …(영상) | **오디오** 트랙을 받아쓴 텍스트(ffmpeg → `transcribe()`) |

예전 바이너리 형식인 `.ppt` / `.doc`, 텍스트가 없는 스캔 PDF, `ffmpeg`가 없는 경우에는 해결 방법을 알 수 있는 `Error: …` 문자열을 반환합니다. 영상은 오디오만 읽으므로, 소리 없는 화면 녹화에서는 받아쓸 내용이 없습니다.

### 내장 read_file을 대체합니다

이 도구는 [FileTools](/useful-tools/file-tools)에 내장된 가벼운 텍스트 리더(텍스트 + 줄 번호)와 이름이 같은 `read_file`입니다. 더 무거운 형식이 필요할 때 복사해서 쓰고, 둘 다 넘기지 말고 하나만 넘기세요.

## 이미지가 비전 모델에 전달되는 방식

이미지를 읽는 것은 도구가 OCR을 하거나 캡션을 다는 것이 **아닙니다**. `read_file`은 이미지 *데이터*만 만들고, 별도의 플러그인이 이를 모델이 실제로 볼 수 있는 형태로 바꿉니다.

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

메시지 기록에는 약 70바이트의 `/img` URL만 들어가고 base64는 절대 들어가지 않습니다. 그래서 스크린샷 때문에 다시 재생되는 컨텍스트나 세션 로그가 커지지 않습니다. 업로드에는 `OPENONION_API_KEY`가 필요합니다(`co init`이 설정합니다). oo-api는 데이터를 저장했다가 호출할 때 제공업체에 맞는 형태로 만들어 줍니다(예: URL을 가져올 수 없는 Gemini에는 데이터를 직접 넣습니다).

**왜 read_file이 직접 하지 않고 플러그인이 하나요?** 도구의 반환값은 *텍스트* 도구 메시지만 될 수 있습니다. 대화에 이미지를 넣으려면 메시지 목록을 수정해야 하는데, 이는 `after_tools` 이벤트에서만 안전합니다. 그래서 플러그인이 합니다. 브라우저 스크린샷도 같은 경로를 씁니다.

**결과:** 에이전트에 [image_result_formatter](/useful-plugins/image-result-formatter) 플러그인이 있어야만 이미지가 모델에 전달됩니다. `minimal` 템플릿은 이 플러그인을 기본으로 켜지만, 아무것도 붙이지 않은 `Agent(...)`에는 없으므로 `plugins=[image_result_formatter]`를 추가하세요.

## 의존성

Python 패키지는 connectonion과 함께 설치됩니다(지연 import도, "패키지 없음" 대체 처리도 없는 실제 의존성입니다).

- `pypdf`: PDF 텍스트
- `python-pptx`: PowerPoint 슬라이드 텍스트
- `python-docx`: Word 문서 텍스트
- `charset-normalizer`: 텍스트 인코딩 감지

시스템 도구: `PATH`에 있는 **ffmpeg**. 영상에만 필요합니다(pip 패키지가 아니며 `brew install ffmpeg` / `apt install ffmpeg`로 설치). 오디오와 영상 받아쓰기는 Gemini 기반 `transcribe()`를 사용하므로 `co auth`(관리형 키)가 필요합니다. 오디오에는 ffmpeg가 필요 없습니다.

## 함께 보기

- [image_result_formatter](/useful-plugins/image-result-formatter): 이미지 data URL을 비전 모델이 볼 수 있는 실제 이미지로 바꿉니다
- [FileTools](/useful-tools/file-tools): 내장된 가벼운 텍스트용 read_file(줄 번호, 편집 전 읽기)
