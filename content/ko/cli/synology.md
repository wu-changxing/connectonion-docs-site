---
title: "Synology CLI로 SSH 없이 NAS 파일 관리하기 | ConnectOnion"
description: "HTTPS 또는 QuickConnect로 파일을 검색하고 전송한 뒤 만료일이 있는 공유 링크를 만드세요. NAS에 패키지를 설치할 필요가 없습니다."
heading: "Synology NAS CLI(`co syno`)"
source: "cebea9b193f1"
anchors: ["quickconnect-connection","connection-and-monitoring","command-inventory","listings-and-search","transfers-and-ordinary-directories","copy-move-and-pending-operations","sharing","output-and-exits"]
---

File Station을 열 수 있는 DSM 계정으로 로그인한 다음 `co syno ls --json`으로 접근 가능한 공유 폴더를 확인하세요.

- [Synology MCP 서버와 CLI 중 무엇을 쓸까?](/guides/synology-mcp)
- [SSH 없이 Synology NAS 파일 검색하고 전송하기](/guides/synology-without-ssh)
- [Synology QuickConnect CLI 로그인과 연결 문제 해결](/guides/synology-quickconnect-cli)
- [Codex로 Synology NAS의 교정본 검토하기](/guides/codex-synology)
- [Claude Code와 Synology NAS 연결](/guides/claude-code-synology)

ConnectOnion 1.8.4는 일상적인 NAS 명령 20개를 제공합니다. 연결 프로필, 읽기 전용 점검, 일반 파일, 공유 링크를 다룹니다. 회귀 테스트와 실제 NAS 한 대에서 진행한 시나리오 테스트로 파일 작업과 공유를 검증했습니다. 비밀번호, 이미 만료된 링크, 공유 취소 동작은 브라우저에서도 확인했습니다. 여러 하드웨어 조합이나 자정 전환 시점까지 검증했다는 뜻은 아닙니다. 근거와 남은 제한은 [릴리스 노트](../releases/1.8.4.md)를 참고하세요.

```bash
co syno login --name home --url https://nas.example:5001 --username alice
co syno status --json
co syno ls /home/docs --json
co syno search invoice --in /home/docs --type file --json
co syno download /home/docs/invoice.pdf --to ./Downloads/
```

이 예제의 대상 디렉터리는 미리 있어야 합니다. 경로는 `/home/docs` 같은 NAS 공유 폴더 경로이며, 원격 작업 디렉터리를 암묵적으로 쓰는 일은 없습니다. `/`는 DSM의 시스템 루트가 아니라 접근할 수 있는 공유 폴더를 나열합니다.

## QuickConnect 연결

`co syno login`은 첫 프롬프트에서 QuickConnect ID나 HTTPS URL을 받습니다. 명시적으로 실행하려면 `co syno login --quickconnect YOUR_ID --username YOUR_USER`를 쓰세요. 직접 주소가 응답하지 않으면 탐색 과정이 Synology의 임시 HTTPS 릴레이를 요청하고, 명령 제한 시간 안에 지역별 DSM 엔드포인트를 검증합니다. 공개 QuickConnect 웹페이지만으로는 DSM API 엔드포인트가 되지 않습니다. 인증서는 항상 검증하며, 탐색 과정에서 NAS 비밀번호를 보내는 일은 절대 없습니다.

## 연결과 모니터링

선택 사항인 어댑터는 `pip install 'connectonion[synology]'`로 설치하세요. HTTPS File Station은 기본 패키지만으로 동작합니다. 로그인은 인증된 File Station 접근을 확인한 다음에야 프로필을 저장합니다. 교체에 실패하면 마지막으로 저장된 프로필이 계속 선택됩니다. 첫 프로필이 기본값이 되며, 다른 프로필을 추가해도 기본값은 바뀌지 않습니다.

TLS 검증은 항상 켜져 있습니다. 사설 CA를 쓴다면 `--ca-cert FILE`을 지정하세요. `--quickconnect ID`는 정해진 시간 안에서 HTTPS 후보를 찾아 확인합니다. 인증서가 일치하지 않는다고 해서 안전하지 않은 방식으로 대체하지 않습니다. 검증된 LAN 엔드포인트는 네트워크가 바뀌면 동작하지 않을 수 있습니다. 그럴 때는 접근할 수 있고 검증된 URL로 명시적으로 로그인하세요.

비밀번호는 실제 터미널에서만 프롬프트로 묻습니다. `--password-stdin`은 비밀번호 한 줄을 읽으며, OTP 입력을 겸하지 않습니다. OTP가 필요하면 대화형 로그인에서만 묻고 절대 저장하지 않습니다. JSON 명령과 비대화형 명령으로는 최초 OTP 로그인을 할 수 없습니다.

프로필은 선택된 전역 설정 디렉터리의 `synology/` 하위 디렉터리(보통 `~/.co/synology`)에 있습니다. 여기에는 설정과, 내용을 알 수 없는 자격 증명 참조가 들어 있습니다. 비밀 값은 기본적으로 OS 키링에 저장합니다. `--credential-store file`을 명시하면 POSIX에서 비공개 파일을 대신 쓰며, Windows에서는 지원하지 않습니다. 로그아웃하면 설정은 유지하고 로컬 인증을 지우며, 원격 세션 무효화가 확인되었는지 알려 줍니다.

예전 `keys.env`의 `SYNOLOGY_*` 값은 몰래 가져오지 않습니다. 옮겨 오려면 검증 로그인을 다시 실행하세요. 세션이나 비밀번호를 그 파일에 다시 쓰지 않습니다. 옮겨 온다고 기존 파일이 삭제되거나 다시 쓰이지도 않습니다.

선택 사항인 모니터링은 로그인할 때 설정하며, NAS에서 서비스를 켜지 않습니다. `--monitoring FILE`은 비밀 값이 아닌 `snmp` 및/또는 `ssh` 설정만 담은 JSON 파일을 받습니다.

```json
{
  "snmp": {
    "host": "nas.example", "port": 161, "username": "nas-reader",
    "auth_protocol": "SHA256", "priv_protocol": "AES128", "context": ""
  },
  "ssh": {
    "host": "nas.example", "port": 22, "username": "nas-reader",
    "key_file": "~/.ssh/nas-reader", "known_hosts": "~/.ssh/known_hosts"
  }
}
```

SNMP 인증 키와 개인정보 보호 키는 프롬프트로 묻거나, `--snmp-secrets-file FILE`로 명시한 비공개 JSON 파일에서 읽습니다. 이 파일에는 비어 있지 않은 `snmp_auth`와 `snmp_priv` 필드만 들어 있어야 하며, 비밀이 아닌 모니터링 설정과는 별개입니다. 비밀 값은 절대 argv에 넣지 않습니다. 프로필을 교체할 때는 모니터링 설정도 다시 제공해야 합니다. 이전 NAS/계정의 어댑터 자격 증명을 빌려 쓰지 않습니다.

SSH는 지정한 키와 known-host 파일을 쓰고, 알 수 없는 호스트 키를 거부하며, 문서화된 `synoservice --list` 명령 두 개만 실행합니다. 호스트 키를 등록하거나, SSH/SNMP를 켜거나, 비밀번호로 대체하거나, 서비스 제어를 호출하지 않습니다.

| 점검 | 값의 출처와 한계 |
| --- | --- |
| `status` | 검증된 File Station의 ID/접근 권한과 설정된 각 모니터. 없는 출처는 사용할 수 없음으로 남고, 일부만 확인되면 종료 코드 1입니다. |
| `network status` | HTTPS 엔드포인트/TLS/응답 시간은 클라이언트 쪽 정보입니다. SNMPv3 IF-MIB는 NAS 인터페이스를 보여 주고, IP-MIB는 확인되는 IPv4 주소를 더합니다. 이 어댑터에서 IPv6는 사용할 수 없음으로 명시합니다. |
| `storage status` | SNMPv3의 RAID 행, 상태, 용량 카운터. 단위는 제공자의 단위 그대로이며, 사용률은 서로 대응하는 카운터로 계산합니다. 행을 합산하거나 볼륨/풀 구조를 추정해 이름 붙이지 않습니다. |
| `storage disks` | SNMPv3의 디스크 식별 정보, 배치 상태, 온도, 확인되는 상태 지표. 배치 상태가 정상이라고 해서 없는 건강 상태까지 정상이라는 뜻은 아닙니다. 건강 상태 OID를 모두 보려면 DSM 7.1 이상이 필요합니다. |
| `service list` | SSH로 실제 서비스를 열거하며, 실행 중인 서비스는 따로 표시합니다. 명령이나 권한이 없으면 API 이름 목록이 아니라 오류가 됩니다. |

결과에는 `checked_at`이 들어 있습니다. 현재 점검은 모두 새로 수행하므로 `--refresh`를 붙여도 같은 실시간 작업을 합니다. 이 작업의 실환경 인수를 통과한 NAS 모델이나 DSM 버전은 아직 없습니다. File Station API는 필요한 버전을 협상합니다. 구현은 문서화된 DSM 6.0 이상의 File Station 동작을 대상으로 하며, 추가 디스크 상태 OID에는 DSM 7.1 이상이 필요합니다. [출처와 온보딩 결정](https://github.com/openonion/connectonion/blob/main/docs/design-decisions/070-synology-inspections-and-durable-operations.md)을 참고하세요.

## 명령어 목록

모든 말단 명령에는 파서가 생성한 `--help`와 예제, 그리고 공통 옵션 `--nas NAME`, `--json`, `--non-interactive`, `--timeout SECONDS`가 있습니다. 공통 옵션은 그룹 앞이나 말단 명령 뒤 어디에 두어도 됩니다. 서로 다른 값을 반복해서 지정하면 사용법 오류입니다. 네트워크 대기 시간의 기본값은 60초이고 최댓값은 3600초입니다. 대화형으로 입력하는 시간은 제공자를 기다리는 시간에 포함되지 않습니다.

| `co syno` 뒤에 오는 명령 | 인자와 옵션 |
| --- | --- |
| `login` | `--name`, `--url` 또는 `--quickconnect`, `--username`, `--password-stdin`, `--ca-cert`, `--credential-store`, `--monitoring`, `--snmp-secrets-file` |
| `logout` | 연결 설정은 유지하고 인증은 삭제 |
| `nas list` | 저장된 프로필과 기본값 나열 |
| `nas use NAME` | 저장된 프로필 중 기본값 선택 |
| `status` | `--refresh`, 또는 `--operation ID`와 선택 사항인 `--wait` |
| `network status` | `--refresh` |
| `storage status` | `--refresh` |
| `storage disks` | `--refresh` |
| `service list` | `--running`, `--refresh` |
| `ls [PATH]` | `--limit`, `--cursor`, `--sort name\|modified\|size`, `--order asc\|desc` |
| `info PATH` | NAS 전체 경로 |
| `search QUERY --in PATH` | `--glob`, `--type file\|directory\|all`, `--limit`, `--cursor` |
| `download PATH` | `--to`, `--recursive`, `--overwrite` 또는 `--skip-existing`, `--dry-run`, 이전 방식용 `--listing` |
| `upload LOCAL REMOTE_DIR` | `--recursive`, `--overwrite` 또는 `--skip-existing`, `--dry-run` |
| `mkdir PATH` | `--parents`, `--dry-run` |
| `copy SOURCE DEST` | `--recursive`, `--overwrite`, `--dry-run` |
| `move SOURCE DEST` | `--overwrite`, `--dry-run` |
| `share create PATH` | `--expires YYYY-MM-DD` 또는 `--no-expiry`, `--password` 또는 `--password-stdin`, `--yes`, `--dry-run`, 이전 방식용 `--listing` |
| `share list` | `--limit`, `--cursor`, `--show-url` |
| `share revoke ID` | `--yes`, `--dry-run` |

`--last`와 `-n`은 `--limit`의 별칭이며, 기본값은 20, 범위는 1~1000입니다. `get`, `put`, `shares`, `share PATH`는 표준 옵션을 그대로 쓰는 이전 방식용 별칭으로 남아 있습니다. 새 도움말 예제와 복구 명령은 표준 이름을 씁니다.

## 목록과 검색

`ls`는 예전의 수정 시각 순서 대신 DSM에 이름 오름차순을 요청합니다. DSM은 디렉터리를 파일보다 앞에 묶을 수 있으며, 페이지를 넘겨도 그 순서가 유지됩니다. 디렉터리는 `size: null`이고 빈 파일은 `size: 0`입니다. 기계용 출력은 전체 경로를 유지합니다. 디렉터리와 링크의 실시간 페이지는 요청 사이에 바뀔 수 있으며, 고정된 스냅샷이 아닙니다.

커서는 프로필 ID와 원래의 경로/검색어/유형/정렬/순서/개수 제한에 묶입니다. 같은 매개변수를 `--cursor TOKEN`과 함께 반복하거나, 출력된 다음 명령을 쓰세요. 다른 프로필의 커서, 바뀐 검색어, 손상된 기록, 15분이 지나 만료된 컨텍스트는 거부합니다. 프로필을 교체하면 이전 컨텍스트는 무효가 됩니다.

검색에는 `--in`이 필요하며, 파일 내용이 아니라 이름을 하위 폴더까지 검색합니다. 패턴을 쓰려면 `--glob`을 명시해야 하고, 일반 검색어는 부분 문자열로 찾습니다. 클라이언트는 완료될 때까지 기다려 최대 10,000개의 결과를 가져오고, 로컬 스냅샷을 내놓기 전에 서버 작업 정리를 요청합니다. 시간 초과, 실패, 중단 때도 정리를 시도합니다. NAS 연결이 끊어지면 정리를 확인하지 못할 수 있으며, 이를 성공한 빈 결과로 보고하지 않습니다.

예전 방식의 행 번호에는 항상 해당 목록에 출력된 정확한 `--listing ID`가 필요합니다. 예전의 바뀔 수 있는 마지막 목록 캐시는 무시합니다. 대화형 모드에도 똑같이 적용되며, 마지막 목록의 행을 암묵적으로 확인하는 것보다 의도적으로 더 엄격합니다. 가능하면 전체 경로를 쓰세요.

```bash
co syno get 3 --listing LISTING_ID --to ./Downloads/
co syno download /home/docs/report.pdf --to ./Downloads/
```

## 전송과 일반 디렉터리

기본값은 덮어쓰지 않는 것입니다. `--overwrite`나 `--skip-existing`을 명시적으로 고르세요. 둘을 함께 쓸 수는 없습니다. 유형이 충돌하면 항상 실패합니다. 이미 있는 디렉터리를 대상으로 하려면 병합 방식을 명시해야 합니다. 재귀 업로드/다운로드는 원본의 기본 디렉터리와 빈 디렉터리를 보존하며, DSM ZIP 응답으로 디렉터리를 재구성하지 않습니다.

이미 있는 로컬 디렉터리를 지정하면 그 안에 원본 이름으로 저장합니다. 디렉터리가 아닌 로컬 경로는 정확한 파일 이름으로 보며, 상위 디렉터리가 있어야 합니다. 슬래시로 끝나는데 없는 디렉터리는 오류입니다. 업로드하려면 NAS 대상 디렉터리가 있어야 합니다. `mkdir --parents`는 기존 공유 폴더 안에 일반 디렉터리를 만들며, 새 DSM 공유 루트는 절대 만들지 않습니다.

사전 점검은 로컬 심볼릭 링크와, 실제 경로 확인이나 가상 마운트를 통해 원격 범위를 벗어나는 것을 거부합니다. POSIX 다운로드는 no-follow 디스크립터로 상위 디렉터리를 고정합니다. Windows는 기존 경로 전체를 검증하지만 POSIX와 같은 상위 디렉터리 디스크립터 경쟁 보호는 제공하지 않습니다. File Station에는 compare-and-swap 전송 기능이 없으므로 원격 파일 시스템이 동시에 수정되는 경쟁 상황은 여전히 남아 있습니다.

다운로드는 비공개 임시 파일에 쓰고, 확인할 수 있는 바이트 길이를 검증한 뒤 결과를 원자적으로 배치합니다. 출력되는 SHA-256은 다운로드한 바이트의 해시이며, 서버 해시인 것처럼 지어낸 값이 아닙니다. 실패해도 기존 로컬 파일은 보존됩니다. 업로드는 DSM의 확인 응답과 로컬 크기를 근거로 보고합니다. 응답이 모호한 업로드는 절대 자동으로 재시도하지 않으므로, 먼저 원격 상태를 확인하세요.

재귀 작업의 출력에는 완료, 건너뜀, 실패, 시작하지 않은 항목이 기록됩니다. 일부만 끝난 전송은 원자적이지 않습니다. `--dry-run`은 기존에 저장된 세션으로 범위가 정해진 사전 점검을 하며, 그 세션을 불러오려고 자격 증명 저장소를 읽을 수 있습니다. 인증을 갱신하거나, 프롬프트를 띄우거나, 상태를 저장하거나, 캐시를 만들거나, 파일을 쓰거나, 변경을 제출하지 않습니다. 드라이런은 예약도, 권한 보장도 아닙니다. 비밀번호로 보호된 공유의 미리보기에서는 비밀 값 검증을 뒤로 미룹니다.

## 복사, 이동, 대기 중인 작업

이미 있는 대상 디렉터리를 지정하면 그 안에 원본 이름으로 들어가고, 그렇지 않으면 지정한 경로가 정확한 대상이 됩니다. 기존 디렉터리 트리와의 병합은 없습니다. 디렉터리를 복사하려면 `--recursive`가 필요하고, 이동에는 디렉터리 내용이 포함됩니다. 자기 하위로 옮기는 작업과 유형 충돌은 거부합니다.

이름이 같은 대상에는 DSM의 CopyMove 작업을 씁니다. 정확한 새 이름을 쓰려면 전용 스테이징 디렉터리와 이름 변경/배치 단계가 필요할 수 있습니다. 이때 원본이 보고된 스테이징 경로로 잠시 옮겨질 수 있으며, 폴더를 넘나드는 원자적 이름 변경이 아닙니다. 정리되는 것은 해당 작업의 빈 스테이징 디렉터리뿐입니다.

변경 단계는 제출하기 전에 하나씩 기록됩니다. 확인된 작업 ID는 CLI를 다시 시작해도 남으며, 결과를 모르는 제출은 다시 보내지 않습니다. 작업 ID가 있는 상태에서 시간이 초과되면 `operation_pending`과 `operation_id`를 보고합니다.

```bash
co syno status --operation OPERATION_ID --wait --json
```

상태 조회는 현재 작업을 관찰하기만 합니다. 여러 단계로 된 워크플로에 쓰기 단계가 더 필요하면 `continuation_required`와 함께 이어서 실행할 원래의 복사/이동 명령을 정확히 알려 줍니다. 그 명령을 반복하면 이전 작업을 다시 제출하지 않고 기록된 워크플로를 이어 갑니다. 작업 ID를 받지 못했다면 `submission_unknown`이며 원격 상태를 직접 확인해야 합니다. NAS를 다시 시작하면 작업 기록이 사라질 수 있지만, 그렇다고 작업이 실패했다는 증거는 아닙니다. 영수증은 자동으로 만료되지 않습니다.

`--wait`에는 `--operation`이 필요하며, `--operation`과 `--refresh`는 함께 쓸 수 없습니다.

## 공유

```bash
co syno share create /home/docs/report.pdf --expires 2026-09-30 --yes
co syno share list --json
co syno share list --show-url --json
co syno share revoke LINK_ID --yes
```

대화형으로 만들 때는 날짜나 명시적인 만료 없음을 묻고 확인을 받습니다. 무인으로 만들 때는 만료 옵션과 `--yes`가 필요합니다. 날짜는 NAS 현지 달력 날짜이며, 알 수 없는 NAS 시간대를 결과에 지어내지 않습니다. 비밀번호는 `--password`를 쓰면 프롬프트로 묻고, `--password-stdin`을 쓰면 한 줄에서 읽습니다. 협상된 v3 규격은 최대 16자까지 받으며, 잘라 내거나 조용히 약하게 만들지 않습니다.

링크를 만들면 DSM에서 새 링크를 다시 읽어 식별 정보, 비밀번호 보호 여부, 만료일을 확인한 다음 `settings_verified: true`와 함께 URL을 반환합니다. DSM이 시각을 반환하면 만료 정보에 포함됩니다. 설정이 다르면 CLI는 새로 확인된 그 링크만 취소하려고 시도하고 실패를 보고합니다. 다시 읽기나 취소 결과가 불확실하면 재시도하기 전에 `co syno share list`를 확인해야 하며, 몰래 다른 링크를 만드는 일은 절대 없습니다. 이 설정 확인이 공유 페이지에서 직접 접근을 테스트하는 것을 대신하지는 않습니다.

목록에서는 `--show-url`을 붙이지 않으면 링크만 있으면 누구나 쓸 수 있는 URL을 숨기고, ID/경로/만료/보호 여부/제공자 상태를 보여 줍니다. 공유를 취소하려면 확인이나 `--yes`가 필요하며, 원본은 절대 삭제하지 않습니다. 이 핵심 기능에는 공개된 파일 삭제 명령이나 서비스 제어 명령이 없습니다.

## 출력과 종료 코드

모든 말단 명령은 스키마 1 JSON 엔벨로프 하나를 지원하며, `provider`, `nas`, `command`, `ok`, `status`, `complete`, `data`, `error`와 따옴표 처리된 `next_command`를 담습니다. `--json`은 프롬프트나 ANSI를 절대 출력하지 않습니다. 사람용 결과는 stdout에 읽기 좋은 JSON으로 나오고, 복구 힌트 하나는 stderr로 나갑니다. 사람용 출력은 스크립트용 API가 아닙니다.

| 종료 코드 | 의미 |
| --- | --- |
| 0 | 작업 완료, 또는 성공한 빈 목록 |
| 1 | 작업 실패, 일부만 확인/전송됨, 대기 중이거나 결과를 알 수 없는 작업, 또는 확인 거절 |
| 2 | 사용법/입력 오류, 또는 무인 모드에서 대화형 전용 옵션 사용 |
| 130 | 중단됨. 쓰기를 반복하기 전에 원격 상태를 확인하세요 |

종료 코드뿐 아니라 결과도 읽으세요. 인증 없음, 지원하지 않는 출처, 오래된 커서, 충돌, 불완전한 검색, 불확실한 쓰기에는 서로 다른 오류 코드가 있습니다. 결과가 비어 있을 때 있지도 않은 첫 행을 다운로드하라고 제안하는 일은 없습니다.

선택해서 실행하는 명령 인수 테스트는 후보 버전의 Python으로 `scripts/acceptance/synology_release.py`를 실행하고 `--nas`, `--parent`, `--allow-fixture-writes`를 명시하세요. 합성 공유 링크가 필요할 때만 `--allow-test-share`를 추가하세요. 스크립트는 고유한 픽스처 디렉터리를 만들고, 명령 결과와 전송된 바이트를 확인한 뒤, 자신이 만든 파일과 링크를 제거합니다. 소유자의 로그인은 유지합니다. 보고서에는 로컬 테스트 경로가 들어 있을 수 있으므로 공유하기 전에 검토하세요. 이번 변경에는 실제 기기의 보고서가 포함되어 있지 않습니다.
