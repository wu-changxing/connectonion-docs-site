import type { Guide } from './guides'

export const homeIpEn: Guide = {
  slug: 'cloud-browser-home-ip',
  title: "AI agent browser with a residential IP: a cloud browser on your home connection",
  seoTitle: "AI agent browser with a residential IP: run a cloud browser on your home connection | ConnectOnion",
  description: "Lend your home connection to a server browser with co proxy, so its traffic leaves from your home IP. No port forwards or tunnels, and your LAN stays closed.",
  answer: "Most searches for an AI agent browser with a residential IP end at the same advice: buy a residential proxy plan, or rent a server that comes with a residential address. There is a third option when the address you want is the one your own home already has. `co proxy` lets you lend this computer's internet connection to an agent you authorize, so a browser running on a server sends its traffic out through your computer, and the site sees your home address instead of the server's data-centre address.\n\nThis guide explains what that share covers, how to set it up from the command line, and what stays private on your side. The full command reference is [co proxy](https://docs.connectonion.com/cli/proxy).",
  article: { faq: "FAQ", related: "Further reading" },
  steps: [
    {
      name: "Why a cloud browser shows a data-centre address",
      text: "A browser running on a server reaches the internet from a data-centre address. That is simply where the machine is connected. When the browser runs on your own computer at home, the situation is different: the [WTF Browser](https://browser.openonion.ai/) site notes that running the browser on a computer connected to your home broadband means sites see your residential IP when you connect directly. The gap appears when the browser moves to a server, because the address moves with it.\n\n`co proxy` closes that gap by lending the server browser the connection of a computer you control.\n\n```\nbrowser on the host  ──▶  your computer  ──▶  the internet (your address)\n```",
    },
    {
      name: "Lend your home connection with co proxy",
      text: "On the computer whose connection you want to lend, usually the one on your home broadband:\n\n```bash\nco proxy share to 0xHOST     # lend your connection to one agent\nco proxy status              # what is shared right now\n```\n\nThen start the remote session so that it uses the share:\n\n```bash\nco remote-browser 0xHOST start --proxy shared\n```\n\n`--proxy direct` is the default and keeps the host on its own connection. If you run `co remote-browser config 0xHOST` once, the address is remembered, and `co proxy share`, `co proxy stop` and `co proxy diagnose` can be run without it.\n\nTo stop lending:\n\n```bash\nco proxy stop 0xHOST\n```\n\nThe share also ends when `--ttl` runs out (the default is 24 h) or when the `co proxy share` process exits. Add `--ttl SEC` to choose a shorter or longer window, and `--json` when a script or an agent needs the complete, stable output.\n\n`co remote-browser` manages the session on the other machine: it starts and stops the browser there, and only you can see and stop the sessions you start. Its commands are `config`, `start`, `sessions`, `status`, `stop` and `diagnose`, and `--proxy MODE` chooses `direct` (the host's connection) or `shared` (yours).",
    },
    {
      name: "What the documented check showed",
      text: "The [co proxy reference](https://docs.connectonion.com/cli/proxy) records one check: a browser on a Google Cloud server, launched with the private egress policy and no direct fallback, egressing through a laptop in Sydney.\n\n```\nthe server's own address        34.21.243.229\nwhat the site saw               129.94.43.159   (the laptop's)\n```\n\nThe same request without the share reported the server's address. This is one documented check of which address a site sees, and it says nothing about speed or about how any particular site treats that address.",
    },
    {
      name: "How the connection is made",
      text: "Your computer dials the host. Nothing listens on your computer, so the share works from behind a home router or a hotel NAT without port forwards or tunnels. `co proxy share` opens the same direct, signed WebSocket that `co remote-browser` uses, attaches with a grant you sign that names the host and an expiry, and then serves the host's requests over that socket: resolve this name, connect to this address, here are the bytes.\n\nThe command keeps running while the share is attached. If the socket drops, it reconnects with backoff (1 s, 2 s, and so on up to 60 s) and re-attaches with a grant carrying the same expiry. `co proxy status` shows attached or reconnecting while that happens.\n\nOnly a direct connection is accepted. The relay carries control frames, not page bytes, and if the host is reachable only through the relay, the share reports that and keeps retrying.",
    },
    {
      name: "Your home network stays yours",
      text: "Sharing a connection is not the same as sharing a network. The share carries an outbound path to the public web, for destinations the policy already allows. It does not carry the network behind your connection. The share applies the same destination policy as the host's own egress gateway, so a remote agent cannot reach your router, your NAS, a service on your laptop, or anything on your LAN; those requests come back `403 DESTINATION_ADDRESS_DENIED`.\n\nNothing reads your browser profile, cookies, files or credentials. The tunnel carries bytes the remote browser already decided to send. For HTTPS, the TLS session stays end to end: the share connects a socket and copies bytes, installs no certificate, and sees no page content.\n\nDNS is handled on your side as well. In shared mode the remote server does not resolve browser destinations; its private gateway asks your computer to resolve the hostname. Your computer classifies the complete answer set, the remote gateway independently classifies the same set and selects one numeric address, and your computer classifies that numeric address again before opening the public socket. Chromium target DNS, QUIC and non-proxied WebRTC UDP are disabled, and the browser has no direct proxy fallback.\n\nThe grant is signed by this computer's identity. The host refuses a grant for another host, an expired one, or one signed by anyone other than the identity on the socket, so a copied grant is useless to whoever copied it. The host keys attached shares by your address, which means only sessions started from your identity use your share.",
    },
    {
      name: "Local browser or server browser",
      text: "If the agent can run on your home computer, the simplest residential IP is the one that computer already uses, because the browser goes out through the connection it sits on. [Give an AI agent a real, logged-in browser](https://docs.connectonion.com/guides/ai-agent-browser) covers that local setup with `co browser`, which keeps one real browser open between commands with a persistent profile, so you can log in by hand once, 2FA included. `co proxy` is for the other case, where the browser runs on a server and you want its traffic to leave from your address. The [co browser command reference](https://docs.connectonion.com/cli/browser-command) lists the local browser commands.\n\nOn pricing, the [WTF Browser pricing page](https://browser.openonion.ai/pricing/) says self-serve runs on your machine with the IP you bring, so there is no metered residential-GB charge stacked on top of the hourly rate.",
    },
  ],
  faq: [
    ["Why do AI agents get blocked on datacenter IPs?", "A browser on a server reaches the internet from a data-centre address, and that address is what the site sees. This guide does not measure how often sites block such addresses. What `co proxy` changes is the address itself: with a share attached, the traffic arrives from your computer, and the documented check above shows the site seeing the laptop's address."],
    ["Can a cloud browser use my home IP address?", "Yes, for the outbound path that `co proxy` documents. Lend the connection with `co proxy share to 0xHOST`, then start the remote session with `co remote-browser 0xHOST start --proxy shared`, and the server browser's requests to the public web go out through your computer."],
    ["Do I need to open a port on my home router?", "No. Your computer dials the host and nothing listens on your side, so it works behind a home router or a hotel NAT without port forwards or tunnels."],
    ["Can the remote agent reach my home network or router?", "No. Requests for your router, NAS, laptop services or LAN come back `403 DESTINATION_ADDRESS_DENIED`, and every destination is classified on the host and again on your computer."],
    ["Does sharing my connection expose my cookies or passwords?", "No. Nothing reads your browser profile, cookies, files or credentials, HTTPS stays end to end, and no certificate is installed."],
    ["What happens if my computer disconnects?", "If the socket drops, `co proxy share` reconnects with backoff, up to 60 s between attempts, and re-attaches with a grant carrying the same expiry. The share ends when you stop it, when `--ttl` runs out, or when the process exits. The browser has no direct proxy fallback in shared mode. If a share is not working, `co proxy diagnose 0xHOST` tells you whether it was never shared, whether the share process is gone, or whether the process is alive but not attached, and gives the command that fixes it."],
    ["Is this the same as a residential proxy service?", "No. A residential proxy service sells access to addresses it provides. `co proxy` lends the connection of a computer you control to one agent you authorize, through a grant you sign, and only your own sessions can use it."],
  ],
  related: [
    ["co proxy reference", "https://docs.connectonion.com/cli/proxy"],
    ["Remote browser field notes", "https://docs.connectonion.com/blog/topics/remote-browser"],
    ["A browser on a server, using your address", "https://docs.connectonion.com/blog/a-server-browser-that-uses-your-address"],
    ["ConnectOnion", "https://www.connectonion.com/"],
  ],
  keywords: ['co proxy', 'WTF Browser', "AI agent browser with a residential IP: a cloud browser on your home connection"],
  updated: '2026-12-29',
}

export const homeIpZh: Guide = {
  slug: 'cloud-browser-home-ip',
  title: "云端浏览器怎么用家里的住宅 IP",
  seoTitle: "云端浏览器怎么用家里的住宅 IP：用 co proxy 把 AI agent 的浏览器流量走家庭宽带 | ConnectOnion",
  description: "服务器上的浏览器从机房地址访问互联网。用 co proxy 把家里电脑的网络借给授权的智能体，让它的流量从家庭宽带的住宅 IP 发出，省去端口映射和隧道。",
  answer: "把 AI agent 的浏览器从自己家里的电脑搬到云服务器上，浏览器本身可以不变，出口地址却会跟着换，因为服务器上的浏览器是从数据中心的地址访问互联网的，而你在家用的是运营商分给家庭宽带的地址，也就是大家常说的住宅 IP。想让云端的浏览器也从住宅 IP 出去，常见的办法是去买住宅代理，或者租一台带住宅 IP 的服务器；如果你真正想用的就是自己家里那条宽带，ConnectOnion 的 `co proxy` 提供了另一条路，把这台电脑的网络连接借给你授权的智能体，让服务器上浏览器的流量改从你的电脑发出去。整套操作都是命令行，下文按顺序说明它共享了什么、怎么配置，以及家里的局域网为什么不会因此暴露，命令的完整说明见 [co proxy 中文文档](https://docs.connectonion.com/zh/cli/proxy)。",
  article: { faq: "常见问题", related: "延伸阅读" },
  steps: [
    {
      name: "家庭宽带的地址，和机房的地址",
      text: "在家里的电脑上直接运行浏览器时，网站看到的就是这条家庭宽带的地址，[WTF Browser 官网](https://browser.openonion.ai/)的常见问题里也写得很直接，在连接家庭宽带的电脑上运行浏览器，直接连接时网站看到的就是你的住宅 IP。浏览器一旦放到服务器上，出口地址就跟着换成了数据中心的地址，这正是 `co proxy` 要处理的情况；共享之后，服务器上的浏览器先把请求交给你的电脑，再由你的电脑连到互联网，所以网站那一端看到的是你这边的地址，流量的路径如下：\n\n```\nbrowser on the host  ──▶  your computer  ──▶  the internet (your address)\n```",
    },
    {
      name: "在家里的电脑上借出网络",
      text: "在你想借出网络的那台电脑上运行下面的命令，通常就是连着家庭宽带的那台，第一条把网络借给地址为 `0xHOST` 的那个智能体，第二条查看现在共享了什么：\n\n```bash\nco proxy share to 0xHOST     # 把你的网络借给一个智能体\nco proxy status              # 现在共享了什么\n```\n\n然后让远程会话使用这份共享，`--proxy direct` 是默认值，主机继续使用它自己的连接：\n\n```bash\nco remote-browser 0xHOST start --proxy shared\n```\n\n如果先运行一次 `co remote-browser config 0xHOST` 把地址记下来，之后的 `co proxy share`、`co proxy stop` 和 `co proxy diagnose` 都可以省略地址。不想再借的时候，用下面这条命令停止共享：\n\n```bash\nco proxy stop 0xHOST\n```\n\n你主动停止、`--ttl` 到期（默认 24 小时）或进程退出时，共享都会结束；想缩短或延长共享时间，可以加上 `--ttl SEC`，脚本或智能体需要完整、稳定的输出时，可以加上 `--json`。有人说的“本地代理”，在这里指的就是这台在你自己电脑上运行的程序，它和常见的代理客户端有一点不同，由你的电脑主动连接主机，你这边不监听任何端口，所以在家用路由器或酒店 NAT 后面也能用，端口转发和隧道都可以省掉。`co remote-browser` 负责管理另一台机器上的浏览器会话，在那边启动和停止浏览器，而且只有你能看到和停止自己启动的会话；它的子命令是 `config`、`start`、`sessions`、`status`、`stop` 和 `diagnose`，`--proxy MODE` 用来选择 `direct`（主机自己的连接）或 `shared`（你的连接）。",
    },
    {
      name: "文档里记录的一次验证",
      text: "[co proxy 文档](https://docs.connectonion.com/zh/cli/proxy)记录了一次验证：一台 Google Cloud 服务器上的浏览器，以私有出口策略启动，没有直连回退，通过悉尼的一台笔记本电脑访问外网。\n\n```\nthe server's own address        34.21.243.229\nwhat the site saw               129.94.43.159   (the laptop's)\n```\n\n同样的请求，不用共享时显示的是服务器的地址。这是文档记录的一次检查，说明的只是网站看到哪个地址，速度没有在这里测量，某个网站会怎样对待这个地址，这次检查也没有涉及。",
    },
    {
      name: "共享期间断线会怎样",
      text: "共享期间，`co proxy share` 这条命令会一直运行；如果连接断开，它会按逐步延长的间隔重连，从 1 秒、2 秒开始，最长间隔 60 秒，并用有效期相同的授权重新接入，这期间 `co proxy status` 会显示 attached 或 reconnecting。连接方式上只接受直连，因为中继只传送控制帧，不传送网页内容，如果只能通过中继连到主机，共享会报告这个情况并继续重试。",
    },
    {
      name: "借出网络，局域网仍归你",
      text: "把家里的网络借出去，最让人担心的是远程那一方会不会顺手摸进家里的路由器、NAS 或者局域网里的其他设备。`co proxy` 在这一点上划得很清楚，会共享的是一条通往公共互联网的出口，只限策略已经允许的目的地，你的连接背后的网络则留在共享范围之外；共享使用的目的地策略和主机自己的出口网关相同，所以远程智能体访问你的路由器、NAS、笔记本电脑上的服务或局域网里的任何设备时，都会收到 `403 DESTINATION_ADDRESS_DENIED`，而且每个目的地都会先在主机上分类，再在你的电脑上分类一次。\n\n隐私方面，你的浏览器配置文件、Cookie、文件和凭据都不会被任何程序读取，隧道传送的只是远程浏览器已经决定要发送的字节；对 HTTPS 来说，TLS 会话始终是端到端的，共享程序只负责连接 socket 和复制字节，不安装证书，也看不到网页内容。DNS 的解析同样放在你这边，在 shared 模式下，远程服务器不会解析浏览器要访问的域名，而是由它的私有网关请你的电脑解析；你的电脑先对完整的解析结果进行分类，远程网关再对同一组结果独立分类并选出一个数字地址，最后你的电脑对这个数字地址再分类一次，然后才打开通往公网的 socket。Chromium 对目标域名的 DNS 查询、QUIC 和不走代理的 WebRTC UDP 都已禁用，浏览器也不会回退到直连。\n\n授权这一步也由你来签，接入时附带一份由这台电脑的身份签名的授权，写明持有者是哪台主机以及有效期；授权写的是别的主机、已经过期，或者签名者不是这个连接上的身份，主机都会拒绝，所以别人复制了授权也用不了。主机按你的地址登记接入的共享，只有用你的身份启动的会话才会使用你的共享。",
    },
    {
      name: "浏览器就在家里时，不必绕这一圈",
      text: "如果 agent 本来就跑在家里的电脑上，最省事的住宅 IP 就是这台电脑正在用的那个，因为浏览器直接从它所在的网络出去。[给 AI 智能体一个真实的已登录浏览器](https://docs.connectonion.com/zh/guides/ai-agent-browser)介绍了这种本地用法，`co browser` 在命令之间保持同一个真实浏览器打开，配置文件会保留，你可以手动登录一次，包括两步验证，之后的命令都在这个已登录的会话里运行；`co proxy` 针对的是另一种情况，浏览器在服务器上，而你希望它的流量从你的地址发出，本地浏览器的各项命令列在 [co browser 命令参考](https://docs.connectonion.com/zh/cli/browser-command)里。费用方面，[WTF Browser 价格页](https://browser.openonion.ai/pricing/)写明，自助使用时浏览器在你自己的机器上运行，用的是你自己带来的 IP，所以按小时计费之外不会再叠加按住宅流量 GB 计算的费用。",
    },
  ],
  faq: [
    ["云端浏览器可以用家里的 IP 吗？", "可以，范围是 `co proxy` 文档说明的那条出口路径。先在家里的电脑上运行 `co proxy share to 0xHOST`，再用 `co remote-browser 0xHOST start --proxy shared` 启动远程会话，服务器上浏览器访问公共互联网的请求就会经过你的电脑发出，网站那一端看到的是你这边的地址。"],
    ["AI agent 在机房 IP 上，网站看到的地址和在家里一样吗？", "服务器上的浏览器从数据中心的地址访问互联网，网站看到的就是这个地址；在家里运行时，网站看到的是家庭宽带的地址。本文没有测量网站拦截机房地址的比例，`co proxy` 改变的是出口地址本身，上面那次验证里，网站看到的是悉尼那台笔记本电脑的地址，而同一个请求在不共享时显示的是服务器的地址。"],
    ["需要在路由器上做端口映射吗？", "端口映射可以省掉，因为连接由你的电脑主动发起，主机那边接受连接，你这边不监听任何端口，所以在家用路由器或酒店 NAT 后面也能用，端口转发和隧道都用不上。"],
    ["共享网络会不会暴露家里的 NAS 或路由器？", "家里的局域网留在共享范围之外，访问路由器、NAS、笔记本电脑上的服务或局域网设备的请求都会返回 `403 DESTINATION_ADDRESS_DENIED`，而且每个目的地都会在主机和你的电脑上各分类一次，借出的只是一条通往公共互联网的出口。"],
    ["家庭带宽会被占满吗？", "文档没有给出共享对家庭带宽影响的数据，这里也不做估计。能确定的是共享有上限，每个共享的流数量和每帧的字节数都有上限，授权里的 `max_bytes` 和 `expires_at` 由主机强制执行，共享到了 `--ttl` 也会自己停止，所以一份共享在时间和用量上都有边界。"],
    ["共享不工作的时候怎么查？", "运行 `co proxy diagnose 0xHOST`，它会区分三种情况，分别是从未共享过、共享进程已经不在、进程还在但目前没有接入，每种情况都会给出一条对应的修复命令，照着那条命令处理即可。"],
  ],
  related: [
    ["co proxy 中文文档", "https://docs.connectonion.com/zh/cli/proxy"],
    ["远程浏览器专题", "https://docs.connectonion.com/zh/blog/topics/remote-browser"],
    ["ConnectOnion", "https://www.connectonion.com/"],
  ],
  keywords: ['co proxy', 'WTF Browser', "云端浏览器怎么用家里的住宅 IP"],
  updated: '2026-12-29',
}

export const homeIpJa: Guide = {
  slug: 'cloud-browser-home-ip',
  title: "クラウドブラウザを自宅回線（住宅IP）から出す",
  seoTitle: "クラウドブラウザを自宅回線（住宅IP）から出す：co proxy で AIエージェントのブラウザに自宅の接続を貸す | ConnectOnion",
  description: "サーバー上のブラウザはデータセンターのアドレスから外に出ます。co proxy で自宅のコンピュータの接続を許可したエージェントに貸すと、その通信は自宅回線の住宅IPから出ていきます。ポート開放もトンネルも不要です。",
  answer: "AIエージェント用のブラウザを手元のコンピュータからクラウドのサーバーへ移すと、ブラウザ自体は同じでも、外に出るときのアドレスが変わります。サーバーで動くブラウザは、データセンターのアドレスからインターネットに出ます。一方、自宅で使っているのは、家庭の回線に割り当てられたアドレス、いわゆる住宅IPです。\n\n住宅IPを使いたいときの一般的な答えは、住宅向けプロキシを契約するか、住宅IP付きのサーバーを借りることです。ただ、使いたいのが自分の家の回線そのものなら、ConnectOnion の `co proxy` という選択肢があります。このコンピュータのインターネット接続を、許可したエージェントに貸し、サーバー上のブラウザの通信を自分のコンピュータ経由で外に出す仕組みです。操作はすべてコマンドラインで行います。この記事では、何が共有されるのか、どう設定するのか、自宅の LAN がなぜ守られるのかを順に説明します。コマンドの詳細は [co proxy のドキュメント](https://docs.connectonion.com/ja/cli/proxy)にあります。",
  article: { faq: "よくある質問", related: "関連ページ" },
  steps: [
    {
      name: "自宅回線のアドレスとデータセンターのアドレス",
      text: "自宅のコンピュータでブラウザを直接動かす場合、サイトから見えるのはその回線のアドレスです。[WTF Browser のサイト](https://browser.openonion.ai/)の FAQ にも、家庭のブロードバンドにつながったコンピュータでブラウザを動かせば、直接接続しているときにサイトからは住宅IPが見える、と書かれています。ブラウザをサーバーに置くと、出口のアドレスもデータセンターのものに変わります。`co proxy` が扱うのは、この場合です。\n\n接続を共有すると、通信の経路は次のようになります。\n\n```\nbrowser on the host  ──▶  your computer  ──▶  the internet (your address)\n```\n\nサーバー上のブラウザの通信は、まずあなたのコンピュータに渡り、そこからインターネットへ出ていきます。そのため、サイト側からはあなたの側のアドレスが見えます。",
    },
    {
      name: "自宅のコンピュータで接続を貸す",
      text: "貸したい接続があるコンピュータ、ふだんは自宅回線につながっているコンピュータで実行します。\n\n```bash\nco proxy share to 0xHOST     # 接続を 1 つのエージェントに貸す\nco proxy status              # いま何を共有しているか\n```\n\n続けて、その共有を使うようにリモートセッションを開始します。\n\n```bash\nco remote-browser 0xHOST start --proxy shared\n```\n\n`--proxy direct` は標準の設定で、ホストは自分の接続を使い続けます。先に `co remote-browser config 0xHOST` を一度実行してアドレスを記憶させておけば、以降の `co proxy share`、`co proxy stop`、`co proxy diagnose` ではアドレスを省略できます。\n\n貸すのをやめるときは、共有を停止します。\n\n```bash\nco proxy stop 0xHOST\n```\n\n共有が終わるのは、自分で停止したとき、`--ttl` の時間（標準は 24 時間）が過ぎたとき、またはプロセスが終了したときです。共有の時間を変えたいときは `--ttl SEC` を付けます。スクリプトやエージェントが、完全で安定した形式の出力を必要とするときは `--json` を付けます。\n\n接続を始めるのは、あなたのコンピュータの側です。こちらで待ち受けるものはないので、家庭のルーターやホテルの NAT の内側からでも、ポート転送やトンネルなしで動きます。\n\n`co remote-browser` は、別のマシン上のブラウザセッションを管理するコマンドです。ブラウザの起動と停止をそのマシンで行い、自分が開始したセッションを見たり止めたりできるのは自分だけです。サブコマンドは `config`、`start`、`sessions`、`status`、`stop`、`diagnose` で、`--proxy MODE` に `direct`（ホスト自身の接続）か `shared`（自分の接続）を指定します。",
    },
    {
      name: "ドキュメントに記録された検証",
      text: "[co proxy のドキュメント](https://docs.connectonion.com/ja/cli/proxy)には、検証が 1 件記録されています。Google Cloud のサーバー上のブラウザを、プライベートの外向き通信ポリシーを適用し、直接接続への切り替えなしで起動し、シドニーにあるノートパソコンを通して外に出した、というものです。\n\n```\nthe server's own address        34.21.243.229\nwhat the site saw               129.94.43.159   (the laptop's)\n```\n\n共有なしで同じリクエストを送ると、サーバーのアドレスが返ります。これは、サイトからどのアドレスが見えるかを確かめた 1 件の記録です。速度や、特定のサイトがそのアドレスをどう扱うかについては、何も示していません。",
    },
    {
      name: "共有中に接続が切れたとき",
      text: "共有が接続されている間、`co proxy share` は動き続けます。ソケットが切れると、間隔を延ばしながら再接続します。1 秒、2 秒と延びていき、最大は 60 秒です。再接続のときは、同じ有効期限の許可証でつなぎ直します。その間、`co proxy status` には attached または reconnecting と表示されます。\n\n受け付けるのは直接接続だけです。リレーが運ぶのは制御用のフレームで、ページのデータは運びません。リレー経由でしかホストに届かない場合、共有はそのことを報告し、再試行を続けます。",
    },
    {
      name: "接続を貸しても、自宅の LAN は貸さない",
      text: "自宅の接続を貸すと聞くと、リモート側から自宅のルーターや NAS、LAN 上の機器に入れるのではないかと心配になるかもしれません。`co proxy` はここをはっきり分けています。共有されるのは、公開 Web への外向きの経路で、ポリシーがすでに許可している接続先に限られます。共有されないのは、接続の内側にあるネットワークです。共有には、ホスト自身の外向きゲートウェイと同じ接続先ポリシーが適用されます。そのため、リモートのエージェントがルーター、NAS、ノートパソコン上のサービス、LAN 上の機器にアクセスしようとすると、`403 DESTINATION_ADDRESS_DENIED` が返ります。接続先はすべて、ホストで分類され、あなたのコンピュータでもう一度分類されます。\n\nプライバシーについても、ブラウザのプロファイル、Cookie、ファイル、認証情報を読むものはありません。トンネルが運ぶのは、リモートのブラウザがすでに送ると決めたデータだけです。HTTPS では TLS セッションが端から端まで保たれ、共有はソケットをつないでバイト列をコピーするだけで、証明書を入れることも、ページの内容を見ることもありません。\n\nDNS の解決も、あなたの側で行われます。shared モードでは、リモートのサーバーはブラウザの接続先の名前を解決せず、サーバーのプライベートゲートウェイがあなたのコンピュータに解決を頼みます。まず、あなたのコンピュータが応答のアドレスをすべて分類します。次に、リモートのゲートウェイが同じ一式を独自に分類し、数値アドレスを 1 つ選びます。最後に、あなたのコンピュータがその数値アドレスをもう一度分類してから、公開ソケットを開きます。Chromium による接続先の DNS 解決、QUIC、プロキシを通らない WebRTC の UDP は無効で、ブラウザがプロキシなしの直接接続に切り替わることもありません。\n\n許可証に署名するのはあなたです。接続には、このコンピュータの ID で署名し、保持者としてホストを指定し、有効期限を付けた許可証を使います。ホストは、別のホスト宛ての許可証、期限切れの許可証、ソケット上の ID 以外が署名した許可証を拒否するので、許可証をコピーしても使えません。ホストは接続中の共有をあなたのアドレスで管理するため、あなたの ID から開始したセッションだけが、あなたの共有を使えます。",
    },
    {
      name: "ブラウザが自宅にあるなら、共有は要らない",
      text: "エージェントがもともと自宅のコンピュータで動いているなら、いちばん簡単な住宅IPは、そのコンピュータがすでに使っているアドレスです。ブラウザは、自分が置かれている回線からそのまま外に出るからです。この手元での使い方は、[AIエージェントにログイン済みの本物のブラウザを渡す](https://docs.connectonion.com/ja/guides/ai-agent-browser)で説明しています。`co browser` はコマンドとコマンドの間も同じ本物のブラウザを開いたままにし、プロファイルを保持するので、2 段階認証を含めて一度手動でログインしておけば、以降のコマンドはそのログイン済みのセッションで動きます。`co proxy` は、ブラウザがサーバー上にあり、その通信を自分のアドレスから出したい場合のためのものです。\n\n料金について、[WTF Browser の料金ページ](https://browser.openonion.ai/pricing/)には、セルフサーブでは自分のマシン上で、自分で用意した IP を使って動くため、時間あたりの料金に加えて住宅トラフィックの GB 単位の課金が上乗せされることはない、と書かれています。",
    },
  ],
  faq: [
    ["クラウドブラウザは自宅のIPを使えますか？", "使えます。範囲は、`co proxy` のドキュメントが説明している外向きの経路です。自宅のコンピュータで `co proxy share to 0xHOST` を実行し、`co remote-browser 0xHOST start --proxy shared` でリモートセッションを開始すると、サーバー上のブラウザから公開 Web へのリクエストは、あなたのコンピュータを通って出ていきます。"],
    ["自宅ルーターのポート開放は必要ですか？", "必要ありません。接続を始めるのはあなたのコンピュータの側で、こちらで待ち受けるものはないため、家庭のルーターやホテルの NAT の内側からでも、ポート転送やトンネルなしで動きます。"],
    ["自宅LANにはアクセスされますか？", "されません。ルーター、NAS、ノートパソコン上のサービス、LAN 上の機器へのリクエストには `403 DESTINATION_ADDRESS_DENIED` が返り、接続先はホストとあなたのコンピュータの両方で分類されます。"],
    ["共有すると、Cookie やパスワードは見られますか？", "見られません。ブラウザのプロファイル、Cookie、ファイル、認証情報を読むものはなく、HTTPS は端から端まで保たれ、証明書もインストールされません。"],
    ["共有がうまく動かないときは？", "`co proxy diagnose 0xHOST` を実行してください。「一度も共有していない」「共有のプロセスがなくなっている」「プロセスは動いているが、今は接続されていない」を区別し、それぞれを直すコマンドを 1 つずつ示します。"],
  ],
  related: [
    ["co proxy のドキュメント", "https://docs.connectonion.com/ja/cli/proxy"],
    ["リモートブラウザの記事一覧", "https://docs.connectonion.com/ja/blog/topics/remote-browser"],
    ["co browser コマンドリファレンス", "https://docs.connectonion.com/ja/cli/browser-command"],
    ["ConnectOnion", "https://www.connectonion.com/"],
  ],
  keywords: ['co proxy', 'WTF Browser', "クラウドブラウザを自宅回線（住宅IP）から出す"],
  updated: '2026-12-29',
}
