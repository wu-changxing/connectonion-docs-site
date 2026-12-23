---
title: "Claude Code·Codex용 TikTok CLI: 지금 되는 것 | ConnectOnion"
description: "co tiktok은 동영상 파일과 캡션을 확인하고 게시 계획을 출력합니다. 아직 업로드나 게시는 하지 않습니다. 지금 되는 것과 안전하게 게시하는 방법을 확인하세요."
heading: "Claude Code나 Codex로 TikTok에 게시할 수 있나요? 현재 CLI가 하는 일"
lead: "co tiktok은 동영상 파일과 캡션을 확인하고 게시 계획을 출력합니다. 아직 업로드나 게시는 하지 않습니다. 지금 되는 것과 안전하게 게시하는 방법을 확인하세요."
source: "c02ebf4df14b"
anchors: ["install-co","check-the-file-and-caption","ask-your-agent-for-captions","upload-it-yourself","faq","why-doesn39t-it-upload","can-it-read-views-or-comments","which-video-site-can-it-upload-to","is-there-an-official-tiktok-api","related"]
---

`co tiktok`으로는 아직 안 됩니다. 지금은 동영상 파일, 캡션, 계정 이름을 확인하고 게시 계획을 출력합니다. 동영상을 업로드하거나, 초안을 저장하거나, 게시하지 않습니다. Claude Code나 Codex가 캡션을 쓰고 계획을 확인할 수 있고, 동영상은 TikTok Studio에서 직접 올립니다. `co tiktok`은 실험 기능입니다.

Python 3.11 이상이 필요합니다. 설치된 버전은 `python3 --version`으로 확인하세요.

## 1. co 설치

이 작업에는 TikTok 로그인이 필요 없습니다.

```bash
pip install connectonion
co init
co skills link
```

## 2. 파일과 캡션 확인하기

계획에는 파일 크기, 파일의 지문 값, 정확한 캡션이 나옵니다. 캡션은 최대 2,200자까지 쓸 수 있습니다. 계정 이름이 맞는지는 확인하지 않습니다.

```bash
co tiktok post clip.mp4 --caption "Lantern launch day" --account @yourhandle
```

![로컬 계획을 출력하고 TikTok 초안, 업로드, 게시물이 만들어지지 않았다고 알려 주는 co tiktok post](/guides-img/tiktok.png)

## 3. 에이전트에게 캡션 요청하기

예를 들면 이렇게 말하세요. "clip.mp4에 쓸 150자 미만의 캡션 세 개를 쓰고, 내가 하나를 고르면 co tiktok post를 실행해 확인해 줘."

## 4. 직접 업로드하기

TikTok Studio를 열어 파일을 고르고, 캡션을 붙여 넣고, 볼 수 있는 사람을 설정하세요. 게시하기 전에 최종 게시물을 확인할 수 있습니다.

```bash
co browser tab open tiktok --who me --for "upload one video"
co browser -t tiktok go_to https://www.tiktok.com/tiktokstudio/upload
```

## 자주 묻는 질문

### 왜 업로드하지 않나요?

실제 계정으로 게시하는 것을 믿을 만한 수준까지 테스트하지 못했습니다. 그때까지는 `--confirm`을 붙여도 명령이 거부합니다.

### 조회수나 댓글을 읽을 수 있나요?

아니요.

### 어떤 동영상 사이트에 업로드할 수 있나요?

YouTube입니다. [co youtube](/guides/claude-code-youtube)는 미리보기 후에 업로드하며, 새 동영상은 기본적으로 비공개입니다.

### 공식 TikTok API가 있나요?

TikTok에는 Content Posting API가 있고, 앱이 공개로 게시하려면 TikTok의 심사를 통과해야 합니다. `co tiktok`은 이 API를 쓰지 않습니다.

## 관련 문서

- [co tiktok 레퍼런스](/cli/tiktok)
- [Claude Code·Codex로 YouTube에 업로드하기](/guides/claude-code-youtube)
- [AI 에이전트에 로그인된 브라우저 연결하기](/guides/ai-agent-browser)

2026-12-23 업데이트. 게시 계획은 ConnectOnion 1.9.9a5로 실행했습니다. 아무것도 업로드하지 않았습니다.
