---
title: "OIP WebSocket 协议 | ConnectOnion"
description: "一条经过认证的浏览器连接，负责准入、会话、提示词、审批、模式、计划和服务商活动。"
heading: "OIP WebSocket 协议"
lead: "一条经过认证的浏览器连接，负责准入、会话、提示词、审批、模式、计划和服务商活动。"
source: "7c9a1b4bedbe"
anchors: ["connect","rolling-compatibility","core-frames"]
---

## 连接

客户端为 `CONNECT` 签名。通过信任检查后，Host 会返回确切的协议描述，以及具有权威性的权限配置。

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

## 滚动兼容

Host 会在公开的 `/info` 发布同一份有大小限制的描述，并带上 `Cache-Control: no-store`；React 会在 `CONNECT` 里发送自己的描述。在 1.7 预览版系列期间，没有描述的稳定版对端会被当作旧的 OIP 0.1。

新增的、非权威性的未知事件会被忽略。如果对方声明的版本不兼容，会变成一个有类型、不可重试的错误，并关闭 socket，这样界面就会提示刷新或升级，而不是陷入重连循环。

## 核心帧

| CONNECT | 认证，并开始或恢复会话 |
| --- | --- |
| INPUT | 发送下一条用户提示词 |
| APPROVAL_RESPONSE | 回应当前的工具审批 |
| mode_change | 请求切换到某个 Host 权限配置 |
| INTERRUPT | 以协作方式停止当前轮次 |
| OUTPUT | 完成一轮，会话保持活跃 |
| plan | 替换整份用于观察的计划 |
| provider_invocation | 归组原生 Codex 或 Claude Code 的活动 |
