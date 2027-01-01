---
title: "AI 智能体的网页搜索 CLI：JSON 输出 | ConnectOnion"
description: "在终端里搜索网页，并把页面读成 Markdown。可以拿到基于 Google 搜索的 Gemini 回答，或免费的 DuckDuckGo 结果，输出文本或 JSON。"
heading: "AI 智能体的网页搜索 CLI：co search 与 co fetch"
source: "8470d27048a5"
anchors: ["install-and-sign-in","search-engines","co-search-query","co-fetch-url"]
---

把 `co ai` 的网页工具做成了命令。任何需要通过 shell“搜一下网页”的技能都有命令可用，而且你能看到和智能体一模一样的内容。

```bash
co search "python json module"                 # auto: your key, else credits, else free
co search "python json module" --engine ddg    # free, no key
co search "rust 2024 edition" -n 5 --json      # structured, for scripts
co fetch https://docs.python.org/3/library/json.html
co fetch https://docs.python.org/3/library/json.html --prompt "What does indent do?"
```

## 安装并登录

```bash
pip install connectonion
co auth
```

`co search` 和 `co fetch` 随稳定版 ConnectOnion 一起提供。`co auth` 登录 OpenOnion。`co` 引擎也可以使用 `OPENONION_API_KEY`。

## 搜索引擎

| 引擎 | 返回什么 | 认证 | 计费 | 回退 |
| --- | --- | --- | --- | --- |
| `auto`（默认） | 若已设置对应密钥，先试 Serper，再试 Brave；然后是 `co`；最后是 DuckDuckGo | 取决于实际作答的引擎 | 取决于实际作答的引擎 | 这就是回退链。`auto` 并不总是返回 Google 结果。 |
| `co` | 基于 Google 搜索的 Gemini 回答，以及引用页面（OpenOnion `/api/v1/search`） | `co auth` 或 `OPENONION_API_KEY` | ConnectOnion 额度 | 无。指定引擎不会回退。 |
| `serper` | Google 自然搜索结果 | `SERPER_API_KEY` | 你自己的 Serper 密钥 | 无。指定引擎不会回退。 |
| `brave` | Brave 结果 | `BRAVE_API_KEY` | 你自己的 Brave 密钥 | 无。指定引擎不会回退。 |
| `ddg` | DuckDuckGo HTML 结果 | 无 | 免费，无需密钥 | 无。指定引擎不会回退。 |

`auto` 会在第一个作出应答的引擎处停止，即使结果列表为空，也不会再试下一个引擎。

`--json` 输出 `{engine, answer, results:[{title,url,snippet}], notes}`。`co fetch URL` 把页面读成 Markdown；`--prompt` / `-p` 会使用额度，`--max-chars` 默认 20000，也可以加 `--json`。这不是 Google 官方工具。

面向编程智能体的用法，见 [面向编程智能体的 Google 搜索 CLI](/zh/guides/google-search-cli)。

## co search QUERY

| 选项 | 含义 |
| --- | --- |
| `--engine, -e` | `auto`（默认）、`co`、`serper`、`brave`、`ddg`；见 [web_search](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/web_search.md) |
| `--count, -n` | 1–20 条结果（默认 10） |
| `--json` | 在 stdout 上输出 `{"engine", "answer", "results": [{"title","url","snippet"}], "notes"}`（只有 `co` 会给出 `answer`） |

有结果时以退出码 0 退出，stderr 上的提示会给出 `co fetch <first result>`。搜索引擎无法回答时以退出码 1 退出，并给出一个下一步。额度用完时：

```
$ co search "python docs" --engine co
Search failed (payment_required): Your ConnectOnion credits are used up. Add credits: co status. Free alternatives: ...
Next: co search 'python docs' --engine ddg
```

`co` 每次查询都从你的 ConnectOnion 额度里扣费（`co status` 显示余额）。如果 `.env` 里设置了你自己的 `SERPER_API_KEY` 或 `BRAVE_API_KEY`，会优先使用：`co env set SERPER_API_KEY <key>`。

## co fetch URL

| 选项 | 含义 |
| --- | --- |
| `--prompt, -p` | 一个问题；由小模型根据页面内容回答，而不是打印页面 |
| `--max-chars` | 最多打印多少字符的页面文字（默认 20000） |
| `--json` | `{"url","status","content_type","title","markdown","redirect"}` |

私有地址和本地地址会被拒绝（退出码 1，`Next: curl -sL <url>`）。跳转到其他网站时只打印地址，不会跟过去，提示是 `co fetch <target>`。需要 JavaScript 的页面请用 `co browser`。
