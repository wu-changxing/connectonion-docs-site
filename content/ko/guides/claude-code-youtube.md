---
title: "Claude Code·Codex로 YouTube 업로드하는 방법 | ConnectOnion"
description: "co youtube로 터미널에서 동영상을 업로드하고, 제목을 수정하고, 채널 수치를 읽으세요. 업로드할 때마다 미리보기 코드가 필요하므로 실수로 올라가는 일이 없습니다."
heading: "Claude Code나 Codex로 YouTube에 업로드하는 방법"
lead: "co youtube로 터미널에서 동영상을 업로드하고, 제목을 수정하고, 채널 수치를 읽으세요. 업로드할 때마다 미리보기 코드가 필요하므로 실수로 올라가는 일이 없습니다."
source: "e5315cad9f0b"
anchors: ["install-co-and-connect-google","find-your-channel-id","preview-the-upload","upload-it","ask-your-agent","faq","can-it-publish-a-video-as-public","can-it-upload-shorts","can-it-upload-to-tiktok-as-well","can-it-read-another-channel","do-i-need-a-youtube-mcp-server","is-there-a-skill-for-youtube","related"]
---

`co auth google`을 실행한 다음, Claude Code나 Codex에게 `co youtube put --dry-run`으로 업로드를 준비해 달라고 하세요. 정확한 계획과 확인 코드를 출력합니다. 업로드는 그 코드를 넣어 명령을 다시 실행해야만 이루어지며, 새 동영상은 기본적으로 비공개입니다. 같은 명령어로 채널 정보를 읽고 제목과 설명도 수정할 수 있습니다.

Python 3.11 이상이 필요합니다. 설치된 버전은 `python3 --version`으로 확인하세요.

## 1. co를 설치하고 Google 연결하기

YouTube가 추가되기 전에 Google을 연결했다면 `co auth google`을 다시 실행하세요.

```bash
pip install connectonion
co init
co skills link
co auth google
```

## 2. 채널 ID 찾기

`UC`로 시작하는 `id`입니다. 업로드에 이 ID가 필요하므로 동영상이 엉뚱한 채널에 올라갈 수 없습니다.

```bash
co youtube channel @yourhandle
```

## 3. 업로드 미리보기

아무것도 전송하지 않습니다. 계획에서 파일, 제목, 채널, 공개 범위를 확인하세요.

```bash
co youtube put clip.mp4 --title "Demo" --channel UCxxxxxxxxxxxxxxxxxxxxxx --dry-run
```

![채널 정보와, 공개 범위가 비공개이고 확인 코드가 있는 업로드 미리보기를 보여 주는 co youtube](/guides-img/youtube.png)

## 4. 업로드하기

미리보기가 출력한 명령을 복사하세요. `--confirm`과 코드로 끝납니다. 제목이나 파일을 바꾸면 이전 코드는 동작하지 않으므로 다시 미리보기를 해야 합니다.

## 5. 에이전트에게 요청하기

이렇게 말해 보세요. "clip.mp4에 쓸 제목 세 개를 쓰고, 내가 하나를 고르면 업로드 미리보기를 보여 줘." 공개 전환은 동영상을 직접 본 뒤 YouTube Studio에서 하세요.

## 자주 묻는 질문

### 동영상을 공개로 게시할 수 있나요?

업로드에는 `--privacy` 옵션이 있고 기본값은 비공개입니다. Google이 검증하지 않은 앱의 업로드는 비공개로 제한될 수 있으므로 YouTube Studio에서 결과를 확인하세요.

### Shorts를 업로드할 수 있나요?

파일을 그대로 업로드합니다. Shorts로 분류할지는 YouTube가 화면 비율과 길이를 보고 결정합니다.

### TikTok에도 업로드할 수 있나요?

아니요. [co tiktok](/cli/tiktok)은 게시 계획을 확인할 수 있지만 업로드는 하지 않습니다.

### 다른 채널을 읽을 수 있나요?

네, 공개 정보와 최근 업로드를 읽을 수 있습니다. `co youtube list @YouTube`를 쓰세요.

### YouTube MCP 서버가 필요한가요?

아니요. `co youtube`는 평범한 명령어입니다. 사용법은 `co youtube --help`에 나오고, 셸이 있는 에이전트라면 무엇이든 실행할 수 있습니다. 이미 MCP 서버를 쓰고 있다면 그대로 써도 됩니다. [CLI와 MCP 비교](/guides/cli-vs-mcp)를 참고하세요.

### YouTube용 스킬이 있나요?

네, `co-google`입니다. `co skills link`를 실행하면 이 스킬이 Claude Code와 Codex에 추가되어, 두 에이전트가 `co youtube`를 언제 써야 하는지 알게 됩니다. 선택 사항입니다. 스킬이 없어도 요청하면 에이전트가 이 명령어를 실행할 수 있습니다.

## 관련 문서

- [co youtube 레퍼런스](/cli/youtube)
- [co tiktok 레퍼런스](/cli/tiktok)
- [Claude Code·Codex Google Drive 연동](/guides/claude-code-google-drive)

2026-12-22 업데이트. 스크린샷은 Mac의 ConnectOnion 1.9.9a5에서 찍었습니다. 명령어는 안정 버전 1.9.8의 도움말과 대조해 확인했습니다.
