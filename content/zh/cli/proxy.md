---
title: "co proxy：把这台电脑的网络借给智能体 | ConnectOnion"
description: "把这台电脑的网络连接共享给你授权的智能体，让它从你的网络访问网页。"
heading: "co proxy"
source: "06b8fb7cd0c6"
anchors: ["how-it-connects","what-gets-shared-and-what-does-not","dns-and-the-two-decisions","options","security","verified"]
---

把这台电脑的网络连接借给你授权的智能体。

如果远程智能体只需要搜索结果或把页面读成 Markdown，请用[面向 AI 智能体的网页搜索 CLI](/cli/search)，不必开完整的浏览器会话。

在服务器上运行的浏览器，是从数据中心的地址访问互联网的。共享你的连接之后，它的流量就会从*这里*发出：

```text
browser on the host  ──▶  your computer  ──▶  the internet (your address)
```

```bash
co proxy share to 0xHOST     # lend your connection to one agent
co proxy status              # what is shared right now
co proxy stop 0xHOST         # stop lending
co proxy diagnose 0xHOST     # why a share is not working
```

然后让远程会话使用它：

```bash
co remote-browser 0xHOST start --proxy shared
```

`--proxy direct`（默认）让主机使用它自己的连接。

只要 `co remote-browser config 0xHOST` 记住了一个地址，上面所有的地址就都可以省略；`co proxy share`、`stop` 和 `diagnose` 会使用记住的地址。

## 连接方式

由你的电脑主动连接主机，这里不监听任何端口，所以在家用路由器或酒店 NAT 后面也能用，不需要端口转发或隧道。`co proxy share` 打开的，是和 `co remote-browser` 一样的直连签名 WebSocket。它附上一份由你签名的授权（写明主机和有效期），然后通过这个 socket 响应主机的请求：解析这个域名、连接这个地址、传送这些字节。

```text
your computer ──dials──▶ host        PROXY_ATTACH  (signed grant)
your computer ◀──────── host         PROXY_STREAM  resolve / connect / data
```

共享期间，命令会一直运行。如果 socket 断开，它会按逐步延长的间隔重连（1 秒、2 秒……最长 60 秒），并用有效期相同的授权重新接入；这期间 `co proxy status` 会显示 `attached` 或 `reconnecting`。你主动停止、`--ttl` 到期（默认 24 小时）或进程退出时，共享就会结束。

只接受直连。中继只传送控制帧，不传送网页内容；如果只能通过中继连到主机，共享会报告这个情况并继续重试。

## 会共享什么，不会共享什么

**会共享：** 一条通往公共互联网的出口，只限策略已经允许的目的地。

**不会共享：** 你的连接背后的网络。共享使用的目的地策略，和主机自己的出口网关相同，所以远程智能体无法访问你的路由器、NAS、笔记本电脑上的服务，或局域网里的任何设备，这些请求都会返回 `403 DESTINATION_ADDRESS_DENIED`。借出连接不等于借出网络；阻止远程调用者进入主机私有网络的那项检查，同样也阻止它进入你的网络。

没有任何程序会读取你的浏览器配置文件、Cookie、文件或凭据。隧道传送的只是远程浏览器已经决定要发送的字节；对 HTTPS 来说，TLS 会话始终是端到端的。共享程序只负责连接 socket 和复制字节，不安装证书，也看不到网页内容。

## DNS 与两次判断

在 `shared` 模式下，远程服务器不会解析浏览器要访问的域名，而是由它的私有网关请 Laptop Proxy 解析。首先，Laptop 对完整的解析结果进行分类；接着，远程网关对同一组结果独立分类，并选出一个数字地址；最后，Laptop 对这个数字地址再分类一次，然后才打开通往公网的 socket。

```text
WTF Browser: example.com
        ↓ no server DNS
Laptop DNS: 93.184.216.34
        ↓ complete answer set is accepted by both machines
CONNECT 93.184.216.34:443      ← final Laptop dial
```

这样，远程的 WTF Browser 用的就是 Laptop 的 DNS 和公网 IP 边界，而不必只相信其中任何一台机器的判断。Chromium 对目标域名的 DNS 查询、QUIC 和不走代理的 WebRTC UDP 都已禁用，浏览器也不会回退到 Direct 代理。

## 选项

| 选项 | 作用 |
| --- | --- |
| `--json` | 输出完整、稳定的结果结构，供脚本和智能体使用 |
| `--ttl SEC` | 过了这么久就自动停止共享（默认 24 小时） |

`co proxy stop` 会向正在运行的共享发送经过验证的停止请求，等它断开并退出之后，才报告成功。单纯删除过期的状态，不算停止共享。

`co proxy diagnose` 会区分三种情况：“从未共享过”“共享进程已经不在”和“进程还在，但目前没有接入”，每种情况都会给出一条对应的修复命令。

## 安全

- **授权由你签名。** 接入时附带一份由这台电脑的身份签名的授权，写明持有者是哪台主机，以及有效期。如果授权写的是别的主机、已经过期，或签名者不是这个 socket 上的身份，主机都会拒绝，所以别人复制了授权也没有用。
- **只有你自己的会话能用。** 主机按你的地址登记接入的共享。用你的身份运行 `co remote-browser start --proxy shared`，才会使用你的共享；其他人的会话都不行。
- **单向签名，双向 TLS。** 你发给主机的帧和其他命令一样，都带有 Ed25519 签名。主机发回给你的帧没有签名：它们通过你打开的 TLS 会话到达，而对方端点的身份你已经验证过，其他人无法往这个 socket 里注入内容。
- **有上限。** 每个共享的流数量和每帧的字节数都有上限；授权里的 `max_bytes` 和 `expires_at` 由主机强制执行，共享到了 `--ttl` 也会自己停止。
- **两端都执行策略。** 每个目的地都会先在主机上分类，再在你的电脑上分类一次。你的局域网仍然只属于你。

## 验证结果

一台 Google Cloud 服务器上的浏览器，以私有出口策略启动，没有直连回退，通过悉尼的一台笔记本电脑访问外网：

```text
the server's own address        34.21.243.229
what the site saw               129.94.43.159   (the laptop's)
```

同样的请求，不用共享时显示的是服务器的地址，而这正是这条命令存在的原因。
