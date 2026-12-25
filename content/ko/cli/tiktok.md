---
title: "TikTok CLI: 업로드 전 게시 계획 점검(co tiktok) | ConnectOnion"
description: "실험 단계의 틱톡(TikTok) CLI입니다. 동영상 파일, 캡션, 로그인 상태를 점검하고 게시 계획을 출력합니다. 아직 TikTok에 업로드하거나 게시하지는 않습니다."
heading: "TikTok CLI(`co tiktok`)"
source: "fae219697e62"
anchors: ["status","see-also"]
---

> **실험 기능입니다.** 아무것도 업로드하거나 게시하지 않습니다. `--confirm`은 계획을 확인한 뒤 거부합니다.

로컬에서 TikTok 게시 계획을 준비하고 현재 브라우저 페이지를 살펴봅니다. 이번 단계에서는 파일을 업로드하거나, TikTok 초안을 만들거나, 게시물을 게시하지 않습니다.

```bash
co tiktok post clip.mp4 --caption "Demo #example" --account @creator --dry-run --json
co tiktok inspect --tab creator-tiktok --json
co tiktok --help
```

`post`는 이름이 동영상 파일이고 비어 있지 않은 일반 로컬 파일인지 검증하고, 바이트를 해시하고, 정확한 캡션과 의도한 @핸들을 검토할 수 있는 계획에 담습니다. 기본적으로 미리보기이며, 명시적으로 쓰고 싶으면 `--dry-run`을 붙일 수 있습니다. 현재 로컬 캡션 한도는 2,200자입니다. 모든 TikTok UI 버전에 대한 주장이 아니라 보수적으로 잡은 미리보기 한도입니다. 공개 범위는 나중에 검증된 업로드 양식에서 선택해야 합니다. @핸들은 입력한 의도일 뿐 로그인의 증거가 아닙니다.

`--confirm <plan.confirmation>`은 SHA-256 다이제스트를 검증한 뒤 `submit_unavailable`을 반환하고 종료 코드 1로 끝납니다. 업로드하거나 클릭하는 일은 절대 없습니다. 이 스위치는 테스트에서 경계를 재현할 수 있게 할 뿐, 동작하는 게시 어댑터가 아닙니다. 일반 출력과 `--json` 모두 이것을 로컬 계획이라고 명시합니다.

미리보기가 알려 주는 다음 명령 `co browser tab ls`는 사용할 수 있는 탭을 나열합니다. 브라우저를 점검하려면 먼저 `co-browser` 스킬로 내 탭을 확보하고 `https://www.tiktok.com/tiktokstudio/upload`를 여세요. 모든 명령에 `CO_WHO`를 설정하세요. CLI는 무엇이든 읽기 전에 뷰포트 스크린샷과 컨텍스트를 캡처하고, 스킬에 포함된 스크립트가 로그인 제목을 정확한 텍스트/해시로 검증합니다. 제목 검증 자체가 통과하더라도 로그인 화면이면 `ok: false, reason: login_required`를 반환합니다. 그 밖의 화면은 현재 `unverified_surface`를 반환하며, 파일 입력란이 보인다고 해서 준비된 것으로 보지 않습니다.

2026-09-05에 실제 페이지는 로그인으로 리디렉션되었습니다. 앞으로 구현하려면 직접 로그인하고 동의를 받은 테스트 계정, 저장된 업로드 양식 컨텍스트, 확인된 계정 ID, 의미 기반의 파일 입력란과 캡션 선택자, 공개 범위 선택, 업로드 완료 증거, 한 번만 통과할 수 있는 최종 게시 관문이 필요합니다. 자격 증명을 들여다보거나 자동화해서는 안 됩니다. 로그인했다는 사실만으로 업로드가 승인되는 일은 절대 없습니다. 파일을 첨부하는 것조차 승인된 범위가 필요한 외부 동작입니다.

[co-tiktok 스킬](https://github.com/openonion/connectonion/blob/main/connectonion/useful_skills/co-tiktok/SKILL.md)에 정확한 스크립트와 증거 수집 절차가 나와 있습니다. 원본 스크린샷과 DOM 캡처는 로컬에만 두고, 민감한 내용을 제거한 테스트 증거만 공개하세요. 브라우저 코어에는 TikTok 전용 동작을 추가하지 않았습니다.

브라우저 방식은 [#262](https://github.com/openonion/connectonion/issues/262)를 따릅니다. 공식 Content Posting API의 심사와 클라이언트 제한은 여전히 별도로 평가해야 하며, 이 CLI는 그 API를 호출하지 않습니다. [#1426](https://github.com/openonion/connectonion/issues/1426)에서 제안된 승인 앱용 Display API의 프로필/동영상 조회, 플랫폼 전체 검색, 댓글, 비공개 메시지, 초안, 분석도 구현하지 않습니다.

종료 코드 0은 로컬 미리보기, 1은 잘못된 입력, 지원하지 않는 제출, 로그인/알 수 없는 페이지 상태 또는 브라우저 실패, 2는 CLI 사용법 오류를 뜻합니다. 작업 출력에는 파이프로 넘길 때를 포함해 항상 그대로 실행할 수 있는 다음 명령 하나가 들어 있습니다. 사용법 오류는 다른 모든 `co` 명령과 마찬가지로 원인과 복구 팁을 stderr에 출력합니다.

## 상태

이번 프리뷰에 포함된 것: `post`(로컬 계획, 확인해도 제출은 거부)와 `inspect`(로그인 증거만). 구현되지 않은 것: 업로드, 초안, 게시, Content Posting API, 그리고 실제 TikTok 계정을 상대로 한 실환경 인수.

## 관련 문서

- [Claude Code × TikTok](/guides/claude-code-tiktok)
