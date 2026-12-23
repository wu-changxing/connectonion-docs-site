---
title: "co server: 내 서버 등록, 점검, 배포 | ConnectOnion"
description: "서버를 등록하고, 사전 점검으로 충족하지 못한 요구 사항이 무엇인지 확인한 다음, co deploy --to로 배포하세요."
heading: "co server"
source: "496b405a193f"
anchors: ["why-a-server-rather-than-a-container","co-server-new","co-server-add","co-server-ls","co-server-check","co-server-ssh","forget-vs-destroy","co-server-invoice","what-lives-on-the-server","see-also"]
---

배포할 때마다 새로 만들고 버리는 컨테이너가 아니라, 배포를 *그 위에* 올리는 내 소유의 서버입니다.

```bash
co server new prod                       # have one created for you
co server add prod --ssh you@1.2.3.4     # or register one you already have
co server ls                             # what you can deploy to, and what each costs
co server invoice prod                   # its invoices (monthly billing)
co server check prod                     # preflight
co server ssh prod                        # a shell on it
co deploy --to prod                       # put an agent there
```

## 컨테이너가 아니라 서버를 쓰는 이유

호스팅 컨테이너는 배포할 때마다 새로 빌드되고 처음부터 시작합니다(ConnectOnion Cloud는 2026년 12월 21일에 종료될 때까지 이 방식이었습니다). 내 서버에는 이런 장점이 있습니다.

- **ID가 유지됩니다.** 예전에는 다시 배포하면 새 에이전트 주소가 만들어져 에이전트의 이메일이 바뀌고, 다른 에이전트가 부여한 신뢰 관계가 모두 무효가 되었습니다.
- **기록이 이어집니다.** Control Center가 보여 주는 과거 기록은 `.co/logs/`와 `.co/evals/`에서 나옵니다.
- **새벽 2시에 직접 고친 것이 내일도 그대로 있습니다.** 이미지를 기준으로 삼으면 다음 배포 때 사라집니다.

내 서버에서는 배포가 코드를 동기화하고 systemd 유닛을 다시 시작합니다. `.co/`는 절대 건드리지 않으므로 세 가지 모두 유지됩니다.

## co server new

서버를 대신 만들고 로컬에 등록하므로 IP를 입력할 일이 없습니다. 가격과 요금 부과 방식을 보여 준 다음 물어봅니다.

요금을 어떻게 부과할지는 백엔드가 정하며, 질문에는 실제로 적용되는 방식이 나옵니다. CLI는 `/servers/pricing`에서 이 정보를 읽으므로, 백엔드가 다른 방식을 쓰려는데 엉뚱한 방식을 안내하는 일은 없습니다.

- **월 단위 선불**(월 결제를 지원하는 oo-api): 첫 달 요금은 서버를 만들 때 청구됩니다. 다음 달부터는 그 달이 시작될 때 크레딧에서 차감됩니다. 서버를 없애면 그 달의 남은 기간만큼 환불됩니다.
- **12개월 일시불**(그 이전 백엔드): 1년 요금이 만들 때 청구되며, 질문에 `$30 / month — $360.00 for 12 months, charged now`라고 나옵니다.

월 결제 백엔드에서는 이렇습니다.

```
$ co server new prod --machine e2-standard-4 --disk 200

  name          prod
  region        australia-southeast1
  machine       e2-standard-4 — 4 vCPU, 16 GB
  disk          200 GB pd-balanced — 20 GB included, $0.18 / GB / month beyond
  cost          $222.40 / month — first month charged now, then at the start of each month from credits; destroy refunds the unused part
  your balance  $500.00 → $277.60 after the first month

? Create it? (y/N)
```

첫 달 요금은 서버를 만들 때 청구되고, 서버가 만들어지면 언제까지 결제되었는지 날짜가 출력됩니다. 다음 달부터는 그 달이 시작될 때 크레딧에서 차감됩니다. 잔액이 첫 달 요금을 낼 수 있을 만큼 있어야 하고, 계정에 미납금이 없어야 합니다. 부족하면 명령이 멈추고(미리 알 수 있으면 묻기 전에) 아무것도 만들거나 청구하지 않습니다. 서버를 만들지 못하면 그 달 요금은 전액 환불됩니다. 질문을 건너뛰는 방법은 `--yes`뿐입니다.

서버는 기본적으로 **시드니**에 만들어지고, Ubuntu 24.04로 부팅하며, 복구 문구에서 만든 SSH 키가 들어 있습니다. 그 밖에 설치되는 것은 없습니다. 첫 `co deploy --to`가 python, venv, systemd, Caddy를 설정합니다.

| 플래그 |  |
| --- | --- |
| `--machine e2-medium` | 다른 크기. 목록과 가격은 백엔드에서 가져옵니다 |
| `--disk 200` | 더 큰 디스크. 백엔드가 제공하는 크기 중 하나(20GB 포함) |
| `--region asia-southeast1` | 시드니가 아닌 곳에 만들기 |
| `--yes` | 가격 확인을 건너뛰기 |

알 수 없는 `--machine`을 쓰면 판매 중인 것과 월 요금을 나열하므로, `co server new prod --machine list`로 목록을 볼 수 있습니다. 16GB `e2-standard-4`와 32GB `e2-highmem-4`는 브라우저나 모델을 실행하는 에이전트용입니다.

리전마다 자체 할당량이 있습니다. 시드니는 동작 중인 서버 4대에서 소진됩니다(우리가 아니라 GCE의 외부 주소 한도입니다). 그래서 한도에 걸렸을 때도 `--region`을 쓰면 됩니다.

```bash
co server new backup --region asia-southeast1
```

12개월 일시불 백엔드에서는 `--disk`를 무시하지 않고 거부하며, 잔액 줄에 결제 후 남는 금액이 나옵니다.

## co server add

이미 가지고 있는 서버를 등록합니다. **자격 증명이 아니라 ssh 대상**을 받습니다. `ssh`를 실행하는 방식이므로 ssh 에이전트와 `~/.ssh/config`가 그대로 쓰입니다.

```bash
co server add pi --ssh pi@192.168.1.50
```

그 뒤의 모든 과정은 우리가 만든 서버와 같은 코드입니다. 차이는 하나뿐입니다. 직접 등록한 서버에는 우리가 준 호스트 이름이 없으므로, 배포가 https를 설정하지 않습니다.

## co server ls

배포할 수 있는 곳을 보여 주며, **요금이 청구되는** 서버와 대조합니다.

```
NAME     TARGET           LAST CHECK            BILLING
prod     co@1.2.3.4       ok                    $222.40/mo · paid until 2026-12-12, renews from credits
lab      co@5.6.7.8       never checked         suspended for non-payment — $30.00 unpaid, disk kept
ghost    co@9.9.9.9       not registered here   $30.00/mo · paid until 2026-12-01, renews from credits

1 server(s) you are billed for are not registered on this machine: ghost
  co server add <name> --ssh <target>   to use one from here
  co server destroy <name>              to stop paying for one

lab owes $30.00 and is stopped; it is deleted on 2026-12-01 unless you top up.

Balance $100.00 does not cover the next month of these servers ($282.40).
A month left unpaid stops the server, then deletes it. Top up before 2026-12-01.
```

서버마다 월 요금, 결제가 끝나는 날짜(다음 달이 청구되는 날), 미납금이 나옵니다. 표 아래에는 잔액으로 모든 서버의 다음 달 요금을 낼 수 있는지 나옵니다. 예전 12개월 약정으로 산 서버에는 대신 `prepaid until <date>`가 나옵니다.

미납된 달이 하나라도 있으면 새 서버를 만들 수 없습니다. 새 서버에 필요한 잔액은 그 서버의 이번 달 요금에 이미 가진 모든 서버의 한 달 요금을 더한 금액입니다.

잔액으로 낼 수 없는 달이 생기면 서버가 정지되고(멈추지만 디스크는 유지됩니다), 계속 내지 않으면 삭제됩니다. 미납금이 있는 서버에는 `ls`가 멈추는 날짜와 삭제되는 날짜를 출력합니다. 백엔드의 `unpaid_since`(가장 오래된 미납 달의 끝)에 `pricing.unpaid` 일정의 일수를 더한 날짜입니다. 다시 시작된 서버는 새 IP를 받습니다. `ls`는 주소가 로컬 항목과 달라진 것을 알아채고, 항목을 업데이트할 `co server add` 줄을 출력합니다.

`~/.co/servers.yaml`은 캐시이고, 장부는 백엔드입니다. 백엔드만 알려 줄 수 있는 행, 즉 **요금은 청구되지만 여기에 등록되지 않은** 행은, 요금을 내고 있는데도 `co`가 달리 보여 줄 방법이 없는 서버입니다. 다른 노트북에서 만들었거나 `co server forget`으로 목록에서 뺀 경우입니다.

오프라인이거나 인증되지 않았으면 BILLING 열이 빠지지만 로컬 대상은 그대로 나옵니다. "물어볼 수 없었다"와 "가진 것이 없다"는 다른 답이므로 절대 하나로 합치지 않습니다.

## co server check

사전 점검입니다. 그래서 "내 서버에서 안 돼요"라는 문제의 원인을 찾을 수 있습니다. Ubuntu 24.04, python 3.11+, systemd, 충분한 디스크를 확인하고, 막연한 실패 대신 충족하지 못한 요구 사항을 알려 줍니다.

## co server ssh

```bash
co server ssh prod                                   # a shell
co server ssh prod 'journalctl -u myagent -f'        # logs
co server ssh prod 'systemctl status myagent'
```

## forget과 destroy의 차이

명령이 일부러 둘로 나뉘어 있습니다. 하나는 요금 청구를 멈추고 다른 하나는 멈추지 않기 때문입니다.

|  | 하는 일 | 서버 |
| --- | --- | --- |
| `co server forget prod` | 로컬 항목을 지움 | 계속 실행되고 계속 청구됨 |
| `co server destroy prod` | 서버를 없앰 | 사라짐. 이번 달의 남은 기간을 환불(예전 12개월 약정이면 그 해의 남은 기간) |

"remove" 하나만 있다면 어느 쪽으로 구현했든 문제가 생깁니다. 요금을 그만 내는 줄 알았는데 계속 청구되거나, 설정을 정리하려다 프로덕션을 삭제하게 됩니다.

`destroy`는 y/N이 아니라 **서버 이름을 다시 입력**하라고 합니다. 무심코 누른 "y"가 바로 두 번째 사고의 원인이기 때문입니다. 입력하기 전에 얼마를 환불하는지 알려 주고, 끝난 뒤 금액과 환불 명세서(credit note)를 출력합니다.

```
$ co server destroy prod
This destroys the machine 'prod' and everything on it.
The disk, the agent's identity, its logs — none of it is recoverable.
The unused part of this month (about $111.20) is refunded to your credits, and the monthly billing stops.

? Type the server name to confirm (prod): prod

Destroying prod …
✓ prod destroyed
$111.20 refunded to your credits for the unused part of this month — credit note SRV-2026-11-000124.
co server invoice prod SRV-2026-11-000124   to see it
```

진행 중인 달의 요금을 한 번도 내지 않은 서버(유예 기간에 있는 서버)는 환불할 것이 없습니다. 대신 실행된 날짜만큼 요금을 내야 합니다. 명령은 그 서버에 대해 아직 내야 할 총액을 알려 주며, 이 금액은 다음에 충전할 때 청구됩니다. 예전 12개월 약정 서버는 대신 그 해의 남은 기간을 금액으로 환불합니다: `$150.41 of $360.00 refunded`.

## co server invoice

매달의 청구에는 모두 청구서가 있고, 없앤 서버는 마지막 달에 쓴 기간에도 청구서가 나옵니다.

```bash
co server invoice prod                                  # list them
co server invoice prod 1                                # print one, by its row in the list
co server invoice prod SRV-2026-12-000123               # or by its number
co server invoice prod SRV-2026-12-000123 --pdf SRV-2026-12-000123.pdf
co server invoice prod --month 2026-12                  # print the ones issued that month
co server invoice --all --month 2026-12                 # every server's, for one month
co server invoice prod --month 2026-12 --json           # the backend's JSON
```

```
INVOICE SRV-2026-12-000123   PAID
Issued    2026-12-12
Bill to   Fictional Widgets Pty Ltd
Server    prod (e2-standard-4, 200 GB disk)
Period    2026-11-12 to 2026-12-12, 30 days

Description                                                 Months   Per month      Amount
e2-standard-4 server                                             1     $190.00     $190.00
200 GB pd-balanced disk: 180 GB beyond the 20 GB included        1      $32.40      $32.40
                                                                     Total USD     $222.40
```

달은 UTC 기준이며 청구서가 발행된 날짜로 고릅니다. `--month` 없이 `--all`을 쓰면 이번 달을 뜻합니다. 모든 금액과 줄은 백엔드가 준 것이고 CLI가 더하는 계산은 없습니다. `--pdf`는 그 텍스트를 A4 페이지에 쓰며, 청구서마다 새 페이지에서 시작하고 긴 줄은 줄바꿈합니다. 번호나 달 없이 `--pdf`를 쓰면 서버에 청구서가 하나일 때 그것을 쓰고, 여러 개면 추측하지 않고 거부합니다. `--pdf`와 `--json`은 함께 쓸 수 없고, `--all`은 서버 이름을 받지 않습니다.

PDF는 내장 Courier 글꼴을 쓰므로 서유럽 문자(cp1252 문자 집합)만 표시할 수 있습니다. 중국어처럼 다른 문자로 된 청구지 이름이나 주소는 PDF에서 빠지고 그렇다는 안내가 한 줄 나오며, 그 자리에 계정 주소가 표시됩니다. `co server invoice <name> <number>`를 쓰면 전체 텍스트가 출력됩니다. 아직 12개월 일시불로 청구하는 백엔드는 서버 청구서를 발행하지 않으며, 명령이 그렇게 알려 줍니다.

## 서버에 있는 것

```
/srv/<agent>/            code, rsynced each deploy
/srv/<agent>/.venv       dependencies
/srv/<agent>/.co/        identity/logs preserved; project config and skills synced
/etc/systemd/system/<agent>.service
/etc/caddy/Caddyfile     the hostname, proxied to the agent
```

프로젝트 최상위 `.gitignore`에 있는 경로도 유지됩니다. `work/`나 `state/`처럼 실행 중에 프로젝트 안에 생기는 디렉터리에 활용하세요.

컨테이너가 하던 일은 `systemctl`이 맡습니다. `Restart=always`로 비정상 종료에서 복구하고, `enable`로 부팅할 때 시작하고, 로그는 journald가 맡습니다.

## 관련 문서

- [deploy.md](../network/deploy.md): 배포하는 세 가지 방법
- [host.md](../network/host.md): `host()`가 하는 일
