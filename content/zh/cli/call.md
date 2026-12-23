---
title: "在远程 AI 智能体上运行命令（co call） | ConnectOnion"
description: "在 shell 里让远程智能体运行一条命令，并打印结果。不经过 LLM，没有会话，就像一个远程命令行。"
heading: "co call"
lead: "在 shell 里让远程智能体运行一条命令，并打印结果。不经过 LLM，没有会话，就像一个远程命令行。"
source: "ef21f3611bd6"
anchors: ["quick-start","how-it-works","gated-by-the-remotes-whitelist","driving-a-remote-browser","options","scripting","identity","when-to-use","see-also"]
---

## 快速开始

```bash
co call 0x3d40... co status
co call 0x3d40... co browser go_to https://example.com
co call --out shot.png 0x3d40... co browser take_screenshot
co call 0x3d40... uptime
```

`co call` 是 **`co browser` 的远程版**：`co browser take_screenshot` 在这台电脑上做的事，`co call <address> co browser take_screenshot` 在远程智能体上做。子命令相同，只是前面多一个地址。

## 工作原理

```text
co call <address> <command...>
        │           │
        │           └── runs on the REMOTE agent, verbatim
        └────────────── the agent's 0x address (or an announced alias)
```

命令通过经过身份验证的 WebSocket 发送（直连或经由中继），和 Python 的 `connect()` 客户端用的是同一个；远程一侧走直接执行的路径，原始输出直接传回。底层相当于：

```python
connect(address).call("bash", command="<command...>")
```

## 受远程白名单限制

能运行什么由远程一侧决定：每次 `co call` 都会对照**那个智能体的 `.co/host.yaml` 里的 `permissions`** 白名单检查。它自己的 LLM 不经询问就自动运行命令时，用的也是这份名单。`co ...` 命令（包括 `co browser <verb>`）默认在白名单里，只读的 shell 命令也在。不在名单上的命令会返回错误：

```bash
$ co call 0x3d40... rm -rf /
blocked: command not in the permission whitelist. Allow it by adding a rule to .co/host.yaml permissions.
$ echo $?
1
```

想开放更多命令，请**在远程一侧**编辑白名单（`.co/host.yaml`），例如加上 `"Bash(git status)"`。

## 操作远程浏览器

控制浏览器要通过 `co browser`，它在远程一侧与持续运行的浏览器**守护进程**通信（一个独立进程，自己管理标签页和生命周期）：

```bash
co call 0x3d40... co browser go_to https://news.ycombinator.com
co call 0x3d40... co browser click "text=login"
co call --out home.png 0x3d40... co browser take_screenshot
```

截图以 base64 返回；`co call` 发现结果是图片时会把它保存下来（给了 `--out PATH` 就存到那里，否则存为 `./screenshot.png`），然后打印路径。

## 选项

选项写在地址**之前**；地址之后的内容全部是远程命令，原样传过去（所以它保留自己的参数，`co call 0x.. ls -la` 可以正常运行）。

| 选项 | 默认值 | 说明 |
| --- | --- | --- |
| --out PATH | ./screenshot.png | 把图片结果（截图）保存到 PATH |
| --timeout SEC | 60 | 等待结果的秒数 |
| --relay URL | wss://oo.openonion.ai | 中继服务器 |

## 用在脚本里

stdout 干净，退出码符合惯例，可以放心接管道和做条件判断：

```bash
status=$(co call 0x3d40... co status)
co call 0x3d40... co browser get_links_from_page | grep github
co call --out /tmp/s.png 0x3d40... co browser take_screenshot && open /tmp/s.png
```

退出码：`0` 成功 · `1` 失败（工具出错、不在白名单或连接失败）· `2` 用法错误。

## 身份

`co call` 用你的本地身份给请求签名（项目里的 `.co`，没有则用 `~/.co`）；远程一侧如果采用严格的信任级别，就需要这个签名。对于 open 或 careful 级别的智能体，不需要密钥，装好就能用。

## 什么时候用

- **co call**：你清楚要运行哪条命令，并且现在就要结果（写脚本、一个智能体操作另一个智能体、远程控制的步骤）。
- **Python `connect().input(prompt)`**：把一个开放式任务交给远程智能体，由它的 LLM 决定步骤。见[多智能体联网](/connect)。

### 另请参阅

- [connect() 和 remote.call()](/connect)：这个 CLI 封装的 Python API
- [co browser](/tools/browser)：这条命令对应的本地浏览器 CLI
- [host()](/host)：配置每次调用都要对照的白名单
