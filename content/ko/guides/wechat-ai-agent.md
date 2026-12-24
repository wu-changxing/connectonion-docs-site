---
title: "WeChat을 Codex, Claude Code, Hermes, OpenClaw에 연동하는 방법"
description: "위챗(WeChat)을 AI 에이전트에 연결하는 방법은 두 가지입니다. WeChat에서 Codex, Claude Code, Hermes, OpenClaw에 메시지를 보내거나, 에이전트가 내 채팅을 읽게 할 수 있습니다. 각각 무엇이 필요한지 정리했습니다."
heading: "WeChat을 Codex, Claude Code, Hermes, OpenClaw에 연결하는 방법"
lead: "WeChat을 AI 에이전트에 연결하는 방법은 두 가지입니다. WeChat에서 Codex, Claude Code, Hermes, OpenClaw에 메시지를 보내거나, 에이전트가 내 채팅을 읽게 할 수 있습니다. 각각 무엇이 필요한지 정리했습니다."
source: "95421fec2f00"
anchors: ["pick-the-one-you-need","openclaw-message-it-from-wechat","hermes-message-it-from-wechat","codex-or-claude-code-add-a-bridge","let-codex-or-claude-code-read-your-wechat-history","need-it-in-a-group-use-feishu-or-lark","faq","can-i-message-connectonion-from-wechat","can-the-agent-join-a-wechat-group","can-my-wechat-account-be-banned","is-there-a-wechat-mcp-server-in-connectonion","can-doubao-read-my-wechat-chats-with-this","related"]
---

WeChat 연동이라고 하면 보통 서로 다른 두 가지를 뜻합니다. **WeChat에서 에이전트에 메시지를 보내려면** iLink라고도 부르는 WeChat의 ClawBot 채널을 쓰세요. OpenClaw와 Hermes는 QR 코드로 여기에 연결합니다. Codex와 Claude Code에는 cc-connect 같은 오픈소스 브리지가 필요합니다. **에이전트가 내 WeChat 기록을 읽게 하려면** Mac에서 `co wechat`을 쓰세요. 읽기 전용입니다. 현재 ConnectOnion이 지원하는 것은 두 번째뿐이며, 아직 WeChat에서 ConnectOnion에 말을 걸 수는 없습니다.

Python 3.11 이상이 필요합니다. 설치된 버전은 `python3 --version`으로 확인하세요.

## 1. 필요한 방법 고르기

| 하고 싶은 일 | 사용할 것 | 알아 둘 점 |
| --- | --- | --- |
| WeChat에서 OpenClaw에 메시지 보내기 | Tencent의 OpenClaw 플러그인 | 일대일 채팅만 가능, 그룹 불가 |
| WeChat에서 Hermes에 메시지 보내기 | `hermes gateway setup`의 Weixin 옵션 | 개인용 WeChat. WeCom은 별도 설정 |
| WeChat에서 Codex나 Claude Code에 일 시키기 | cc-connect 또는 비슷한 브리지 | 일대일 채팅만 가능. 사용할 수 있는 사람을 제한하세요 |
| [WorkBuddy가 내 WeChat 기록을 읽게 하기](/guides/workbuddy-wechat) | WorkBuddy가 로컬 명령을 실행할 수 있다면 Mac에서 `co wechat`(테스트하지 않음) | 읽기 전용 |
| Codex나 Claude Code가 내 WeChat 기록을 읽게 하기 | `co wechat` | Mac 전용, 읽기 전용 |
| 그룹 채팅에 에이전트 넣기 | Feishu 또는 Lark 봇 | 그룹에서 동작, 공개 주소 불필요 |

## 2. OpenClaw: WeChat에서 메시지 보내기

이 플러그인은 Tencent의 Weixin 팀이 관리합니다. OpenClaw가 실행되는 컴퓨터에서 아래 명령을 실행한 뒤 WeChat으로 코드를 스캔하세요. [OpenClaw WeChat 페이지](https://docs.openclaw.ai/channels/wechat)에서 버전 제한과 누가 내 봇에 접근할 수 있는지 확인할 수 있습니다.

```bash
npx -y @tencent-weixin/openclaw-weixin-cli install
openclaw channels login --channel openclaw-weixin
```

## 3. Hermes: WeChat에서 메시지 보내기

설정에서 **Weixin**을 고르고 코드를 스캔하세요. 개인용 WeChat입니다. [Hermes Weixin 페이지](https://hermesagent.com/docs/user-guide/messaging/weixin)를 참고하세요.

```bash
hermes gateway setup
```

## 4. Codex 또는 Claude Code: 브리지 추가하기

둘 다 WeChat 채널이 내장되어 있지 않으므로, 내 컴퓨터에서 실행되는 프로그램이 메시지를 전달해야 합니다. [cc-connect](https://github.com/chenhg5/cc-connect)는 둘 다 지원하는 브리지 중 하나입니다. 설치하고 에이전트용 프로젝트를 설정한 다음, 아래 명령으로 WeChat을 연결하세요. `allow_from`은 본인의 사용자 ID로 설정하세요. cc-connect의 [WeChat 가이드](https://github.com/chenhg5/cc-connect/blob/main/docs/weixin.md)에 따르면 이 값을 비워 두면 누구나 쓸 수 있습니다.

```bash
cc-connect weixin setup --project my-project
```

## 5. Codex나 Claude Code가 WeChat 기록을 읽게 하기

위의 브리지는 봇에게 보낸 메시지만 볼 수 있습니다. 내 채팅을 검색하거나 그룹 대화를 요약하려면 Mac에서 `co wechat`을 쓰세요. 처음 실행할 때 전체 디스크 접근 권한을 요청하고 데이터베이스 키를 추출하는데, 이 과정에서 다시 서명한 WeChat 사본을 실행합니다. 먼저 [위험성과 전체 단계](/guides/claude-code-wechat)를 읽어 보세요.

```bash
pip install connectonion
co init
co skills link
co wechat
```

## 6. 그룹에서 써야 한다면 Feishu나 Lark를 쓰세요

WeChat 채널에는 봇을 그룹에 추가할 방법이 없습니다. `co feishu`는 내 Feishu 워크스페이스에 봇을 만들어 주고, 이 봇은 그룹에 추가할 수 있습니다. 그러면 Codex나 Claude Code가 그 그룹에서 답합니다. [Feishu 가이드](/guides/claude-code-feishu)를 참고하세요.

```bash
co auth feishu
co feishu consume --once -- codex exec -
```

## 자주 묻는 질문

### WeChat에서 ConnectOnion에 메시지를 보낼 수 있나요?

아직은 안 됩니다. `co wechat`은 읽기만 합니다. 이 요청은 [이슈 #3266](https://github.com/openonion/connectonion/issues/3266) "talk to your ConnectOnion agent from WeChat through the ClawBot plugin"으로 공개되어 있습니다.

### 에이전트가 WeChat 그룹에 들어갈 수 있나요?

이 채널로는 안 됩니다. OpenClaw와 cc-connect 문서 모두 일대일 채팅만 처리한다고 설명합니다.

### WeChat 계정이 정지될 수 있나요?

그런 일이 없다고 장담할 수 있는 사람은 없습니다. ClawBot은 WeChat의 자체 채널이지만, WeChat 앱을 흉내 내는 도구는 그렇지 않습니다. `co wechat`은 아무것도 보내지 않지만, 키를 추출하는 단계에서 다시 서명한 WeChat 사본을 실행하며, Tencent는 이런 사본을 지원하지 않습니다.

### ConnectOnion에 WeChat MCP 서버가 있나요?

없습니다. `co wechat`은 명령어이므로 셸이 있는 에이전트라면 서버를 설정하지 않고 쓸 수 있습니다. [CLI와 MCP 비교](/guides/cli-vs-mcp)를 참고하세요.

### 이걸로 Doubao가 내 WeChat 채팅을 읽을 수 있나요?

Doubao는 테스트하지 않았습니다. `co wechat`은 Codex나 Claude Code처럼 Mac에서 명령을 실행할 수 있는 에이전트와 함께 동작합니다.

## 관련 문서

- [中文版：微信怎么接入 Codex、Claude Code、Hermes 和 OpenClaw](/zh/guides/wechat-ai-agent)
- [Claude Code나 Codex가 WeChat 채팅을 읽게 하기](/guides/claude-code-wechat)
- [Claude Code·Codex Feishu·Lark 연동](/guides/claude-code-feishu)
- [AI 에이전트 WhatsApp 연동](/guides/ai-agent-whatsapp)

2026-12-23 업데이트. co 명령어는 ConnectOnion 1.9.8의 도움말과 대조해 확인했습니다. OpenClaw, Hermes, cc-connect 단계는 각 공개 문서를 따른 것이며 직접 실행해 보지는 않았습니다.
