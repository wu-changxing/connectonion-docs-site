---
title: "co proxy: 이 컴퓨터의 인터넷 연결을 에이전트에게 빌려주기 | ConnectOnion"
description: "허가한 에이전트와 이 컴퓨터의 인터넷 연결을 공유해, 에이전트가 내 네트워크에서 웹을 탐색하게 하세요."
heading: "co proxy"
source: "06b8fb7cd0c6"
anchors: ["how-it-connects","what-gets-shared-and-what-does-not","dns-and-the-two-decisions","options","security","verified"]
---

허가한 에이전트에게 이 컴퓨터의 인터넷 연결을 빌려줍니다.

원격 에이전트가 검색 결과나 페이지 마크다운만 필요하면 전체 브라우저 세션 대신 [AI 에이전트용 웹 검색 CLI](/cli/search)를 쓰세요.

서버에서 실행되는 브라우저는 데이터 센터 주소로 인터넷에 접속합니다. 연결을 공유하면 그 트래픽이 대신 *여기*에서 나가게 됩니다.

```text
browser on the host  ──▶  your computer  ──▶  the internet (your address)
```

```bash
co proxy share to 0xHOST     # lend your connection to one agent
co proxy status              # what is shared right now
co proxy stop 0xHOST         # stop lending
co proxy diagnose 0xHOST     # why a share is not working
```

그런 다음 이 연결로 원격 세션을 시작하세요.

```bash
co remote-browser 0xHOST start --proxy shared
```

`--proxy direct`(기본값)를 쓰면 호스트가 자기 연결을 그대로 씁니다.

`co remote-browser config 0xHOST`로 주소를 한 번 기억해 두면 위의 주소는 모두 생략할 수 있습니다. 그러면 `co proxy share`, `stop`, `diagnose`가 그 주소를 사용합니다.

## 연결 방식

내 컴퓨터가 호스트에 연결합니다. 이쪽에서 수신 대기하는 것이 없으므로, 포트 포워딩이나 터널 없이도 가정용 공유기나 호텔 NAT 뒤에서 동작합니다. `co proxy share`는 `co remote-browser`와 같은 서명된 직접 WebSocket을 열고, 내가 서명한 허가서(호스트와 만료 시각을 명시)로 연결을 붙인 다음, 그 소켓으로 호스트의 요청을 처리합니다. 이 이름을 확인해 달라, 이 주소에 연결해 달라, 여기 바이트가 있다는 식입니다.

```text
your computer ──dials──▶ host        PROXY_ATTACH  (signed grant)
your computer ◀──────── host         PROXY_STREAM  resolve / connect / data
```

공유가 연결되어 있는 동안 명령은 계속 실행됩니다. 소켓이 끊어지면 간격을 늘려 가며(1초, 2초, ... 최대 60초) 다시 연결하고, 만료 시각이 같은 허가서로 다시 붙습니다. 그동안 `co proxy status`는 `attached` 또는 `reconnecting`을 표시합니다. 공유는 직접 멈추거나, `--ttl`이 끝나거나(기본 24시간), 프로세스가 종료되면 끝납니다.

직접 연결만 받아들입니다. 릴레이는 제어 프레임만 전달하고 페이지 바이트는 전달하지 않습니다. 릴레이로만 호스트에 닿을 수 있으면 공유는 이를 보고하고 계속 재시도합니다.

## 공유되는 것과 공유되지 않는 것

**공유됨:** 정책이 이미 허용하는 목적지에 한해 공개 웹으로 나가는 경로.

**공유되지 않음:** 내 연결 뒤에 있는 네트워크. 공유에는 호스트 자체의 이그레스 게이트웨이와 같은 목적지 정책이 적용됩니다. 그래서 원격 에이전트는 내 공유기, NAS, 노트북의 서비스, LAN의 어떤 것에도 닿을 수 없으며, 이런 요청에는 `403 DESTINATION_ADDRESS_DENIED`가 돌아옵니다. 연결을 빌려주는 것은 네트워크를 빌려주는 것이 아닙니다. 원격 호출자가 호스트의 사설 네트워크에 들어가지 못하게 막는 바로 그 검사가 내 네트워크도 막아 줍니다.

브라우저 프로필, 쿠키, 파일, 자격 증명을 읽는 것은 없습니다. 터널은 원격 브라우저가 이미 보내기로 한 바이트만 나르며, HTTPS에서는 TLS 세션이 종단 간으로 유지됩니다. 공유는 소켓을 연결하고 바이트를 복사할 뿐, 인증서를 설치하지 않고 페이지 내용도 보지 못합니다.

## DNS와 두 번의 판단

`shared` 모드에서 원격 서버는 브라우저 목적지의 이름을 직접 확인하지 않습니다. 서버의 비공개 게이트웨이가 Laptop Proxy에 호스트 이름 확인을 요청합니다. 먼저 노트북이 전체 응답 집합을 분류하고, 원격 게이트웨이가 같은 집합을 독립적으로 분류해 숫자 주소 하나를 고릅니다. 그런 다음 노트북이 공개 소켓을 열기 전에 그 숫자 주소를 다시 한번 분류합니다.

```text
WTF Browser: example.com
        ↓ no server DNS
Laptop DNS: 93.184.216.34
        ↓ complete answer set is accepted by both machines
CONNECT 93.184.216.34:443      ← final Laptop dial
```

이렇게 하면 어느 한쪽 컴퓨터의 판단만 믿지 않고도 원격 WTF Browser에 노트북의 DNS와 공인 IP 경계를 적용할 수 있습니다. Chromium의 대상 DNS, QUIC, 프록시를 거치지 않는 WebRTC UDP는 꺼져 있으며, 브라우저에는 프록시를 우회하는 직접 연결 대체 경로가 없습니다.

## 옵션

| 옵션 | 하는 일 |
| --- | --- |
| `--json` | 스크립트와 에이전트를 위한 완전하고 안정적인 엔벨로프 형식 |
| `--ttl SEC` | 지정한 시간이 지나면 자동으로 공유 중지(기본값: 24시간) |

`co proxy stop`은 실행 중인 공유에 인증된 중지 요청을 보내고, 연결이 해제되고 종료될 때까지 기다린 다음에야 성공을 보고합니다. 오래된 상태를 지우는 것을 공유 중지로 치지 않습니다.

`co proxy diagnose`는 "공유한 적 없음", "공유 프로세스가 사라짐", "프로세스는 살아 있지만 지금 연결되어 있지 않음"을 구분하고, 각각을 해결하는 명령 하나를 알려 줍니다.

## 보안

- **허가서에는 내가 서명합니다.** 연결할 때 이 컴퓨터의 ID로 서명한 허가서를 함께 보내며, 여기에는 보유자인 호스트와 만료 시각이 명시됩니다. 호스트는 다른 호스트용 허가서, 만료된 허가서, 소켓의 ID가 아닌 다른 누군가가 서명한 허가서를 거부합니다. 그래서 허가서를 복사해도 복사한 사람에게는 쓸모가 없습니다.
- **내 세션만 사용합니다.** 호스트는 연결된 공유를 내 주소별로 관리합니다. 내 ID로 실행한 `co remote-browser start --proxy shared`만 내 공유를 쓰며, 다른 사람의 세션은 쓸 수 없습니다.
- **서명은 한 방향, TLS는 양방향입니다.** 내가 호스트로 보내는 프레임은 다른 명령과 마찬가지로 Ed25519로 서명됩니다. 호스트가 나에게 보내는 프레임은 서명되지 않습니다. 이미 ID를 확인한 엔드포인트에 내가 연 TLS 세션 안으로 도착하며, 다른 누구도 그 소켓에 끼어들 수 없습니다.
- **한도가 있습니다.** 공유당 스트림 수와 프레임당 바이트 수에 상한이 있습니다. 허가서의 `max_bytes`와 `expires_at`은 호스트에서 적용되고, 공유는 `--ttl`이 되면 스스로 멈춥니다.
- **정책은 양쪽에 적용됩니다.** 모든 목적지를 호스트에서 한 번, 내 컴퓨터에서 다시 한번 분류합니다. 내 LAN은 내 것으로 남습니다.

## 검증 결과

직접 연결 대체 경로 없이 비공개 이그레스 정책으로 실행한 Google Cloud 서버의 브라우저가 시드니에 있는 노트북을 거쳐 나가는 모습입니다.

```text
the server's own address        34.21.243.229
what the site saw               129.94.43.159   (the laptop's)
```

공유 없이 같은 요청을 보내면 서버의 주소가 나옵니다. 이 명령이 존재하는 이유가 바로 그것입니다.
