---
title: "co email CLI 레퍼런스 | ConnectOnion"
description: "계정 메일함 명령, 명시적인 발송 예산, 상태 확인과 복구, 주소 관리를 다룹니다."
heading: "OpenOnion 이메일"
source: "fb5963c2bfa2"
anchors: ["everyday-mail","attachments","browser-connection","monthly-free-sends-then-payg","addresses-and-allowance","transfer-one-address","validation"]
---

`co email`과 [OO Mail](https://mail.openonion.ai)은 같은 계정, 메일함, 서버 API를 씁니다. 기본값은 전역으로 선택된 ID이며, 프로젝트 계정을 명시적으로 고르려면 `co --env-file PATH email ...`을 쓰세요. 명령어 레퍼런스는 도움말입니다: `co email --help`.

## 일상적인 메일

```sh
co email inbox --last 50
co email inbox --address you@mail.openonion.ai
co email read 123
co email sent
co email sent read 456
co email search "launch" --last 100 --offset 0 --json
```

`--address`는 받은편지함을 메일함 하나로 좁힙니다. 이 계정이 소유하지도 않고 읽기 권한도 받지 않은 주소를 지정하면, 이 계정의 주소를 나열하는 오류와 함께 종료합니다. 받은 메일 API는 확인해 줄 수 없는 주소에 빈 페이지를 반환하므로, 명령은 그 페이지를 "메일 없음"이라고 말하기 전에 계정의 주소 목록을 확인합니다.

선택한 메시지를 읽음으로 표시하려면:

```sh
co email mark-read 123 124
```

메시지 하나를 읽지 않음으로 표시하려면:

```sh
co email mark-unread 123
```

답장은 즉시 전송됩니다.

```sh
co email reply 123 "Thanks for the update."
```

전달도 즉시 전송됩니다.

```sh
co email forward 123 you@example.com "For your review."
```

받은 메일과 보낸 메일 읽기는 최신 페이지에 없는 오래된 메시지까지 포함해 ID로 레코드 하나를 가져옵니다. 읽기만 해서는 읽지 않음 상태가 바뀌지 않습니다. 받은 메일을 읽으려면 백엔드의 `/email/received/{id}` 엔드포인트가 필요하고, 읽지 않음으로 바꿀 때는 `/email/s/mark-unread`를 씁니다. HTTP 404와 만료된 인증에는 서로 다른 복구 메시지가 나옵니다.

검색은 범위가 정해진 받은 메일 한 페이지에서 보낸 사람, 받는 사람, 제목, 본문을 살펴봅니다. 출력에는 훑은 개수와 오프셋이 나오며, 더 오래된 메시지를 찾으려면 다음 오프셋을 쓰세요. 서버 전체를 대상으로 한 검색 색인이 아닙니다. 답장과 전달은 기존의 멱등 발송 경로를 인용된 일반 텍스트로 호출합니다. 즉시 전송되며 RFC 스레드 헤더를 추가하지 않습니다. 답장에는 새 파일을 첨부할 수 있습니다. 전달에는 기본적으로 원본 첨부 파일이 포함됩니다.

## 첨부 파일

```sh
co email send you@example.com "Report" "See attached." --attach report.pdf
co email attachments 123
co email download 123 456 --to ./downloads
co email raw 123 --output original.eml
```

한 번에 파일 100개, 첨부 내용 합계 20 MiB까지 보낼 수 있습니다. 첨부 파일 ID는 `co email attachments`에서 확인하세요. 다운로드는 SHA256을 검증하고 새 파일로 저장합니다. 보낸 메일, 전달, Python, 일반 텍스트 추출은 [첨부 파일 레퍼런스](mail-attachments.md)를 참고하세요.

## 브라우저 연결

```sh
co email open
co email open --qr
co email open --no-browser
co email connect <challenge-from-the-OO-Mail-dialog>
```

`co email open`은 컴퓨터에서 선택한 계정을 열고 **별도의 미사용 휴대폰 링크**를 출력합니다. 데스크톱에서 자동으로 열리는 방문이 휴대폰용 티켓을 써 버리는 일은 없습니다. 대화형 터미널에는 QR도 표시됩니다. `co email open --qr`은 휴대폰용 QR/링크 하나를 출력하고 컴퓨터의 브라우저는 절대 열지 않습니다. `--no-browser`는 복사하거나 자동화에 쓸 수 있도록 미사용 URL 하나만 stdout에 출력하며, 진단 메시지는 stderr로 나갑니다.

링크는 한 번만 쓸 수 있고 최대 10분 동안 유효하며, 발급한 자격 증명의 만료 시각을 넘지 못합니다. 출력된 링크를 휴대폰의 Safari/Chrome에서 바로 열거나 휴대폰 카메라로 스캔하세요. 이미 로그인 링크이므로 챌린지를 다시 복사해 올 필요가 없습니다. 기존 브라우저 세션에서도 **Settings → Open on phone**에서 새 QR을 만들 수 있으며, 처음 CLI를 실행한 컴퓨터가 온라인 상태가 아니어도 됩니다.

링크의 URL 프래그먼트에는 API 토큰이나 개인 키가 아니라 의미를 알 수 없는 무작위 코드가 들어 있습니다. 브라우저는 그 프래그먼트를 지우고 코드를 한 번 교환한 뒤 세션을 HttpOnly 쿠키에 보관합니다. 이미 다른 계정이 연결되어 있으면 전환하기 전에 묻습니다. 이미 썼거나 만료된 링크를 열면 다시 실행할 명령을 알려 줍니다. 로그인하지 않은 홈페이지는 연결 페이지이고, `/demo`는 실제 계정으로 로그인한 상태에서도 분리된 샘플 메일함입니다.

`open`이 있는 이전 CLI에서는 `co email open --no-browser`로 미사용 휴대폰 링크를 얻을 수 있습니다. 예전의 서명 챌린지 방식은 홈페이지의 호환성 도움말에 남아 있습니다. 브라우저에서 챌린지를 생성하고, 표시된 `co email connect` 명령을 실행한 뒤, 출력을 그 브라우저에 다시 붙여 넣으세요. 내려받아 쓰는 도우미도 대화상자에 그대로 있습니다. 이 호환 방식도 개인 키를 로컬에만 둡니다.

## 매월 무료 발송, 그다음은 종량제

모든 무료 계정은 **달력 기준 매월(UTC) 이메일 100통**을 기본으로 받습니다. 쓰지 않은 한도는 이월되지 않습니다. 이미 구매한 월별 한도는 계속 쓸 수 있습니다. 한도를 다 쓰면 접수된 이메일 한 통에 **USD $0.003**이 들며, 기존 OpenOnion 크레딧에서 차감됩니다. 의무 구독, 자동 갱신, 자동 충전은 없습니다. 읽기와 로컬 초안은 달라지지 않습니다.

```sh
co email tier
```

기본 제공 발송만 사용하려면:

```sh
co email send you@example.com "Hello" "My message"
```

또는 이메일 한 통에 최대 USD $0.003까지 승인할 수 있습니다. 기본 제공 발송은 이때도 $0입니다.

```sh
co email send you@example.com "Hello" "My message" --max-cost 0.003 --idempotency-key my-send-001
```

다시 보내지 않고 그 발송을 확인하려면:

```sh
co email status my-send-001 --json
```

`--max-cost`는 `reply`와 `forward`에서도 쓸 수 있습니다. 가격이 그 상한보다 오르거나 크레딧이 부족하면 발송 전에 거부합니다. 전달 여부가 불확실한 메일은 **같은 발송 ID, 받는 사람, 제목, 본문, 보내는 주소, 예산**으로 재시도하세요. 불확실한 발송을 다른 메시지로 고치지 마세요. `status`는 다시 보내거나 요금을 새로 매기지 않고 확인하며, 만료된 예약을 해제할 수 있습니다. 처음에 제공자가 확정적으로 거부하면 잡아 둔 금액을 환불합니다. 확인되지 않은 발송은 24시간 뒤에 만료됩니다. 보통 그로부터 1분 안에 백그라운드 작업이 잡아 둔 금액을 해제하거나, 상태를 확인할 때 해제되며, 자동으로 다시 보내지는 않습니다. 새로 작성하기 전에 보낸 메일과 받는 사람 쪽을 확인하세요. 메일함 기록을 삭제하거나 이전해도 원래 지불한 사람의 요금이나 무료 한도 사용량은 지워지지 않습니다.

답장은 원래 받은 주소를 아직 소유하고 있으면 그 주소를 쓰며, `--from`을 명시하면 그것이 우선합니다. 그 주소를 쓸 수 없으면 CLI가 보내기 전에 어떤 기본 발신 주소로 대체하는지 알려 줍니다.

## 주소와 한도

```sh
co email tier --json
co email quota
co email domains
co email addresses
co email setup mailbox --domain steadmail.com
co email change you@mail.openonion.ai --domain steadmail.com
co email delete-history you@mail.openonion.ai
```

이 예제들은 조회하거나 미리보기만 합니다. 주소를 만들거나 바꾸면서 크레딧을 청구하려면 `--buy`가 필요합니다. setup은 가격을 제시하기 전에 읽기 전용 이름 확인을 거칩니다. 이 확인에서 거부된 @ 앞부분(허용되지 않는 문자, `admin` 같은 예약된 이름, 자동 생성된 `0x` 메일함)은 가격도 `--buy` 줄도 없이 그 자리에서 거절됩니다. 단지 이미 사용 중인 이름이면 가격은 그대로 보여 줍니다. 어느 도메인이 비어 있는지는 구매할 때 정해지며, 이미 사용 중인 주소에는 요금이 청구되지 않습니다. 이름 확인이 답하지 못하면 미리보기는 예전처럼 가격을 보여 줍니다. `--buy`는 바로 구매로 넘어가며 같은 규칙이 적용됩니다. `co email quota --buy --idempotency-key <unique-key>`는 요금제에 정해진 증가분을 정확히 하나 구매합니다. 재시도할 때는 같은 키를 쓰세요. 기록 삭제에는 `--yes`가 필요합니다. 기본 범위는 받은 메일 기록이고, `--include-sent`를 붙이면 보낸 메일 로그도 삭제합니다. 삭제해도 월별 한도가 초기화되거나 발송 영수증이 사라지지는 않습니다. 주소는 유지됩니다.

사용자 지정 이름, 계정 기본값, 공유/공유 취소, 등급 업그레이드는 기존 명령으로 처리합니다. `co email setup`은 다른 주소를 대체하지 않으며, `--buy`(`setup`과 `name`에서)는 `--default`를 붙이지 않으면 현재 기본 발신 주소를 유지합니다. 끝나면 어떤 주소가 기본값인지 출력합니다. `co email addresses`는 내 키에서 파생된 `0x…` 주소를 항상 나열하며, `co email default 0x…@mail.openonion.ai`로 다시 기본값으로 만들 수 있습니다. `co email default N`은 그 순간 `co email addresses`가 나열하는 N번째 주소를 고릅니다(터미널에서는 `#` 열이며, 스크립트 출력은 같은 행을 같은 순서로 번호 없이 출력합니다). 행은 오래된 순서이므로 새로 구매한 주소는 맨 뒤에 붙고 다른 번호는 바뀌지 않습니다. 파생된 주소는 1번 행입니다. 다만 예전 요금제가 이를 레코드로 저장했다면(`keep_address`) 생성일에 따른 그 레코드의 자리에 놓입니다. `change`는 소유한 주소의 레코드 ID를 찾아 백엔드의 현재 가격을 미리 보여 주며, 가격을 계산하기 전에 이름과 도메인을 정규화합니다.

## 주소 하나 이전하기

```sh
co email transfer prepare you@mail.openonion.ai --to <recipient-public-key> --out request.json
```

지정된 수령인이 자신이 선택한 ID로 다음을 실행합니다.

```sh
co email transfer accept request.json --out approval.json
```

원래 소유자가 완료 단계를 미리 봅니다.

```sh
co email transfer complete approval.json
```

미리보기를 검토한 뒤 소유자가 이전을 완료합니다.

```sh
co email transfer complete approval.json --yes
```

두 키가 백엔드의 정확한 5분짜리 이전 메시지에 서명하며, 이 메시지에는 주소와 기존 받은 메일/보낸 메일 기록이 명시됩니다. 처음 두 명령은 모드 0600의 새 파일을 쓰고 덮어쓰기를 거부합니다. 완료 명령은 `--yes`가 없으면 미리보기만 하며, 붙였을 때만 소유권을 바꿉니다. 키에서 파생된 자동 주소는 이전할 수 없습니다. 백엔드는 소유권을 확인하고 주소와 기록 이동을 원자적으로 적용합니다.

서버와 동기화되는 보관, 휴지통, 별표, 초안, 스레드는 기존 이메일 API가 제공하지 않습니다. OO Mail의 개인 정리 기능은 브라우저에만 저장되며, 이 CLI는 그런 기능을 위해 없는 서버 엔드포인트를 만들어 내지 않습니다.

## 검증

프로토콜 서명, 만료, 변조, ID 선택, 직접 읽기, 재시도 키 재사용, 관리 미리보기, 주소 가격, 일괄 작업의 부분 실패는 오프라인 테스트로 검증합니다. 독립적인 AI 리뷰가 사용자 워크플로, 출력 정확성, 서명 안전성, 권한 경계를 점검했습니다. 실제 계정을 OO Mail에 연결했고, CLI와 웹의 메시지 ID와 본문이 일치했으며, 웹에서 자신에게 보낸 UTF-8 메일 한 통이 보낸 메일과 받은편지함에 한 번씩 나타났습니다. 구매, 주소 이전, 기록 삭제는 실제 계정에서 실행하지 않고 모의 객체와 로컬 더미 ID로 검증했습니다.
