import { homeIpZh } from './guides-cloud-browser-home-ip'
import { NOTION_ZH } from './guides-notion-matrix'
import { WORKSPACE_ZH } from './guides-workspace-zh'
import { deepSeekZh } from './guides-deepseek'
import type { Guide } from './guides'
import { MATRIX_ZH } from './guides-matrix-zh'
import { GUIDES_ZH_APPS } from './guides-zh-apps'
import { GUIDES_ZH_MORE } from './guides-zh-more'

/** Simplified Chinese guides. Keep the facts in step with lib/guides-agents.ts. */

const INSTALL = 'pip install connectonion\nco init\nco skills link'

export const GUIDES_ZH: Record<string, Guide> = {
  [homeIpZh.slug]: homeIpZh,
  ...NOTION_ZH,
  ...WORKSPACE_ZH,
  [deepSeekZh.slug]: deepSeekZh,
  ...GUIDES_ZH_APPS,
  ...GUIDES_ZH_MORE,
  ...MATRIX_ZH,
  'wechat-ai-agent': {
    slug: 'wechat-ai-agent',
    title: '微信怎么接入 Codex、Claude Code、Hermes 和 OpenClaw',
    seoTitle: '微信接入 Codex、Claude Code、Hermes、OpenClaw：两种接法怎么选',
    description: '微信接入 AI 有两种：在微信里给 Codex、Claude Code、Hermes、OpenClaw 派活，或者让 AI 读微信聊天记录。每种要装什么、能不能进群、有什么风险，一页讲清。',
    answer:
      '「微信接入 AI」其实是两件事。**想在微信里给 AI 发消息、派任务**，要走微信的 ClawBot 通道（也叫 iLink）：OpenClaw、Hermes 和 WorkBuddy 扫码就能接，Codex 和 Claude Code 还要加一个开源桥接工具，例如 cc-connect。**想让 AI 读你的微信聊天记录**，在 Mac 上用 `co wechat`，它只读。ConnectOnion 目前只做第二件，还不能让你在微信里直接跟它对话。',
    steps: [
      {
        name: '先看你要哪一种',
        text: '| 你想做的事 | 用什么 | 先知道 |\n| --- | --- | --- |\n| 在微信里跟 OpenClaw 对话 | 腾讯的 OpenClaw 微信插件 | 只支持私聊，不能进群 |\n| 在微信里跟 Hermes 对话 | `hermes gateway setup` 里选 Weixin | 接的是个人微信，企业微信要另外配置 |\n| 在微信里用 WorkBuddy | WorkBuddy 桌面版的 Claw 设置 | 扫码连接，见第 4 步 |\n| 在微信里给 Codex、Claude Code 派活 | cc-connect 这类桥接工具 | 只支持私聊，要限制谁能用 |\n| [让 WorkBuddy 读微信聊天记录](/zh/guides/workbuddy-wechat) | Mac 上 `co wechat`（前提是 WorkBuddy 能运行本机命令）| 只读 |\n| 让 Codex、Claude Code 读微信聊天记录 | `co wechat` | 只支持 Mac，只读 |\n| 让 AI 进群干活 | 飞书机器人 | 能进群，不需要公网地址 |',
      },
      {
        name: '微信接入 OpenClaw',
        text: '插件由腾讯微信团队维护。在运行 OpenClaw 的那台电脑上执行，再用微信扫码。版本要求和谁能联系到你的机器人，见 [OpenClaw 的微信文档](https://docs.openclaw.ai/channels/wechat)。',
        code: 'npx -y @tencent-weixin/openclaw-weixin-cli install\nopenclaw channels login --channel openclaw-weixin',
      },
      {
        name: '微信接入 Hermes',
        text: '在设置里选 **Weixin**，然后扫码。步骤见 [Hermes 的微信文档](https://hermesagent.com/docs/user-guide/messaging/weixin)。',
        code: 'hermes gateway setup',
      },
      {
        name: '微信接入 WorkBuddy',
        text: '打开 WorkBuddy 桌面版，点左下角头像，进入 Claw 设置，选微信通道，再用微信扫码。[腾讯发布时的教程](https://ithome.com/0/931/431.htm)要求 iOS 版微信 8.0.70 或更新，并且说 ClawBot 插件还在逐步开放。',
      },
      {
        name: '微信接入 Codex、Claude Code',
        text: '这两个都没有自带微信通道，要靠你电脑上的一个程序来转发消息。[cc-connect](https://github.com/chenhg5/cc-connect) 两个都支持：先装好它，给你的智能体建一个项目，再用下面的命令扫码。记得把 `allow_from` 设成你自己的用户 ID，它的[微信文档](https://github.com/chenhg5/cc-connect/blob/main/docs/weixin.md)写明，留空就是谁都能用。',
        code: 'cc-connect weixin setup --project my-project',
      },
      {
        name: '让 Codex、Claude Code 读微信聊天记录',
        text: '上面几种只能看到发给机器人的消息。要搜自己的聊天、总结某个群，就在 Mac 上用 `co wechat`。第一次运行会要「完全磁盘访问权限」，还要取一次数据库密钥，过程中会运行一个重新签名的微信副本。开始前请先看[完整步骤和风险说明](/zh/guides/claude-code-wechat)。',
        code: 'pip install connectonion\nco init\nco skills link\nco wechat',
      },
      {
        name: '要进群，就用飞书',
        text: '微信这个通道没有办法把机器人拉进群。`co feishu` 会在你的飞书企业里建一个机器人，拉进群后，由你电脑上的 Codex 或 Claude Code 来回复。见[飞书教程](/zh/guides/claude-code-feishu)。',
        code: 'co auth feishu\nco feishu consume --once -- codex exec -',
      },
    ],
    faq: [
      ['能在微信里直接跟 ConnectOnion 对话吗？', '现在还不能，`co wechat` 只负责读取。这个需求公开记录在 [issue #3266](https://github.com/openonion/connectonion/issues/3266)：通过 ClawBot 插件，在微信里跟你的 ConnectOnion 智能体对话。'],
      ['微信群能接入 AI 吗？', '走这个通道不行。OpenClaw 和 cc-connect 的文档都写明只支持私聊。要在群里用，可以换成飞书机器人。'],
      ['会不会封号？', '没有人能保证不会。ClawBot 是微信自己开放的通道，模拟微信客户端的工具不是。`co wechat` 不发送任何内容，但取密钥时会运行一个重新签名的微信副本，这不是腾讯支持的做法。'],
      ['微信能接入豆包吗？豆包能看微信聊天记录吗？', '截至 2026 年 12 月 23 日，我们没有查到豆包官方的微信接入方式，也没有用豆包测试过。`co wechat` 要由能在你 Mac 上运行命令的智能体来用，例如 Codex 和 Claude Code。'],
      ['不装东西，能让 AI 总结微信聊天吗？', '可以把聊天记录转发给腾讯元宝，[元宝支持总结微信聊天记录](https://www.36kr.com/p/3807659049131528)。这样要每次手动挑选消息，不能让它自己去搜。'],
    ],
    related: [
      ['English version', '/guides/wechat-ai-agent'],
      ['让 Codex、Claude Code 读取微信聊天记录', '/zh/guides/claude-code-wechat'],
      ['Codex、Claude Code 接入飞书', '/zh/guides/claude-code-feishu'],
      ['让 Hermes Agent 连接你的应用', '/zh/guides/connect-hermes-agent-to-apps'],
    ],
    keywords: ['微信接入 Codex', '微信接入 Claude Code', '微信接入 Hermes', '微信接入 OpenClaw', '微信接入 WorkBuddy', '微信接入 AI', '微信接入 agent', '微信 ClawBot', 'Codex 接入微信', 'Claude Code 接入微信'],
    updated: '2026-12-23',
    checked: '`co` 命令已对照 ConnectOnion 1.9.8 的帮助核对。OpenClaw、Hermes、WorkBuddy 和 cc-connect 的步骤来自各自的公开文档或腾讯教程，我们没有亲自跑过。',
  },
  'claude-code-wechat': {
    slug: 'claude-code-wechat',
    title: '让 Codex、Claude Code 读取微信聊天记录，用 AI 总结和分析',
    seoTitle: 'Codex、Claude Code 读取微信聊天记录：AI 总结和分析（Mac）| ConnectOnion',
    description: '在 Mac 上用 co wechat 命令，让 Codex、Claude Code 等 AI 读取微信聊天记录：总结群聊、搜索消息、整理待办。只读，不能发消息，附风险说明。',
    answer:
      '在 Mac 上，`co wechat` 可以读取微信存在你电脑里的聊天记录。Claude Code、Codex 等智能体用它就能搜索消息、读某个群、整理待办。它**只能读，不能发消息，也不能把微信接入成机器人或自动回复**。第一次使用要开启「完全磁盘访问权限」，还要取一次数据库密钥。取密钥时会运行一个重新签名的微信副本，开始前请先看第 3 步的风险说明。',
    steps: [
      { name: '安装 co', text: '电脑上要先装好微信 Mac 版并登录。', code: INSTALL, image: { src: '/guides-img/wechat.png', alt: 'co wechat 的帮助页：可以读取、搜索和查找联系人，并注明不会发送任何内容' } },
      { name: '给终端开权限', text: 'macOS 会保护微信的文件夹。打开「系统设置 → 隐私与安全性 → 完全磁盘访问权限」，勾选你用的终端。`doctor` 会告诉你还缺什么。', code: 'co wechat doctor' },
      {
        name: '取数据库密钥',
        text: '微信给每个聊天数据库都加了密。这条命令会先征求你同意，然后退出微信，在苹果自带的调试器里打开一个重新签名的临时副本。你用手机扫码登录这个副本，密钥就会存到 `~/.co/wechat/keys.json`，副本随后删除。**这不是腾讯支持的做法，也可能不符合微信的使用条款**，请自己判断账号能不能承担这个风险。',
        code: 'co wechat key capture',
      },
      { name: '自己先读一遍', text: '第一条命令会列出最近的聊天，并带上编号。编号 15 分钟内有效，也可以直接写聊天的名字。', code: 'co wechat\nco wechat read 1 --limit 50\nco wechat search 合同' },
      { name: '让 AI 总结群聊、整理待办', text: '直接跟 Codex 或 Claude Code 说要什么。例如：「用 co wechat 读『灯笼项目』群最近 100 条消息，列出还没完成的事和负责人，存成一个 Markdown 文件。」智能体读到的内容会发给它使用的 AI 模型，所以只选你有权分享的聊天。' },
      { name: 'OpenCode 和 Hermes 怎么用', text: 'OpenCode 会自动读取 `~/.claude/skills`，不用另外设置。Hermes 要在 `~/.hermes/config.yaml` 里加上这个目录：', lang: 'yaml', code: 'skills:\n  external_dirs:\n    - ~/.claude/skills' },
    ],
    faq: [
      ['能在微信里指挥 Codex 或 Claude Code 吗？', '`co wechat` 不行，它只负责读取，也不会自动回复。想在微信里给 AI 派活，要用微信的 ClawBot 通道，做法见[微信怎么接入 Codex、Claude Code、Hermes 和 OpenClaw](/zh/guides/wechat-ai-agent)。'],
      ['会不会封号？', '我们没法保证。`co wechat` 只读你 Mac 上的文件，不发送任何内容。风险在取密钥那一步：它会运行一个重新签名的微信副本，腾讯并不支持。'],
      ['能导出微信聊天记录吗？', '可以让 AI 读完后写成文件，见第 5 步。`co wechat export` 也能把某一张数据库表导出成 JSON 或 Markdown，但那是原始数据，不是排好版的聊天记录。'],
      ['Windows、iPhone、安卓能用吗？', '不能。它读的是微信 Mac 版的本地文件。'],
      ['为什么有些消息读不到、搜不到？', '`co wechat` 只能读有密钥的数据库，所以搜索结果可能不全。微信会新建数据库，比如从手机迁移聊天记录之后。列表最后一行会写明能打开几个；如果有数据库缺少密钥，就再运行一次 `co wechat key capture`。'],
      ['聊天记录会上传吗？', '文件在你的 Mac 上读取。智能体读到的文字会发给它使用的模型；只有选用 `co/` 开头的模型时，才会经过 OpenOnion。'],
      ['Codex 里运行失败怎么办？', 'Codex 的沙箱可能会拦住访问。可以在 `~/.codex/rules/default.rules` 里只放行这一个命令：`prefix_rule(pattern=["co", "wechat"], decision="allow")`，然后重启 Codex。'],
    ],
    related: [
      ['English version', '/guides/claude-code-wechat'],
      ['前线部署工程师（FDE）到客户现场怎么选 Agent 框架？', '/zh/guides/fde-agent-framework'],
      ['Claude Code 与 Codex 会话交接', '/zh/guides/claude-code-codex-handoff'],
      ['WorkBuddy 接入微信和读取聊天记录', '/zh/guides/workbuddy-wechat'],
      ['微信怎么接入 Codex、Claude Code、Hermes 和 OpenClaw', '/zh/guides/wechat-ai-agent'],
      ['Codex、Claude Code 接入飞书', '/zh/guides/claude-code-feishu'],
      ['CLI 与 MCP 对比', '/zh/guides/cli-vs-mcp'],
    ],
    keywords: ['Codex 读取微信聊天记录', 'Claude Code 读取微信', 'AI 读取微信聊天记录', '微信聊天记录 AI 分析', '微信群聊总结 AI', '微信 CLI', 'wechat cli'],
    updated: '2026-12-23',
    checked: '命令和影响范围已对照 ConnectOnion 1.9.8 与 1.9.9a5 的帮助核对。写这一页时没有重新执行取密钥的步骤。',
  },
  'claude-code-feishu': {
    slug: 'claude-code-feishu',
    title: 'Codex、Claude Code 怎么接入飞书',
    seoTitle: 'Codex、Claude Code 接入飞书：扫码建机器人，不用公网地址 | ConnectOnion',
    description: '一条命令扫码创建飞书机器人，拉进群就能让你电脑上的 Codex 或 Claude Code 收消息、回消息。不需要公网地址，也不用进开发者后台。',
    answer:
      '运行 `co auth feishu` 并扫码，就会在你自己的飞书企业里创建一个机器人，凭据只存在你的电脑上。把机器人拉进群，Claude Code 或 Codex 就能用 `co feishu` 收消息和回复。它适合做对话机器人；如果要处理文档、日历和审批，飞书官方的 [lark-cli](https://github.com/larksuite/cli) 功能更全。',
    steps: [
      { name: '安装 co 并创建机器人', text: '用飞书扫码并同意授权。已经有机器人的话，加上 `--app-id cli_…` 就能继续用原来的。', code: INSTALL + '\nco auth feishu', image: { src: '/guides-img/feishu.png', alt: 'co feishu 的帮助页：可以监听、接收、发送和回复，并注明还不支持编辑、撤回和表情回应' } },
      { name: '拉进群，检查连接', text: '在群里 @ 机器人，或者给它发私信。如果缺了什么，`check` 会直接告诉你。', code: 'co feishu check' },
      { name: '收一条，回一条', text: '`receive` 用一行 JSON 打印下一条消息。回复时填里面的 `id`。', code: 'co feishu receive\nco feishu reply <消息 id> "收到，我来处理。"' },
      { name: '让 Claude 或 Codex 自动回复', text: '`consume` 每收到一条消息就运行一次你的命令，再把输出发回去。先用 `--once` 试一条。', code: 'co feishu consume --once claude -p\nco feishu consume -- codex exec -' },
    ],
    faq: [
      ['需要服务器或公网地址吗？', '不需要。机器人由你的电脑主动连接飞书，所以电脑关机或休眠时不会回复。'],
      ['和官方 lark-cli 有什么区别？', '`co feishu` 用同一套命令对接飞书、WhatsApp、Slack 和 Telegram，适合对话。lark-cli 更适合操作文档、表格、日历和任务。'],
      ['Codex 接入飞书后，能读飞书文档和多维表格吗？', '`co feishu` 不能，它只收发消息。要读写文档、表格和日历，请用飞书官方的 [lark-cli](https://github.com/larksuite/cli)，两个可以一起装。'],
      ['它会记得上一条消息吗？', '照上面的写法不会。每来一条消息，`codex exec` 或 `claude -p` 都会重新运行一次。'],
      ['谁都能指挥它吗？', '能给机器人发消息的人都可以。所以自动回复时，只给智能体这些人本来就该有的权限。'],
      ['能编辑或撤回消息吗？', '目前不能，这两个命令会直接拒绝。'],
      ['国际版 Lark 能用吗？', '可以，命令换成 `co lark`。'],
    ],
    related: [
      ['English version', '/guides/claude-code-feishu'],
      ['微信怎么接入 Codex、Claude Code、Hermes 和 OpenClaw', '/zh/guides/wechat-ai-agent'],
      ['CLI 与 MCP 对比', '/zh/guides/cli-vs-mcp'],
    ],
    keywords: ['Codex 接入飞书', 'Claude Code 接入飞书', '飞书接入 Codex', 'Codex 飞书机器人', '飞书机器人 AI', 'Lark CLI'],
    updated: '2026-12-23',
    checked: '命令已对照 ConnectOnion 1.9.8 的帮助核对，截图来自 1.9.9a5。',
  },
}
