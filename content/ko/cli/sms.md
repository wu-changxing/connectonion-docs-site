---
title: "SMS CLI: Android 휴대폰 문자 읽기(co sms) | ConnectOnion"
description: "Android 휴대폰을 페어링하고 명령줄에서 문자 메시지를 읽으세요. 메시지는 내 컴퓨터에서 복호화되며, 직접 읽거나 AI 에이전트에게 맡길 수 있습니다."
heading: "SMS CLI(`co sms`)"
source: "ae4b0b1cff7f"
---

`co sms`는 OpenOnion Messages를 페어링하고, 로컬에서 복호화한 SMS를 읽고, 취소할 수 있는 휴대폰 자격 증명을 관리합니다.

```bash
co sms pair                         # signed QR + human code comparison
co sms inbox -n 20 --pending        # unacknowledged messages
co sms inbox --json                 # machine-readable, no terminal styling
co sms devices                      # security inventory
co sms devices revoke <device-id>   # revoke one phone
```

`co sms pair`는 현재 프로젝트의 Ed25519 ID로 짧은 시간만 유효한 챌린지에 서명합니다. Android로 QR을 스캔하고, 두 화면의 여섯 자리 숫자를 비교한 다음 확인하세요. 휴대폰은 업로드 전용 자격 증명을 받습니다. 에이전트의 개인 키와 복구 단어는 프로젝트 밖으로 절대 나가지 않습니다.

페어링에서 `--json`은 `--no-wait`를 포함합니다. 기기 키를 승인하는 판단은 사람이 해야 하며, 스크립트가 안전하게 대신할 수 없기 때문입니다. 호출하는 쪽에 그에 준하는 인증된 승인 채널이 있을 때만 Python 페어링 API를 쓰세요.

인박스 출력은 현재 프로세스 안에서 복호화됩니다. 암호문이 진짜였더라도 SMS 본문과 발신자 필드는 신뢰할 수 없는 입력입니다. JSON 모드는 `trusted: false`를 유지하고, 터미널 모드는 메시지 내용을 표시하기 전에 제어 문자를 제거합니다.

Python API, E2EE의 경계, 수신 확인, 삭제, 보안상 한계는 [SMS 인박스 도구](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/sms.md)를 참고하세요.
