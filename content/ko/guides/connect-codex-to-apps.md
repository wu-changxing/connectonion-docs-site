---
title: "Codex 앱 연동: CLI로 연결하는 방법 | ConnectOnion"
description: "Codex는 co 명령어로 Gmail, Slack, Notion, YouTube를 쓸 수 있지만 샌드박스가 네트워크를 막습니다. 범위를 좁힌 규칙 하나면 해결됩니다. 직접 테스트한 단계입니다."
heading: "Codex를 Gmail, Slack, Notion 등의 앱에 연결하는 방법"
lead: "Codex는 co 명령어로 Gmail, Slack, Notion, YouTube를 쓸 수 있지만 샌드박스가 네트워크를 막습니다. 범위를 좁힌 규칙 하나면 해결됩니다. 직접 테스트한 단계입니다."
source: "5bc2dac8d45b"
anchors: ["install-co-and-link-its-skills","recognise-the-sandbox-error","allow-the-commands-you-trust","check-a-rule-before-you-rely-on-it","ask-codex","faq","why-does-co-work-in-my-terminal-but-fail-in-codex","should-i-turn-the-sandbox-off-instead","can-chatgpt-in-a-browser-use-this","can-co-use-the-connectors-i-added-in-codex","related"]
---

ConnectOnion을 설치하고 `co skills link`를 실행하세요. 이 명령은 스킬을 `~/.codex/skills`에도 링크합니다. 많이들 놓치는 부분은 샌드박스입니다. 초기 상태의 Codex 환경에서 테스트했을 때, 규칙을 추가하기 전까지 `co`가 네트워크 오류로 실패했습니다. 믿을 수 있는 `co` 명령에 `prefix_rule`을 추가하면 Codex가 그 명령만 샌드박스 밖에서 실행하고 나머지는 모두 안에 둡니다.

Python 3.11 이상이 필요합니다. 설치된 버전은 `python3 --version`으로 확인하세요.

## 1. co를 설치하고 스킬 링크하기

`co auth google`처럼 쓰려는 앱도 함께 연결하세요.

```bash
pip install connectonion
co init
co skills link
co auth google
```

## 2. 샌드박스 오류 알아보기

규칙이 없으면 인터넷이 필요한 명령은 내 터미널에서는 되더라도 Codex 안에서는 실패합니다. 테스트에서는 `co youtube`가 "YouTube request failed"를, `co search`가 "could not connect"를 출력했습니다. 다시 로그인해도 해결되지 않습니다.

## 3. 믿을 수 있는 명령 허용하기

`~/.codex/rules/default.rules`를 만드세요. 각 규칙은 명령의 앞부분과 일치하는지 보므로, 첫 번째 규칙은 `co youtube`에만 적용됩니다. 그런 다음 Codex를 다시 시작하세요. 규칙은 [Codex의 실험 기능](https://developers.openai.com/codex/rules)입니다.

```python
prefix_rule(pattern=["co", "youtube"], decision="allow")
prefix_rule(pattern=["co", "gmail", "inbox"], decision="allow")
prefix_rule(pattern=["co", "gmail", "read"], decision="allow")
prefix_rule(pattern=["co", "gmail", "send"], decision="prompt")
```

## 4. 쓰기 전에 규칙 확인하기

명령을 실행하지 않고 판정 결과와 거기에 적용된 규칙을 출력합니다.

```bash
codex execpolicy check --rules ~/.codex/rules/default.rules -- co youtube channel @YouTube
```

## 5. Codex에게 요청하기

`codex exec`는 요청 하나를 실행하고 종료하므로 스크립트와 예약 작업에 알맞습니다.

```bash
codex exec "Use co to find how many subscribers the YouTube channel @YouTube has. One sentence."
```

![codex exec가 co를 실행하고 YouTube 채널 구독자가 4,690만 명이라고 답하는 모습](/guides-img/codex.png)

## 자주 묻는 질문

### co가 터미널에서는 되는데 왜 Codex에서는 실패하나요?

Codex는 네트워크 접근을 막을 수 있는 샌드박스에서 명령을 실행합니다. `decision="allow"`인 `prefix_rule`은 일치하는 명령을 샌드박스 밖에서 실행합니다.

### 대신 샌드박스를 꺼야 하나요?

아니요. 그러면 모든 명령에 대한 보호가 사라집니다. 범위를 좁힌 규칙은 지정한 명령에만 적용됩니다.

### 브라우저의 ChatGPT에서도 쓸 수 있나요?

아니요. ChatGPT는 내 컴퓨터에서 프로그램을 실행할 수 없습니다. Codex는 할 수 있습니다.

### Codex에 추가한 커넥터를 co에서 쓸 수 있나요?

네. [`co mcp`](/guides/codex-mcp-from-terminal)로 어느 터미널에서든 호출할 수 있습니다.

## 관련 문서

- [Codex WeChat 연동](/guides/codex-wechat)
- [Codex Feishu 연동](/guides/codex-feishu)
- [Codex Gmail 연동](/guides/codex-gmail)
- [터미널에서 Codex MCP 서버 사용하기](/guides/codex-mcp-from-terminal)
- [Claude Code·Codex Gmail 연동](/guides/claude-code-gmail)
- [Claude Code에 앱 연결하기](/guides/connect-claude-code-to-apps)
- [코딩 에이전트용 Google 검색 CLI](/ko/guides/google-search-cli)

2026-12-22 업데이트. 스크린샷은 Mac의 ConnectOnion 1.9.9a5에서 찍었습니다. 명령어는 안정 버전 1.9.8의 도움말과 대조해 확인했습니다. 샌드박스 테스트에는 codex-cli 0.179.0을 사용했습니다.
