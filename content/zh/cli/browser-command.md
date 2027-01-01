---
title: "给 AI 智能体用的浏览器自动化 CLI（co browser） | ConnectOnion"
description: "给 AI 智能体一个真实、已登录的浏览器：手动登录一次（包括 2FA），之后直接调用函数，或用引号交代一个浏览器任务。默认免费使用系统 Chrome。"
heading: "浏览器自动化 CLI（`co browser`）"
source: "0a07c91d0005"
anchors: ["quick-start-60-seconds","choosing-the-browser-engine","the-wtf-browser-in-applications-macos","why-use-this","how-it-works","how-a-command-is-dispatched","discovering-functions","common-functions","screenshots","scripting","sharing-the-browser-with-other-agents","headless-vs-gui","natural-language-agent","installation","sessions-amp-profile","importing-logins-from-chrome","error-messages","troubleshooting","see-also"]
---

在 shell 里操作一个真实的浏览器：可以直接调用浏览器函数，也可以把任务交给 AI 智能体。

如果只需要搜索结果或把页面读成 Markdown，请用[面向 AI 智能体的网页搜索 CLI](/cli/search)，不必打开浏览器。

## 快速开始（60 秒）

```bash
co browser go_to news.ycombinator.com    # opens a browser, navigates
co browser get_current_url               # → https://news.ycombinator.com/
co browser take_screenshot /tmp/shot.png # saves a PNG, prints the path
co browser close                         # done
```

浏览器在**命令之间**一直开着。每次 `co browser ...` 操作的都是*同一个*窗口，你的浏览位置、Cookie 和登录状态都会保留，直到你运行 `close`。

## 选择浏览器引擎

ConnectOnion 1.8 会在浏览器守护进程启动时，一次性确定使用哪个引擎：

```bash
co browser go_to example.com                  # default: Patchright + system Chrome, $0
co browser --engine system go_to example.com  # the same thing, said explicitly
co browser --engine wtf go_to example.com     # paid WTF Browser, and only when asked
```

付费要由你主动选择。普通命令绝不会启动收费会话，即使这台机器装了 Onionwright 并且还有额度，也不会。

付费方式需要 Onionwright 0.0.16 或更新版本（这是第一个支持 Windows 的版本）。请明确安装或升级真正的私有 wheel：

```bash
co browser install-onion
```

这条命令使用当前的 ConnectOnion 登录，用 ConnectOnion 固定的 Ed25519 公钥验证发布源，再根据那份签名清单核对 wheel 的校验和，全部通过后才调用当前 Python 解释器的 pip。它不会启动浏览器守护进程或付费会话，下载和安装客户端的费用是 $0。真正的 wheel 来自 OpenOnion 需要身份验证的下载端点，而不是 PyPI 上公开的占位包。

| 模式 | 行为 |
| --- | --- |
| `auto` | 默认值，没有指定引擎的命令用的都是它。会选用系统 Chrome，不导入 Onionwright，不读取付费凭据，不调用 oo-api，也不下载任何构建产物。费用：$0。 |
| `system` | 结果相同，只是明确写出来。 |
| `wtf` | 必须有兼容的 Onion 构建产物和足够的余额。事前检查只要失败，就返回带类型的错误，不会悄悄退回系统 Chrome。旧写法 `onion` 仍然可以用，含义相同。 |

守护进程启动时用哪个引擎，就一直固定在那个引擎上。如果你明确选择了引擎，后续命令都要保留这个参数，包括 `close`。不指定引擎重新启动时，又会使用系统 Chrome。这是在选择会话，不是在自动切换读写；也没有单独的付费界面面板。

检查和下载构建产物不收费。只有完整的构建产物已在本地就绪，付费会话才会开始，然后为一个 15 分钟时段预付 $0.025。续费会在签名的截止时间之前进行。如果续费失败，那个 Onion 进程会在 `paid_until` 停止，绝不会在会话中途变成系统 Chrome。

守护进程固定在选定的引擎上。切换模式之前请先关闭它：

```bash
co browser close
co browser --engine wtf go_to example.com
co browser --engine wtf get_text
co browser --engine wtf close
co browser go_to example.com  # a fresh default session is free again
```

`co browser close` 会关掉所有会话的标签页。如果付费浏览器没有在运行（会话已经结束，或没能启动），一条要求使用系统 Chrome 的命令会让守护进程切换过去，不会关闭任何东西：

```bash
co browser --engine system -t mytab go_to example.com
```

其他会话的标签页都会保留，它们运行下一条命令时，标签页会在系统 Chrome 上恢复。付费浏览器还在运行时，仍然固定在原来的引擎上。

系统 Chrome 和 Onion Browser 使用各自独立的持久配置文件（profile）。Cookie 和指纹状态不会悄悄在两者之间复制。`co browser status` 会显示请求的引擎和实际使用的引擎、带类型的原因，付费时还会显示确切的构建产物；本地状态还会显示 Chromium 的用户数据目录、磁盘上的配置文件夹，以及能取到时的浏览器 PID。想查看那个目录里用的具体是哪个配置文件（例如 `Default`），请在那个浏览器里打开 `chrome://version`，查看 **Profile Path**。

### /Applications 里的 WTF Browser（macOS）

`co` 会下载并运行它自己的一份 WTF Browser。你双击打开的 `/Applications/WTF Browser.app` 是另外一份，`co` 会让它跟上自己运行的版本：每次用 `--engine wtf` 启动之后，它会比较两者（版本和发布渠道，两个小文件），一致就什么都不做。

| /Applications 里有什么 | `co` 会做什么 |
| --- | --- |
| 什么都没有 | 安装刚刚启动的那个版本 |
| OpenOnion 的浏览器，版本较旧或渠道不同 | 把它移到废纸篓，命名为 `WTF Browser <version> <date time>.app`，再安装刚刚启动的版本 |
| 同一个版本 | 什么都不做 |
| OpenOnion 的浏览器，渠道相同，但版本比 `co` 运行的新 | 保留不动：它是这台 Mac 上另一个固定了更新版本的 `co` 放进去的，换成旧版本会被拒绝 |
| 应用正开着 | 保留不动，等它关闭后，在以后的某次启动时再替换 |
| 同名但不是 OpenOnion 的应用 | 保留不动 |
| 你对 `/Applications` 没有写权限 | 保留不动 |

这份副本约 350 MB，在浏览器启动之后才在旁边复制：不会拖慢启动，复制失败也不会导致启动失败。如果脚本启动 WTF 浏览器后马上结束，会等复制完成。做了什么会打印到启动进程的 stderr，`co browser status` 则会说明当前情况：

```text
WTF Browser app: /Applications has 154.0.8037.100, the build co runs
WTF Browser app: /Applications has 151.0.7922.222, co runs 154.0.8037.100 — it is open, so co leaves it
WTF Browser app: /Applications has 155.0.8100.12, newer than the 154.0.8037.100 co runs, so co leaves it
WTF Browser app: none in /Applications — co installs the build it runs the next time it starts the WTF browser
```

这里没有任何可以配置的选项；免费的系统 Chrome 方式绝不会动 `/Applications`。

## 为什么用它

在 CLI 里使用浏览器有两种方式，每条命令都可以自己选：

- **直接调用函数**：`co browser go_to x.com`。结果确定、立即执行，没有 LLM 费用；浏览器运行的费用取决于所选的引擎。适合写脚本，以及你已经清楚的具体步骤。
- **自然语言**：`co browser "find the cheapest flight"`。由 AI 智能体想出步骤。适合不想一步步写清楚的时候。

两种方式操作的是**同一个正在运行的浏览器**，所以可以混着用：枯燥的部分写成脚本，难的部分交给智能体。

```bash
co browser go_to myapp.com/login
co browser "log me in and open the billing page"   # agent takes over the same window
co browser take_screenshot /tmp/billing.png           # back to a direct call
```

## 工作原理

第一条 `co browser` 命令会启动一个小型的后台**守护进程**，由它管理一个浏览器。之后的每条命令都通过本地 socket 连接它，操作同一个浏览器。守护进程和浏览器同生共死：

```
co browser go_to x.com   ──► starts daemon ──► opens browser ─┐
co browser click "Login" ──────────────────► same browser    │  state persists
co browser screenshot    ──────────────────► same browser    │
co browser close         ──► browser closes ──► daemon exits ─┘
```

你不需要直接管理守护进程：**第一条命令会启动它**，`close`（或关闭窗口）会停止它。没有单独的“启动”步骤。

### 命令是怎么分派的

第一个词会和浏览器的函数名比对：

| 你输入 | 会发生什么 |
| --- | --- |
| `co browser go_to x.com` | `go_to` **是**函数 → 直接运行 |
| `co browser "..."` | 把引号里的整个任务交给 AI 智能体 |
| `co browser frobnicate` | 没有匹配 → `unknown command: frobnicate`（退出码 1） |

> 自然语言指令请加引号：`co browser "click the blue button"`。如果一个单独的词恰好是函数名（例如 `click`），会被当作直接调用，而不是自然语言。

## 查找可用的函数

CLI 会介绍自己：运行 `help` 会列出每个可以调用的函数，以及它的参数和一行说明（不会启动浏览器）：

```bash
co browser help
```

```
Functions:
  go_to(url) — Navigate to a URL.
  take_screenshot(path=None, full_page=False) — Take a screenshot of the current page...
  click(description) — Click on an element using natural language description.
  get_links_from_page(domain_filter='') — Extract all unique links from the current page...
  ...
```

不管是人还是 AI 智能体，想在调用之前找到准确的函数名和参数，这都是最快的办法。

## 常用函数

`co browser help` 列出的函数都可以调用。最常用的有这些：

```bash
co browser go_to <url>                     # navigate
co browser get_current_url                 # print the current URL
co browser get_text                        # print visible page text
co browser take_screenshot /tmp/shot.png [--full-page]
co browser click "<description or selector>"
co browser type_text_by_selector <css> "<text>"
co browser fill_text_by_selector <css> --stdin < secret.txt  # replace controlled input; secret stays out of argv
co browser get_focused_element             # bounded JSON; password values are redacted
co browser keyboard_press Meta+a           # refused unless focus is editable
co browser get_links_from_page             # one link per line
co browser scroll                          # scroll the main content
co browser close                           # close browser, stop daemon
```

参数都是普通字符串；`--full-page` 和 `--index=2` 这样的标志对应函数的参数，`--index 2` 或 `--full-page true` 和用 `=` 的写法含义相同。对 `fill_text_by_selector`、`type_text_by_selector` 和 `keyboard_type`，在末尾加上 `--stdin`，就会从重定向的标准输入读取文字，这样密码和一次性验证码就不会出现在进程参数里。要替换由框架控制的输入框内容，建议用 `fill_text_by_selector`；要在某个选择器指向的位置追加文字，请用 `type_text_by_selector`。

`keyboard_type` 和 `type_text_by_selector` 会把文字作为一次粘贴输入，所以 1,400 个字符的帖子会一次性进去，而不是每个字符花大约 0.1 秒（#2901）。如果输入框在意输入节奏，例如登录表单，可以加上 `--human`，改为按真人的节奏逐键输入。如果粘贴没有成功，例如通过 SSH 在 Windows 上使用无头 Chrome，就会通过 CDP `Input.insertText` 一次插入全部文字，这不需要操作系统的剪贴板。结果会说明用的是哪种方式：`Entered by paste.`、`Entered by CDP insertText…` 或 `Entered key by key.` 如果输入框两种都不接受，就逐键输入：拉丁字母逐键输入，中文、日文和韩文整段粘贴，只有在输入框的文字完全没变时，才退而使用输入法合成。空的富文本编辑器（飞书、Lark、Slate）会在第一次粘贴时替换掉一个零宽占位符，所以“长度是否正好增加了全文的字数”不是正确的判断方法；从 1.8.9b19 起，文字只会输入一次，不会输入两次（#1877）。只粘进去一部分的内容不会重新输入，所以按回车之前仍然请先截图确认。

用键盘快捷键替换当前焦点处的文字之前，请先检查目标：

```bash
co browser get_focused_element
co browser keyboard_press Meta+a       # macOS
co browser keyboard_press Control+a    # Windows/Linux
co browser keyboard_press Backspace
```

`get_focused_element` 会跟随焦点进入开放的 shadow root，并报告目标能不能编辑。它显示的内容预览有长度限制，密码的值始终会被遮盖。如果焦点不在可编辑的 input、textarea 或 contenteditable 元素里，`keyboard_press` 会拒绝全选、Backspace 和 Delete。如果确实要对整个页面使用快捷键，请用 `--allow-non-editable` 明确表示你了解风险。

焦点检查的范围是顶层文档和开放的 shadow root。如果焦点在 iframe 里，结果描述的是 iframe 本身，并把它当作不可编辑；封闭的 shadow root 无法检查。遇到这些情况会选择更安全的做法：请用选择器指定输入框，或者只有在确认了所在框架和想做的页面级操作之后，才使用那个明确的放行参数。

> **浏览器要读取的文件，请使用绝对路径。** `upload_file_by_selector` 和 `run_page_script` 会以*守护进程*的工作目录（它第一次启动时所在的目录）来解析相对路径，而不是你运行每条命令时所在的目录。截图是例外：图片会传回来，由你自己的命令保存，所以它的路径以你运行命令的位置为准。

## 截图

`take_screenshot` 会写入一个 PNG，并打印**保存位置**，而不是图片数据：

```bash
$ co browser take_screenshot /tmp/shot.png
Screenshot saved to: /tmp/shot.png
```

相对路径以你运行命令时所在的目录为准。不写路径时，会自动命名，保存在那个目录的 `.tmp/screenshots/` 下：

```bash
$ co browser take_screenshot
Screenshot saved to: /Users/you/project/.tmp/screenshots/screenshot-3f9a1c2b7d4e.png
```

加上 `--full-page` 可以截取整个可滚动的高度，而不只是可见区域。

> **为什么给路径，而不是图片？** 底层的 `take_screenshot()` 函数返回的是 base64 data URL，这就是 AI 智能体在执行引号里的任务时“看到”的内容。直接用 CLI 调用时，则特意改为打印**文件路径**，这样 `co browser take_screenshot` 绝不会让满屏的 base64 淹没你的终端。需要图片本身时，请打开保存的文件，或用管道传走。

## 写脚本

输出在 stdout 上，干净整洁；错误输出到 stderr。退出码：成功是 `0`；`1` 表示操作失败（选择器没有匹配到任何东西、缺少脚本、页面索引不存在，或命令超过了 120 秒的时限）；`2` 表示用法错误（函数参数不对，或 `go_to` 的地址不是网页地址）；`3` 表示没有可操作的对象（还没有打开浏览器，或 `-t` 指定的标签页不存在）；`4` 表示标签页正被另一个智能体占用；`5` 表示引号里的任务没有可以用来运行模型的账号或凭据（`co auth`）；`6` 表示正在运行的守护进程固定在另一个引擎上。所以这些命令可以像任何 Unix 工具一样组合使用：

```bash
# Capture a value
url=$(co browser get_current_url)

# Pipe list output (one item per line)
co browser get_links_from_page | grep github | wc -l

# Fail-fast in a script
co browser go_to "$DEPLOY_URL" && co browser take_screenshot /tmp/deployed.png
```

## 和其他智能体共用浏览器

一台机器，一个浏览器，往往有好几个智能体。它们靠命名标签页互不干扰，并且会说明自己预计要用多久。

```bash
co browser tab open scrape --who alice --for "scrape pricing" --needs 10m
co browser -t scrape go_to example.com/pricing    # -t on EVERY command
co browser -t scrape get_text
co browser tab close scrape                        # release when done
```

`--needs` 接受 `30s`、`10m` 或 `2h`。它不是锁，而是一个预估时间，其他智能体在动你的标签页之前会先看它：

```bash
co browser tab ls
```

```
Tabs (2):
   [scrape] https://example.com/pricing  who=alice  purpose='scrape pricing'  open 3m
      last: get_text · 12s ago
      owner expects to finish by 14:20 (7m left) — leave it alone until then
   [stale] https://...  who=bob  purpose='check stock'  open 2h
      owner expected to finish by 12:30 (1h ago) — free for another agent to close
```

**在这段时间内，请不要动它**，自己另开一个标签页。**时间过了，标签页就可以随便用**，顺手关掉也是一种礼貌：预估时间已过而标签页还开着，说明那个智能体崩溃了，而不是还在工作。

没有写 `--needs` 的标签页，安静大约 2 分钟后就算空闲；如果你在等一个很慢的页面或等人操作，这个时间就不对了。请写明时间。

命名标签页也是并发的边界。守护进程管理着一个 asyncio 浏览器运行时：两个都针对 `scrape` 的操作会先后排队，而 `scrape` 和 `inbox` 可以同时运行。在任何操作碰到页面之前，会先由登记锁决定谁抢到标签页，所以并发绝不会导致两个智能体在不知情的情况下共用一个标签页。

设置 `CO_WHO`，让你的命令带上你的身份：

```bash
export CO_WHO=alice
```

## 无头模式与图形界面

默认情况下浏览器是**可见的**（一个你能看着它操作的真实 Chrome 窗口）。在脚本或 CI 里请加上 `--headless`：

```bash
co browser --headless go_to example.com    # no window
co browser go_to example.com               # visible window (default)
```

模式在守护进程启动时就固定下来（由第一条需要它的命令启动；如果什么都没在运行，像 `get_current_url` 这样的读取命令会以退出码 3 退出，不会启动它）。如果守护进程已经在显示窗口，这时传来的 `--headless` 会在 stderr 打印一条说明，而不是被忽略。要切换模式，请先运行 `co browser close`，再用想要的模式重新启动。

## 自然语言智能体

引号里的任务会在正在运行的浏览器上启动完整的 AI 浏览器智能体，并打印最终的回答：

```bash
co browser "search for wireless headphones and list the top 3 prices"
```

这种方式使用托管 key，如果看到需要身份验证的提示，请运行一次 `co auth`。

## 安装

**不需要额外安装（1.2.1+）。** Patchright 库随 connectonion 一起提供；第一条需要操作页面的命令，如果发现没有浏览器，会自动安装一个。这是一次性下载，会在终端里提示，装在你的用户目录里（不需要管理员权限）。如果标准位置已经装有桌面版 Google Chrome，就会检测到并直接使用，不用下载任何东西。

手动安装的备用方法（旧版本、不联网的机器，或自动安装失败时）：

```bash
python -m patchright install chromium   # per-user, never needs admin
python -m patchright install chrome     # branded Chrome: best stealth, system installer
```

## 会话与配置文件

- 每台机器一个异步浏览器运行时，背后是 `~/.co/browser_profile/` 里的持久配置文件，所以重启后登录状态仍然保留。
- 守护进程的端点：Linux 上是 Unix socket `/tmp/co-<user>/browser.sock`，macOS 上是 `<per-user temp dir>/co-<user>/browser.sock`；不管你怎么登录，位置都一样，因为没有会话变量会改变它。Windows 上是每个用户各自的命名管道（1.2.1+ 原生支持，不需要 WSL）。可以用 `$CO_BROWSER_SOCK` 覆盖。旧版本在 `$XDG_RUNTIME_DIR/co/`、`/run/user/<uid>/co/` 或 `$TMPDIR/co-<user>/` 启动的守护进程，在关闭之前仍然能找到。
- 客户端的工作有上限：请求最大 1 MiB，读取和回复时限 120 秒，命令本身时限 120 秒（超时会取消，并释放它的标签页），最多接纳 32 个连接（再多的命令会被告知守护进程的连接已满；`status`、`close`、`tab ls` 和 `tab close` 除外，它们另有八个专用连接），Windows 上有八个阻塞传输工作线程。客户端断开时，它的命令也随之取消。回复之后的存活检查会在连接关闭后进行，给 Chrome 3 秒时间；没有响应绝不会被当作浏览器已经死掉。
- 客户端对 `status`/`tab ls` 等待 30 秒；对其他命令，等待守护进程自己的时限，即 120 秒，或更长的 `--timeout` 再加 15 秒，然后再多等 10 秒让结果传到。读取命令（`get_current_url`、`list_pages`、`cookies`、`save_state` 等）在等待期间每 10 秒询问一次 `status`，所以遇到卡死的守护进程，它会和 `status` 一样早地放弃；而如果守护进程正常，只是排在一条慢命令后面，它会继续等。如果守护进程毫无回应（已暂停或卡死），会报告为没有响应；`co browser close` 会强制停止它，并删除它留下的 socket、`.pid` 和 `.lock`。
- 没有守护进程在运行时，读取命令（`get_current_url`、`list_pages`、`cookies`、`save_state`、`tab ls`、`tab close`、`status`）会回答没有打开的浏览器，不会启动任何东西，所以之后的 `--headless` 命令仍然能决定窗口模式。
- 在 Windows 上，`co browser close` 会等到守护进程退出后才返回，所以紧接着的下一条命令可以放心启动新的守护进程。
- 要做隔离的自动化运行，请把 `$CO_BROWSER_PROFILE_DIR` 设为专用的绝对目录，把 `$CO_BROWSER_SOCK` 设为专用的 socket。请保留真实的 `$HOME`；替换它可能会破坏依赖操作系统的浏览器行为和凭据。付费的 Onion 引擎也遵循这个设置：它的配置文件放在 `$CO_BROWSER_PROFILE_DIR/onion`，而不是应用自己的配置文件，后者在 macOS 上是 `~/Library/Application Support/WTF Browser/profile`（单独放一个文件夹，是因为它的 Chromium 构建和系统 Chrome 不同，而免费引擎会用系统 Chrome 直接打开那个目录本身）。
- 管理程序可以把 `$CO_BROWSER_DAEMON_PID` 设为它已经在运行的本地守护进程的 PID（正整数）。之后，如果登记的所有者缺失、被替换或不可用，命令就会失败；它们绝不会启动守护进程或安装浏览器。引擎探测、重连和读取保活都沿用同样的固定关系。关闭操作绝不会为了强制清理而去追踪替换后的所有者。请把这个环境变量限定在受管理的任务内部，并使用私有的端点和配置文件；这个 PID 是对生命周期的约束，不是身份验证，也不是付费会话 ID。明确指定的 Host 私有目标会忽略这个本地固定。没有设置它时，第一条命令照常启动守护进程。固定之后，普通命令也会跳过付费客户端的自动安装；明确运行的 `install-onion` 命令仍然是安装请求。

## 从 Chrome 导入登录状态

新的浏览器配置文件一开始没有登录任何网站，而从新浏览器重新登录，恰恰是有些网站会标记为异常的行为。`co browser import` 会把你在 Google Chrome 里已有的会话带进 co browser 的配置文件：

```bash
co browser import --profile "Profile 1" --domain linkedin.com --dry-run   # sites and counts, nothing written
co browser import --profile "Profile 1" --domain linkedin.com             # asks once, then imports
co browser --engine wtf go_to https://www.linkedin.com/feed/              # check it landed signed in
```

- `--profile` 接受 Chrome 的文件夹名称（`Default`、`Profile 1`），或 Chrome 显示的个人资料名称（`openonion`）。默认是 `Default`。
- `--domain` 只保留一个网站和它的子域名；要多个就重复写。不写时，会导入配置文件里的所有网站。
- `--engine` 选择导入目标。不写时，会导入到 `co browser config` 指定的引擎；没有指定则导入付费的 WTF Browser，因为一开始为空的正是那份配置文件。真正导入时会启动浏览器会话，而 WTF Browser 会话是收费的。
- `--dry-run` 只列出网站和 Cookie 数量：不使用钥匙串，也不启动浏览器。
- `--yes` 跳过唯一的一次确认；没有终端时必须加上。
- 如果目标浏览器已经登录了某个网站，就不会动它，并报告为“already signed in in the target”，写明找到的登录 Cookie，所以导入绝不会切换目标正在使用的账号。算作已登录，看的是登录 Cookie，不是随便哪个 Cookie：github.com 是 `user_session`，linkedin.com 是 `li_at`，google.com 是 `SID`/`__Secure-1PSID`，x.com 是 `auth_token`，facebook.com 是 `c_user`，airbnb.com 是 `_aat`；其他网站则看带 Secure 和 HttpOnly、名称像会话（session/auth/token/sid），并且 Chrome 的配置文件里也有的 Cookie。以前访问留下的匿名 Cookie 不算：导入会照常进行，并报告替换了多少个。`--replace` 会覆盖真正的登录；名称、域名和路径都相同的 Cookie 会被覆盖，其他的保留。

工作方式：命令会读取 Chrome Cookie 数据库的一份私有副本（Chrome 运行时会锁住这个文件，而源配置文件绝不会被修改），用 macOS 钥匙串里的“Chrome Safe Storage”密钥，以和 Chrome 相同的方式解密，再通过目标浏览器自己的 Cookie API（Playwright `add_cookies`）逐个网站写入。这样，不管目标浏览器怎么保存 Cookie，包括使用模拟钥匙串，都由它自己来加密。Cookie 的值绝不会打印出来。报告会写明每个跳过的 Cookie 和原因：已过期、已分区（属于某一个嵌入它的网站）、无法解密，或被目标浏览器拒绝。

第一版的限制：

- **只支持 macOS 和 Google Chrome。** 目前还不能读取其他浏览器和平台。
- **只导入 Cookie。** 不导入本地存储、保存的密码、历史记录和扩展程序；绝不会读取保存的密码。
- **钥匙串对话框。** macOS 可能会询问是否允许 `security` 读取“Chrome Safe Storage”。这是 Chrome 用来加密 Cookie 的密钥，请选择“允许”。如果选择拒绝，就什么都不会导入。
- **绑定设备的会话。** 如果网站把会话和设备绑定（Google、部分银行），可能仍然会要求你登录。请用 `co browser --engine wtf go_to https://<site>` 核实。
- Playwright 无法创建仅限单个主机的 Cookie，所以 Chrome 里只属于某个确切主机的 Cookie，会设为该主机的域名 Cookie；`__Host-` Cookie 可能因为同样的原因被拒绝，并会如实报告。

## 错误信息

如果代理拒绝了身份验证，或 Chromium 返回的是网络错误而不是目标页面，`go_to` 会以退出码 `1` 退出，并显示 `BrowserNavigationError`。观察到 407 或明确的身份验证错误时，代码是 `NAVIGATION_PROXY_AUTH_FAILED`；其他 Chromium 网络故障（包括驱动以这种形式报告的、被拒绝的验证请求）则是 `NAVIGATION_NETWORK_ERROR`。这些信息会省略可能含有凭据的网址和驱动日志。普通的空页面或 HTTP 404 页面仍然可以读取，不会当作传输故障。

根本无法加载的地址，会在启动任何东西之前就被拒绝，退出码为 `2`：例如协议不是 `http`、`https`、`file`、`data`、`about` 或 `chrome`，或者文字不是主机名。

```bash
$ co browser go_to htp://example.com
go_to 'htp://example.com': htp: is not a web address this browser opens
Next: co browser go_to https://example.com   (http, https, file, data, about and chrome addresses)
```

错误打印到 **stderr**，并以非零状态退出（操作失败是 `1`，其他的见“写脚本”）。每条错误都会告诉你下一步怎么做，AI 智能体操作 CLI、需要自己纠正时尤其有用。

**未知的函数**

```bash
$ co browser frobnicate
unknown command: frobnicate
Run 'co browser help' to list functions, or 'co browser "<instruction>"' for natural language.
```

第一个词没有匹配到任何浏览器函数。用 `co browser help` 列出全部函数，或把完整的任务放进引号：`co browser "<instruction>"`。

**参数错误**

```bash
$ co browser go_to
go_to: missing a required argument: 'url'
usage: co browser go_to(url, purpose='', who='', hours=0.0)
```

函数存在，但参数不对，所以不会运行，以 `2`（用法错误）退出。`usage:` 那一行会显示准确的写法，请补上缺少的参数：`co browser go_to example.com`。值的类型不对（`wait abc`）也是同一类错误。

**超时**

```bash
$ co browser cookies --all
cookies did not finish within 120s — it was waiting on Chrome's cookie store — on macOS it waits on a Keychain prompt until someone answers it (look behind other windows).
It was cancelled; tab 'main' is free again.
Next: retry once that answers, or start over (logins are kept): co browser close
```

每条命令都会在 120 秒内，或在它自己更长的 `--timeout` 再加 15 秒之内得到回应；如果守护进程已停止、一直没有回应，客户端会再等 10 秒后放弃。驱动超时的显示方式也一样，例如 `go_to timed out: Timeout 30000ms exceeded.`，会附上下一步，而不是异常名称和调用日志。

**需要身份验证**（只有引号里的浏览器任务会遇到）

```bash
$ co browser "find the price"
Browser agent requires authentication. Run: co auth
```

自然语言智能体使用托管 key。请运行一次 `co auth`。直接调用函数不需要它。

**没有安装 Patchright**

```bash
Browser tools not installed. Run: pip install patchright && patchright install chrome
```

## 故障排查

```bash
# Nothing happens / stuck browser → close and start fresh
co browser close

# See what the agent/daemon is doing
cat ~/.co/browser.log

# Authentication needed (only for a quoted browser task)
co auth
```

## 相关页面

- [`co auth`](/cli/auth)：浏览器任务智能体使用的托管 key
- [浏览器工具库](/useful-tools/browser-tools)：在你自己的智能体里使用 `BrowserAutomation`
- [模板](/tutorials/templates)：搭建一个由智能体操作这套 CLI 的项目
