---
title: "OIP WebSocket 프로토콜 | ConnectOnion"
description: "온보딩, 세션, 프롬프트, 승인, 모드, 계획, 제공자 활동을 인증된 브라우저 연결 하나로 처리합니다."
heading: "OIP WebSocket 프로토콜"
lead: "온보딩, 세션, 프롬프트, 승인, 모드, 계획, 제공자 활동을 인증된 브라우저 연결 하나로 처리합니다."
source: "7c9a1b4bedbe"
anchors: ["connect","rolling-compatibility","core-frames"]
---

## 연결

클라이언트가 `CONNECT`에 서명합니다. 신뢰 확인이 끝나면 호스트가 정확한 프로토콜 디스크립터와 기준이 되는 권한 프로필을 반환합니다.

```
{
  "type": "CONNECTED",
  "session_id": "550e8400-...",
  "status": "new",
  "protocol": {
    "name": "oip",
    "version": "0.1",
    "min_version": "0.1",
    "max_version": "0.1",
    "websocket_path": "/ws"
  },
  "session_modes": {
    "currentModeId": ":read-only",
    "availableModes": [
      {"id": ":read-only", "name": "Read only"},
      {"id": ":workspace", "name": "Auto"}
    ]
  }
}
```

## 단계적 배포 중 호환성

호스트는 공개 `/info`에서 `Cache-Control: no-store`와 함께 크기가 제한된 같은 디스크립터를 공개하고, React는 자신의 디스크립터를 `CONNECT`에 담아 보냅니다. 디스크립터가 없는 안정 버전 피어는 1.7 프리뷰 기간에 레거시 OIP 0.1로 취급합니다.

새로 추가된 알 수 없는 이벤트는 기준 정보를 담은 것이 아니라면 무시합니다. 상대가 호환되지 않는 버전을 알리면 재시도할 수 없는, 유형이 지정된 오류 하나를 내고 소켓을 닫습니다. 그래서 UI는 재연결을 끝없이 반복하지 않고 새로 고침이나 업그레이드를 안내합니다.

## 핵심 프레임

| CONNECT | 인증하고 세션을 시작하거나 이어 갑니다 |
| --- | --- |
| INPUT | 다음 사용자 프롬프트를 보냅니다 |
| APPROVAL_RESPONSE | 현재 도구 승인 요청에 응답합니다 |
| mode_change | 호스트 권한 프로필을 요청합니다 |
| INTERRUPT | 진행 중인 턴을 협조적으로 중단합니다 |
| OUTPUT | 턴을 완료하고 세션은 유지합니다 |
| plan | 관찰용 계획 전체를 교체합니다 |
| provider_invocation | 네이티브 Codex 또는 Claude Code 활동을 묶습니다 |
