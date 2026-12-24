---
title: "Hermes Agent 앱 연동: CLI로 연결하는 방법 | ConnectOnion"
description: "설정 하나로 Hermes Agent에 co 스킬의 위치를 알려 주면 셸에서 Gmail, Slack, Notion 등을 쓸 수 있습니다. cron 작업을 실행하기 전에 알아 둘 점도 다룹니다."
heading: "Hermes Agent를 Gmail, Slack, Notion 등의 앱에 연결하는 방법"
lead: "설정 하나로 Hermes Agent에 co 스킬의 위치를 알려 주면 셸에서 Gmail, Slack, Notion 등을 쓸 수 있습니다. cron 작업을 실행하기 전에 알아 둘 점도 다룹니다."
source: "b292777e4ad8"
anchors: ["install-co-and-link-its-skills","tell-hermes-where-the-skills-are","check-that-they-appear","ask-for-something","keep-scheduled-jobs-careful","faq","can-hermes-change-the-co-skills","hermes-already-connects-to-whatsapp-and-slack-why-use-co","which-model-does-it-need","related"]
---

Hermes Agent는 스킬을 `~/.hermes/skills`에 보관하며 Claude Code 폴더는 살펴보지 않습니다. ConnectOnion을 설치하고 `co skills link`를 실행한 다음, `~/.hermes/config.yaml`의 `skills.external_dirs`에 `~/.claude/skills`를 추가하세요. 그러면 Hermes가 `co` 스킬을 나열하고, 터미널 도구로 `co`를 실행해 내 앱을 쓸 수 있습니다.

Python 3.11 이상이 필요합니다. 설치된 버전은 `python3 --version`으로 확인하세요.

## 1. co를 설치하고 스킬 링크하기

`co auth google`처럼 앱도 하나 연결하세요.

```bash
pip install connectonion
co init
co skills link
co auth google
```

## 2. Hermes에 스킬 위치 알려 주기

`~/.hermes/config.yaml`에 추가하세요. 파일에 이미 `skills:` 섹션이 있다면 마지막 두 줄만 그 안에 넣으세요.

```yaml
skills:
  external_dirs:
    - ~/.claude/skills
```

## 3. 스킬이 보이는지 확인하기

Hermes가 다른 폴더에서 읽는 스킬은 source 열에 `external`로 표시됩니다.

```bash
hermes skills list | grep co-
```

![source가 external이고 status가 enabled인 co 스킬 16개를 보여 주는 hermes skills list](/guides-img/hermes.png)

## 4. 요청하기

터미널에서 `-q`를 쓰면 질문과 함께 채팅이 열립니다. 답만 하고 종료하게 하려면 `--oneshot`을 붙이세요.

```bash
hermes chat --oneshot -q "Use co to list my unread Gmail and tell me what needs a reply."
```

## 5. 예약 작업은 조심해서 쓰기

Hermes는 일정에 따라 작업을 실행할 수 있습니다. 승인할 사람이 없으면 위험하다고 판단한 명령을 기본적으로 거부합니다. 이 검사는 위험한 셸 명령을 찾는 것이므로 이메일 발송까지 막아 줄 것이라고 기대하지 마세요. 예약 작업에는 읽기 전용 지시만 주세요.

## 자주 묻는 질문

### Hermes가 co 스킬을 바꿀 수 있나요?

네. Hermes 문서에 따르면 외부 폴더는 쓰기로부터 보호되지 않습니다. 스킬이 수정되었다면 `co skills link`를 다시 실행하거나 ConnectOnion을 다시 설치해 원본을 되돌리세요.

### Hermes는 이미 WhatsApp과 Slack에 연결되는데 왜 co를 쓰나요?

Hermes의 메시징 기능은 그 앱들에서 Hermes와 대화하게 해 줍니다. `co`는 Hermes가 내 계정으로 일하게 해 줍니다. 메일을 검색하고, Drive 파일을 읽고, 캘린더를 확인할 수 있습니다.

### 어떤 모델이 필요한가요?

Hermes에 설정한 모델 중 터미널 도구를 쓸 수 있는 것이면 됩니다.

## 관련 문서

- [DeepSeek Harness와 Telegram·GitHub 연동](/guides/deepseek-harness-integrations)
- [Hermes Agent WeChat 연동](/guides/hermes-agent-wechat)
- [Hermes Agent Feishu 연동](/guides/hermes-agent-feishu)
- [Hermes Agent Gmail 연동](/guides/hermes-agent-gmail)
- [OpenCode에 앱 연결하기](/guides/connect-opencode-to-apps)
- [전체 앱 가이드](/guides)
- [에이전트 CLI 하네스란?](/guides/what-is-an-agent-cli-harness)

2026-12-22 업데이트. 스킬 탐색은 Hermes Agent 0.23.4로 확인했습니다. Hermes에서 모델까지 포함한 전체 실행은 아직 기록하지 않았습니다.
