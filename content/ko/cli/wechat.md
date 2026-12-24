---
title: "Mac용 WeChat CLI: 채팅 읽고 검색하기(co wechat) | ConnectOnion"
description: "Mac에서 쓰는 읽기 전용 WeChat(위챗) CLI입니다. 터미널에서 최근 채팅을 나열하고, 읽고, 메시지를 검색하고, 연락처를 찾으세요. 메시지를 보낼 수는 없습니다."
heading: "WeChat CLI(`co wechat`)"
source: "c4084c054d56"
anchors: ["quick-start","commands","before-you-capture-keys","privacy","missing-messages"]
---

터미널에서 Mac용 WeChat의 내 채팅을 읽습니다. 최근 채팅을 나열하고, 하나를 읽고, 전체를 검색하고, 연락처를 찾을 수 있습니다. 읽기 전용입니다. 보내기, 답장, 삭제는 할 수 없고 macOS에서만 동작합니다.

Claude Code나 Codex와 함께 처음 쓰는 방법은 [Claude Code나 Codex로 WeChat 채팅 기록 읽고 요약하기](/guides/claude-code-wechat)([中文](/zh/guides/claude-code-wechat))를 참고하세요.

## 빠른 시작

```bash
co wechat doctor           # what is missing: macOS, folder access, saved keys
co wechat key capture      # once, and again when WeChat adds databases
co wechat                  # recent chats, numbered
co wechat read 1 --limit 50
co wechat search invoice
```

목록의 번호는 15분 동안 유효합니다. 채팅 이름을 써도 됩니다.

## 명령어

| 명령어 | 하는 일 |
| --- | --- |
| `co wechat [--limit N]` | 최근 채팅을 나열합니다. 기본값은 20개 |
| `co wechat read WHO [--limit N]` | 채팅 하나의 최근 메시지를 오래된 것부터 보여 줍니다 |
| `co wechat search WORDS [--limit N]` | 모든 채팅에서 텍스트 메시지를 찾습니다. 최신순 |
| `co wechat contacts [--friends] [--search TEXT] [--json]` | 연락처 수를 세고 연락처를 찾습니다 |
| `co wechat doctor` | 채팅을 읽을 수 있는지 확인하고 빠진 단계를 알려 줍니다 |
| `co wechat key` | 데이터베이스 키가 몇 개 저장되어 있는지 알려 줍니다 |
| `co wechat key capture` | 각 데이터베이스의 키를 저장합니다. WeChat을 종료했다가 다시 엽니다 |
| `co wechat tables [--json]` | 각 데이터베이스와 그 테이블, 행 수를 나열합니다 |
| `co wechat export --db FILE --table NAME [--format json\|md] [--out FILE]` | 테이블 하나를 JSON이나 마크다운으로 씁니다 |
| `co wechat decrypt [--out DIR]` | 모든 데이터베이스의 일반 텍스트 사본을 씁니다 |

## 키를 추출하기 전에

WeChat은 데이터베이스마다 다른 키로 암호화합니다. `co wechat key capture`는 먼저 물어본 다음, WeChat을 종료하고 다시 서명한 임시 사본을 Apple 디버거 아래에서 엽니다. 휴대폰으로 그 사본에 로그인하세요. 키는 나만 읽을 수 있는 `~/.co/wechat/keys.json`에 저장되고, 사본은 삭제됩니다.

Tencent는 이 방법을 지원하지 않으며, 약관에서 허용하지 않을 수 있습니다. 내 계정에 그 위험을 감수할지 직접 판단하세요.

## 개인정보 보호

- WeChat 자체 파일은 절대 바꾸지 않습니다.
- `decrypt`는 전체 기록을 암호화하지 않은 채로 씁니다. 다 쓴 뒤에는 사본을 삭제하세요.
- AI 에이전트가 이 명령을 실행하면, 읽은 텍스트가 그 에이전트가 쓰는 모델로 전송됩니다.

## 일부 메시지가 없을 때

채팅 목록의 마지막 줄에는 데이터베이스가 몇 개 있고 그중 몇 개를 키로 열 수 있는지 나옵니다. 키가 없는 데이터베이스는 거기에 이름이 나옵니다. 휴대폰에서 기록을 옮기면 새 데이터베이스가 만들어지므로, 그 뒤에는 `co wechat key capture`를 다시 실행하세요.
