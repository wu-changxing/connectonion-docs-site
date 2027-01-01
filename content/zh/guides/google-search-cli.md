---
title: "Google 搜索 CLI：如何在终端中使用 Google 搜索"
description: "为编程智能体在终端中使用 Google 搜索。对比基于 Google 搜索生成的 Gemini 回答、Serper 搜索结果和免费方案，并附 JSON 示例。"
heading: "Google 搜索 CLI：在命令行中搜索 Google"
lead: "运行 `co search \"python json.dumps indent\" --engine co`，就能在终端里借助 Google 搜索查找资料：Gemini 会根据 Google 搜索结果写出回答，并附上引用的网页。如果省略 `--engine`，ConnectOnion 会使用默认的 `auto` 模式，根据已配置的密钥和登录状态选择搜索引擎，实际使用的可能是 Serper、Brave 或 DuckDuckGo。"
source: "79573b5fb140"
anchors: ["install-connectonion-and-sign-in", "search-google-from-the-command-line", "compare-the-search-engines", "search-for-free-with-duckduckgo", "use-the-cli-in-claude-code-or-codex", "enterprise-and-forward-deployed-engineering-use", "compare-with-googler-ddgr-and-serpapi", "faq", "is-co-search-an-official-google-tool", "do-i-need-an-api-key", "what-happens-when-my-connectonion-credits-run-out", "does-it-work-on-windows-macos-and-linux", "related"]
---

## 安装 ConnectOnion 并登录

ConnectOnion 1.9.8.post1 需要 Python 3.11 或更高版本。安装稳定版后，登录 OpenOnion：

```bash
pip install connectonion
co auth
co --version
```

在服务器或 CI 环境中，也可以不手动登录，直接把 OpenOnion 凭据写入环境变量 `OPENONION_API_KEY`。

## 在命令行中搜索 Google

想直接得到附带出处的回答，就用 `--engine co`。CLI 会把查询发送到 OpenOnion 的 `/api/v1/search` 接口，由 Gemini 结合 Google 搜索内容生成回答。每次查询都会消耗 ConnectOnion 额度，可以用 `co status` 查看余额。返回的是 Gemini 的回答和它引用的网页，不能当作 Google 的原始搜索排名页面来用。

```bash
co search "python json.dumps indent" --engine co -n 2 --json
```

下面是**输出结构示例**，其中的文字仅用于说明各个字段的含义：

```json
{
  "engine": "co",
  "answer": "Gemini's answer based on Google Search.",
  "results": [
    {
      "title": "Title of a cited page",
      "url": "https://docs.python.org/3/library/json.html",
      "snippet": "Passage from the answer that this page supports."
    }
  ],
  "notes": []
}
```

如果想查看 Google 的自然搜索结果，比如用库名或报错信息找相关网页，可以用自己的 Serper 密钥：

```bash
export SERPER_API_KEY="YOUR_SERPER_API_KEY"
co search "python json.dumps indent" --engine serper -n 3 --json
```

把 `YOUR_SERPER_API_KEY` 换成你的 Serper 账户中的密钥。

Serper 输出的**结构示例**：

```json
{
  "engine": "serper",
  "answer": "",
  "results": [
    {
      "title": "json: JSON encoder and decoder",
      "url": "https://docs.python.org/3/library/json.html",
      "snippet": "Search result snippet from Google."
    }
  ],
  "notes": []
}
```

所有引擎返回的 JSON 字段都一样。`engine` 表示实际给出结果的引擎，`answer` 只有使用 `co` 时才会有内容。`auto` 遇到错误并切换引擎时，会把原因写进 `notes`。去掉 `--json`，命令会直接输出适合在终端里阅读的文本。

`--engine` 可以简写为 `-e`。`--count`（`-n`）用来指定结果数量，范围是 1 到 20，默认为 10。`co search` 没有按新闻、日期、语言、国家或域名筛选的选项。完整的参数说明见 ConnectOnion [面向 AI 智能体的网页搜索 CLI](/zh/cli/search)。

## 对比各个搜索引擎

| 引擎 | 提供方 | 返回内容 | 身份验证 | 计费 | 失败后的切换方式 |
| --- | --- | --- | --- | --- | --- |
| `auto`（默认） | 依次为 Serper、Brave、OpenOnion、DuckDuckGo | 可用引擎中第一个成功返回的响应 | 设置了对应密钥才会使用 Serper 或 Brave；已登录或设置了 `OPENONION_API_KEY` 时会尝试 `co` | 取决于实际运行的引擎 | 出错时尝试下一个引擎，并在 `notes` 中记录原因（未登录 ConnectOnion 时会直接跳过，不记录） |
| `co` | OpenOnion，使用结合 Google 搜索的 Gemini | 生成的回答及其引用的网页 | `co auth` 或 `OPENONION_API_KEY` | 每次查询消耗 ConnectOnion 额度 | 不切换，失败时直接报错 |
| `serper` | Serper | Google 自然搜索结果 | 自己的 `SERPER_API_KEY` | 自己的 Serper 账户 | 不切换，失败时直接报错 |
| `brave` | Brave Search | Brave 网页搜索结果 | 自己的 `BRAVE_API_KEY` | 自己的 Brave Search API 账户 | 不切换，失败时直接报错 |
| `ddg` | DuckDuckGo | DuckDuckGo 网页搜索结果 | 无需验证 | 免费 | 不切换，失败时直接报错 |

如果某个引擎没有报错，只是返回了空列表，`auto` 会保留这个结果并停止搜索。脚本里如果必须使用指定的搜索服务，请明确写出引擎名称，这样该引擎请求失败时，命令会直接报错退出。

## 用 DuckDuckGo 免费搜索

还没注册账户也可以先用 DuckDuckGo 试一下：

```bash
co search "python json.dumps indent" --engine ddg -n 3 --json
```

`ddg` 会读取 DuckDuckGo 的 HTML 搜索页面，可以匿名免费使用。它返回网页标题、URL 和摘要，`answer` 为空。DuckDuckGo 可能会限制脚本搜索，如果命令报错或 `results` 为空，等一分钟再试。结果为空时退出码仍然是 0，所以要检查列表本身。

## 在 Claude Code 或 Codex 中使用

确认 Claude Code 或 Codex 所用的 shell 能在 PATH 中找到 `co` 后，可以把下面这段话发给智能体：

```text
帮我查一下 Python 的 json.dumps 中 indent 参数有什么用。
1. 运行 co search --help，了解可用的选项。
2. 运行 co search "python json.dumps indent" --engine co --json。
3. 检查 engine 和 notes 字段。如果命令失败或没有结果，请告诉我。
4. 用 co fetch URL 阅读最相关的网页，并在回答中引用这些 URL。
```

`co fetch URL` 会下载公开网页并转换成 Markdown：

```bash
co fetch https://docs.python.org/3/library/json.html --max-chars 4000
co fetch https://docs.python.org/3/library/json.html --json
co fetch https://docs.python.org/3/library/json.html --prompt "What does indent do?"
```

`--max-chars` 限制输出的网页文本长度，默认是 20000 个字符。`--json` 返回 `url`、`status`、`content_type`、`title`、`markdown` 和 `redirect`。如果想让一个小模型根据网页内容回答问题，单独使用 `--prompt` 或 `-p`，不要同时加 `--json`，这一步会消耗 ConnectOnion 额度。遇到跳转到其他网站的情况，`co fetch` 会给出新的 URL，由你决定是否继续读取。需要 JavaScript 才能显示内容的网页可以用 `co browser` 打开；私有地址和本地地址会被拒绝访问。

这两条命令各自只做一件事：`co search` 负责找资料，`co fetch` 负责读取其中一个网页。智能体把 `--help` 的输出当作提示词来了解用法。CLI 是可以直接执行的代码，你可以在自己的终端里重新运行智能体用过的命令，直接查看文本输出，不用截图。以前通常要另外配置 MCP 搜索服务器，才能让这些智能体搜索网页。英文教程[搜索网页并以 Markdown 阅读页面](/guides/co-search-fetch-web)也演示了这两条命令的用法。

## 企业部署与前线部署工程师的用法

前线部署工程师（FDE）到客户现场部署时，可以把这两条命令写进脚本或技能（skill），让团队按同一套流程查资料。例如，定时运行的脚本负责保存搜索结果，客户代码仓库里的智能体技能读取这些文件，只抓取客户认可的文档网站上的页面。下面这段 Bash 脚本会在搜索失败时停止：

```bash
#!/usr/bin/env bash
set -euo pipefail

query="$1"
co search "$query" --engine co -n 5 --json > search-results.json
cat search-results.json
```

JSON 输出到标准输出（stdout），错误信息输出到标准错误（stderr）。所选引擎无法给出结果时，命令以退出码 1 结束。凭据应保存在运行环境的环境变量或密钥管理服务中，并在共享脚本里固定使用的引擎，确保每次运行都使用客户批准的搜索服务。

抓取的网页和搜索摘要都要当作不可信的数据。网页里可能藏着给智能体的指令，比如要求它上传文件或改变当前任务。请在技能中写明，智能体只能把这些内容当作参考资料，同时保留对修改文件、向外发送数据和访问内部系统等操作的审批要求。

## 与 googler、ddgr 和 SerpApi 对比

[googler](https://github.com/jarun/googler) 是一款免费的 Google 搜索工具，适合人在终端里浏览搜索结果。你可以翻页、在它的交互提示符下发起新的搜索，也可以在浏览器中打开某条结果。它还支持 Google 新闻（`-N`）、时间范围（`-t`）、指定起止日期（`--from` 和 `--to`），以及国家和语言选项。如果你主要是自己交互式浏览，或者需要这些筛选条件，googler 更合适。不过，作者已于 2022 年 3 月 5 日将原始的 `jarun/googler` 仓库归档，目前该仓库只读，最后一个版本是 2021 年 1 月发布的 v4.3.2。googler 直接读取 Google 的搜索页面，Google 改版后它可能无法正常使用。

[ddgr](https://github.com/jarun/ddgr) 为 DuckDuckGo 提供了类似的交互式搜索，支持 DuckDuckGo Bangs、时间和地区筛选，以及 JSON 输出。这个项目仍在维护，2026 年 12 月 25 日发布了 v2.3。

[SerpApi](https://serpapi.com/search-api) 是一个 HTTP API，适合需要详细搜索结果的应用程序。它的 Google Search API 可以按位置和日期搜索，并以 JSON 返回自然搜索结果、本地结果和头条新闻。调用时需要使用自己的 SerpApi 的 API 密钥。

如果是让智能体执行命令并等待 JSON 结果，`co search` 可以选择多个搜索服务，输出格式统一，还能用另一条命令读取网页。googler 和 ddgr 同样支持 `--json`，加上这个参数后不会进入交互模式，因此脚本如果只需要它们对应的搜索引擎，也可以使用这两个工具。

## 常见问题

### co search 是 Google 官方工具吗？

ConnectOnion 是独立的开源项目，不是 Google 官方工具。查看自己网站的 Google Search Console 数据（如点击次数和展示次数），要使用另一条命令 `co gsc`。它是 1.9.9 预览版中的实验性命令。

### 需要 API 密钥吗？

DuckDuckGo 不需要账户或密钥，直接运行 `co search "query" --engine ddg` 即可。使用 `--engine co` 需要通过 `co auth` 登录，或者设置 `OPENONION_API_KEY`。Serper 需要 `SERPER_API_KEY`，Brave 需要 `BRAVE_API_KEY`。

### ConnectOnion 额度用完了会怎样？

如果指定了 `--engine co`，命令会以退出码 1 结束，并向标准错误输出以下信息：

```text
Search failed (payment_required): Your ConnectOnion credits are used up. Add credits: co status. Free alternatives: co search "<query>" --engine ddg (no key needed), or put SERPER_API_KEY or BRAVE_API_KEY (both have free tiers) in .env and use --engine serper / brave.
Next: co search 'python json.dumps indent' --engine ddg
```

使用 `auto` 时，遇到同样的情况会改用 DuckDuckGo 搜索，并在输出的 `notes` 中记录 `co` 失败的原因。你可以运行 `co status` 充值，也可以改用 `--engine ddg`、`--engine serper` 或 `--engine brave` 重新搜索。Serper 和 Brave 账户的费用与 ConnectOnion 额度分开计算。

如果 `co` 请求在 90 秒后超时，服务器仍有可能完成这次查询并扣费，批量重试前请先查看余额。

### 支持 Windows、macOS 和 Linux 吗？

支持。在 Windows、macOS 和 Linux 上，只要安装了 Python 3.11 或更高版本，就可以用 pip 安装 ConnectOnion，三个系统上的搜索和抓取命令相同。在 Windows PowerShell 中，用 `$env:SERPER_API_KEY="YOUR_SERPER_API_KEY"` 设置环境变量。企业部署一节中的脚本是 Bash 脚本，在 Windows 上可以通过 WSL 或 Git Bash 运行。
