---
title: "OpenAI Skydive 与 CLI 对比：应用自动化的 token 成本"
description: "对比实时桌面视频和过滤后的命令结果。试一个 Gmail 示例，再决定什么时候在屏幕上指挥 Skydive，什么时候为团队保存脚本。"
heading: "Skydive 与 CLI 对比：模型需要看到什么？"
lead: "对比实时桌面视频和过滤后的命令结果。试一个 Gmail 示例，再决定什么时候在屏幕上指挥 Skydive，什么时候为团队保存脚本。"
source: "928f1b0ce921"
anchors: ["skydive-vs-command-line-where-the-tokens-go","give-a-coding-agent-access-to-the-apps-it-needs","build-the-recurring-workflow-at-the-command-line","faq","what-is-openai-skydive","how-to-use-skydive-with-someone-supervising","what-are-the-skydive-alternatives-for-app-automation","skydive-vs-codex-or-skydive-vs-claude-for-inbox-work","skydive-vs-muse-or-skydive-vs-duet-for-a-team-workflow","how-do-skydive-pricing-and-usage-limits-work","is-the-command-line-cheaper-in-tokens-than-computer-use","related"]
---

假设你要查看最新的一封未读邮件。用命令的话，可以在模型看到结果之前，就把它限制为收件箱里的一条记录。对于重复性任务，正因为能这样控制提示词的内容，我们把 CLI 作为节省 token 的首选。如果你需要看着布局边看边调整，屏幕本身就是有用的上下文。

## 1. Skydive 与命令行：token 花在哪里

[据 OpenAI 介绍](https://openai.com/index/meet-skydive/)，Skydive 会把整个桌面的实时视频传给模型，点击和打字时也不间断。语音还会增加一路音频 token。在 Pro 和 Business Premium 套餐里，Skydive 与 ChatGPT Work 和 Codex 共用额度。[后台聆听即使没有声音也计入用量](https://help.openai.com/en/articles/20001745-using-skydive-on-mac-and-windows)。这个额度能告诉你什么时候可能用到上限，但不能告诉你查一次收件箱要花多少 token。

用 shell 时，模型只写一条简短的命令。电脑可以先在本地搜索、排序、丢弃不需要的行，再把结果交给模型。在[装好 ConnectOnion](/quickstart) 的 Unix shell 里试试下面的命令。它搜索的是命令列表，不会打开你的收件箱。返回给智能体的应该只有这一行：`co gmail inbox List recent inbox emails, numbered for read/reply.`

```bash
co commands | grep '^co gmail inbox '
```

## 2. 让编程智能体访问它需要的应用

光有 shell 读不了你的收件箱。[接入 Gmail](/guides/claude-code-gmail) 之后，同一个智能体就可以用 `co gmail inbox --unread -n 1` 只请求一条未读记录。结果最多是一封邮件的条目，外加列表信息。如果这一条看起来相关，再用 [Gmail CLI](/cli/gmail) 按 ID 读取那封邮件。否则，正文不会进入提示词。

在你的账号允许的范围内，选择范围最窄的命令。

| 任务 | 命令和访问范围 |
| --- | --- |
| 找文件或查看当天的会议 | [`co gdrive search invoice`](/guides/claude-code-google-drive) 搜索文件名。[`co gcalendar today`](/guides/claude-code-google-calendar) 列出今天的日程。 |
| 查看机器人的收件箱 | [`co feishu`](/guides/claude-code-feishu) 和 `co lark` 使用[官方机器人 SDK](https://github.com/larksuite/oapi-sdk-python)，通过你配置的机器人工作。 |
| 读取本地聊天 | [`co wechat`](/guides/claude-code-wechat) 仅支持 macOS，而且只读。可以列出聊天、读取、搜索和查找联系人，不能发送、回复或删除。 |
| 关联 WhatsApp 收件箱 | [`co whatsapp`](/guides/ai-agent-whatsapp) 会关联一台配套设备。请使用专用号码。自动处理消息之前，先阅读 [WhatsApp Business 消息政策](https://business.whatsapp.com/policy)。违反政策可能让你失去访问权限。 |

## 3. 在命令行里搭建重复执行的流程

经销商那边的前线部署工程师（FDE），可以先看文员怎样把邮件里的订单和内部 ERP 逐一核对。如果 ERP 没有 API 或 CLI，可以在文员的监督下试用 Skydive。文员能指出哪张订单是更正单，也能在改动发生之前叫停。

每天例行的核对，则针对经批准的内部数据源做一个只读的订单查询：传入订单 ID，返回状态。CLI 能成为工程标准，靠的就是这种场景。

- **原子化。** 订单查询和收件箱搜索分开测试。
- **极省 token。** 在本地比对记录，只把有差异的部分给模型看。
- **`--help` 就是提示词。** 智能体可以在需要的那一刻查询参数和示例。
- **CLI 本身就是可执行的代码。** 把测试过的命令保存为脚本。审查 diff，纳入版本管理，用已知的订单重新运行，再设成定时任务。

在实时会话里点击一连串按钮，不会给下一位工程师留下可以运行的流程。提交到代码库的脚本则能让他们重现异常，并在一个地方修改匹配规则。

## 常见问题

### OpenAI Skydive 是什么？

它是 [ChatGPT 在 Mac 和 Windows 上的桌面界面](https://learn.chatgpt.com/docs/features/skydive)。它操作各个应用时，你可以说话或打字，边看边指挥。

### 有人监督时怎么使用 Skydive？

更新 ChatGPT，选择个人资料旁边的 Skydive，按权限提示操作。可以先让它指出导出按钮在哪里，再让它点击。选择 Stop 即可结束任务。账号和系统要求见 [OpenAI 的设置说明](https://help.openai.com/en/articles/20001745-using-skydive-on-mac-and-windows)。

### 做应用自动化，Skydive 有哪些替代方案？

如果任务是获取数据，想找开源的替代方案，[ConnectOnion](https://github.com/openonion/connectonion) 可以为智能体提供 shell 命令，上面的收件箱查询就在其中。如果是需要用眼睛判断的事，比如图表该放在幻灯片的哪个位置，还是让人看着屏幕。

### 处理收件箱，选 Skydive 还是 Codex 或 Claude？

如果要定期生成摘要，给 [Codex](/guides/connect-codex-to-apps) 或 [Claude Code](/guides/connect-claude-code-to-apps) 一条测试过、能返回相关邮件的命令。如果只想指挥它对收件箱布局做一次性的调整，就选 Skydive。

### 团队流程选 Skydive 还是 Muse 或 Duet？

用每个工具做同样的交接测试。你做完之后，同事能不能换一个 ID 重新运行订单检查，并看到到底有哪些内容进入了模型？如果这一点很重要，不管用哪个助手，都把查询保存在脚本里。

### Skydive 的价格和用量限制是怎样的？

哪些套餐可用，见 [OpenAI 的访问权限指南](https://learn.chatgpt.com/docs/features/skydive)；共用的用量和额度，见[帮助中心](https://help.openai.com/en/articles/20001745-using-skydive-on-mac-and-windows)。套餐包含的用量用完后，任务可以继续使用可用的额度。

### 用命令行比让 AI 操作电脑（computer use）更省 token 吗？

有可能。在本地过滤可以把无关数据挡在提示词之外。如果把整个邮箱都倒进上下文，这个优势可能就没了。对于这个任务，我们没有实测的 token 对比数据。

## 相关页面

- [CLI 与 MCP 对比](/guides/cli-vs-mcp)
- [什么是智能体的 CLI 工具集（agent CLI harness）？](/guides/what-is-an-agent-cli-harness)

更新于 2026-12-23。命令已对照 ConnectOnion 1.9.8 核对。搜索命令列表的示例不需要连接账号就能运行。
