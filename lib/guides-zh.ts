import type { Guide } from './guides'
import { GUIDES_ZH_APPS } from './guides-zh-apps'

/** Simplified Chinese guides. Keep the facts in step with lib/guides-agents.ts. */

const UPDATED = '2026-12-22'
const INSTALL = 'pip install connectonion\nco init\nco skills link'

export const GUIDES_ZH: Record<string, Guide> = {
  ...GUIDES_ZH_APPS,
  'claude-code-wechat': {
    slug: 'claude-code-wechat',
    title: '用 AI 读取和总结微信聊天记录：Claude Code、Codex（Mac）',
    seoTitle: '用 AI 读取和总结微信聊天记录：Claude Code、Codex（Mac）| ConnectOnion',
    description: '用 AI 在 Mac 上读取和总结自己的微信聊天记录，支持 Claude Code、Codex、OpenCode 和 Hermes。只读，不能接入微信机器人，也不能自动回复。',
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
      { name: '交给 Claude Code 或 Codex', text: '例如：「用 co wechat 读『灯笼项目』群最近 100 条消息，列出还没完成的事和负责人。」智能体读到的内容会发给它使用的 AI 模型，所以只选你有权分享的聊天。' },
      { name: 'AI 总结微信群聊记录', text: '指定一个群名，例如：「总结『灯笼项目』群今天的消息，列出还没人回答的问题。」智能体用 `co wechat` 读取该群记录并写出总结。它仍然不能把总结发回微信。' },
      { name: 'OpenCode 和 Hermes 怎么用', text: 'OpenCode 会自动读取 `~/.claude/skills`，不用另外设置。Hermes 要在 `~/.hermes/config.yaml` 里加上这个目录：', lang: 'yaml', code: 'skills:\n  external_dirs:\n    - ~/.claude/skills' },
    ],
    faq: [
      ['微信接入 AI、自动回复，或从微信控制 Claude Code，能做到吗？', '不能。`co wechat` 在 Mac 上只读。它不能发消息、不能自动回复，也不能让你在微信里和 Claude Code 对话或指挥它。'],
      ['能让 AI 自动回复微信吗？', '不能。`co wechat` 只负责读取。'],
      ['Windows、iPhone、安卓能用吗？', '不能。它读的是微信 Mac 版的本地文件。'],
      ['为什么有些消息读不到？', '微信会新建数据库，比如从手机迁移聊天记录之后。列表最后一行会写明能打开几个；如果有数据库缺少密钥，就再运行一次 `co wechat key capture`。'],
      ['聊天记录会上传吗？', '文件在你的 Mac 上读取。智能体读到的文字会发给它使用的模型；只有选用 `co/` 开头的模型时，才会经过 OpenOnion。'],
      ['Codex 里运行失败怎么办？', 'Codex 的沙箱可能会拦住访问。可以在 `~/.codex/rules/default.rules` 里只放行这一个命令：`prefix_rule(pattern=["co", "wechat"], decision="allow")`，然后重启 Codex。'],
    ],
    related: [
      ['English version', '/guides/claude-code-wechat'],
      ['飞书接入 Claude Code 或 Codex', '/zh/guides/claude-code-feishu'],
      ['CLI 与 MCP 对比', '/zh/guides/cli-vs-mcp'],
    ],
    keywords: ['AI 读取微信聊天记录', 'AI 总结微信聊天记录', '微信聊天记录 AI 总结', 'Claude Code 读取微信', 'Codex 微信聊天记录'],
    updated: UPDATED,
    checked: '命令和影响范围已对照 ConnectOnion 1.9.8 与 1.9.9a5 的帮助核对。写这一页时没有重新执行取密钥的步骤。',
  },
  'claude-code-feishu': {
    slug: 'claude-code-feishu',
    title: '飞书接入 Claude Code 或 Codex：扫码创建飞书机器人，收发消息',
    seoTitle: '飞书接入 Claude Code 或 Codex：扫码创建飞书机器人，收发消息 | ConnectOnion',
    description: '扫码创建飞书机器人，让 Claude Code 或 Codex 在你的电脑上收消息、回消息。不需要公网地址，也不用进开发者后台。',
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
      ['谁都能指挥它吗？', '能给机器人发消息的人都可以。所以自动回复时，只给智能体这些人本来就该有的权限。'],
      ['能编辑或撤回消息吗？', '目前不能，这两个命令会直接拒绝。'],
      ['国际版 Lark 能用吗？', '可以，命令换成 `co lark`。'],
    ],
    related: [
      ['English version', '/guides/claude-code-feishu'],
      ['用 AI 读取和总结微信聊天记录', '/zh/guides/claude-code-wechat'],
      ['CLI 与 MCP 对比', '/zh/guides/cli-vs-mcp'],
    ],
    keywords: ['飞书接入 Claude Code', '飞书接入 Codex', '飞书机器人 AI', '飞书命令行', 'Lark CLI'],
    updated: UPDATED,
    checked: '命令已对照 ConnectOnion 1.9.8 的帮助核对，截图来自 1.9.9a5。',
  },
}
