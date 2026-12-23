---
title: "Granola CLI: 회의 요약 읽기(co granola) | ConnectOnion"
description: "읽기 전용 Granola CLI입니다. 터미널에서 개인 폴더와 노트를 나열하고, 회의 요약을 마크다운이나 JSON으로 읽으세요."
heading: "Granola CLI(`co granola`)"
source: "4b190df5e3bb"
anchors: ["setup","browse-personal-folders-and-notes","rem-source-json-commands","privacy-boundaries-amp-exit-codes"]
---

`co granola`는 Granola의 공개 API v1로 개인 Granola 폴더에서 생성된 회의 요약을 읽습니다. 모든 명령이 철저히 읽기 전용이므로 Granola에서도 로컬 디스크에서도 아무것도 바뀌지 않습니다.

## 설정

Granola 설정에서 개인 API 키를 만들고 암호화된 ConnectOnion 저장소에 저장하세요.

```bash
co env set GRANOLA_API_KEY grn_... --secret
co granola check
```

`GRANOLA_API_KEY`는 `co`의 표준 순서로 찾습니다. 프로세스 환경이 먼저이고, 그다음은 활성 `.env`, 마지막은 암호화된 `--secret` 저장소입니다.

## 개인 폴더와 노트 둘러보기

```bash
co granola folders
co granola notes fld_example --limit 20
co granola show not_example --folder fld_example
```

개인 폴더(`space_id: null`)만 나열하고 읽습니다. 공유 스페이스의 폴더와 노트는 항상 거부합니다. Granola API는 상위 폴더를 나열할 때 하위 폴더까지 포함하므로, 하위 폴더가 있는 폴더를 조회하려면 `--include-children`이 필요합니다(이때 모든 하위 폴더도 개인 폴더인지 확인합니다).

## REM 소스용 JSON 명령

`co granola`는 독립 실행형 CLI 소스 계약(DD-081)을 구현합니다. 범위는 명령줄에서 `--folder`로 명시하며, REM의 내부 상태 파일에는 전혀 의존하지 않습니다.

```bash
co granola changes --since 2026-11-20T00:00:00Z --folder fld_example --json
co granola show not_example --folder fld_example --json
```

- `changes --json`은 `{"since": "...", "until": "...", "items": [{"id", "version", "time", "title", "link"}]}`를 `updated_at`이 오래된 순서로 반환합니다. `until`은 읽기를 시작하기 전에 기록하므로, 호출하는 쪽이 `until`을 다음 `--since`로 넘기면 그사이에 일어난 수정도 놓치지 않습니다. 삭제된 노트는 제외됩니다.
- `show --json`은 `<id>` 또는 `granola:<id>`를 받아 Granola에서 실시간으로 `{"id", "version", "time", "created", "meeting_time", "title", "text", "author": null, "link", "folder_id"}`를 반환합니다.

## 개인정보 경계와 종료 코드

비공개 메모장, 대화 원문 녹취록, 참석자 이메일, 오디오, 미디어 첨부 파일은 클라이언트 경계에서 제거되며 절대 반환되지 않습니다. 알려진 자격 증명 토큰 패턴과 일치하는 제목이나 요약은 `[withheld: possible credential]`로 바뀝니다.

- **종료 코드 `0`**: 읽기 성공(빈 목록 포함).
- **종료 코드 `1`**: 키가 없거나 거부됨, 공유 스페이스 또는 폴더 범위 밖이라 거부됨, 요청 제한, 또는 불완전한 페이지 처리(stderr에 오류와 `Next:` 복구 명령을 출력하고, stdout에는 일부만 담긴 JSON을 내보내지 않습니다).
- **종료 코드 `2`**: 잘못된 CLI 인자(예: 시간대가 없는 `--since`).
