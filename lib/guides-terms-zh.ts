/**
 * 中文搜索词页面。每篇先看中文用户怎么搜，再按国内的情况写，不是英文页的翻译。
 * 这些页面没有对应的英文页，地址登记在 lib/local-only-docs.json。
 */
import type { Guide } from './guides'

const UPDATED = '2026-12-25'
const GET = 'pip install connectonion\nco init'

const TERM_GUIDES_ZH: Guide[] = [
  {
    slug: 'wechat-group-summary',
    title: '用 AI 总结微信群聊：Mac 上让 Claude Code 或 Codex 整理未读消息',
    seoTitle: '微信群聊总结 AI：用 Claude Code、Codex 整理群消息 | ConnectOnion',
    description: '几百条群消息，让 Claude Code 或 Codex 整理成决定、待办和没人回的问题。只读 Mac 上的聊天记录，不往群里发消息。',
    answer: '在 Mac 上，`co wechat` 可以读取你自己的微信聊天记录，Claude Code 或 Codex 再把一个群的消息整理成一页摘要。它只读不发，群里的人看不到任何变化。第一次使用要取一次密钥，这一步腾讯并不支持，请先看[微信聊天记录指南](/zh/guides/claude-code-wechat)里的说明再决定。',
    steps: [
      { name: '准备好微信和 co', text: '电脑版微信要登录过，要总结的群聊记录也要在这台 Mac 上。只在手机上的旧消息，先用微信自带的功能迁移到电脑。', code: GET + '\nco wechat doctor\nco wechat' },
      { name: '先自己读一遍', text: '列表里的编号 15 分钟内有效，也可以直接写群名。消息多的群把 `--limit` 调大。', code: 'co wechat read "项目交付群" --limit 200' },
      { name: '让 Claude Code 写摘要', text: '下面这条命令只放行读取聊天这一个动作。', code: 'claude -p "用 co wechat read 读取「项目交付群」最近 200 条消息，只整理今天的。分三段：定下来的事、谁要做什么和截止时间、还没人回答的问题。每条后面写上是谁在几点说的。" --allowedTools "Bash(co wechat read *)"' },
      { name: '核对再转发', text: '摘要里带了人名和时间，方便你回到微信里核对。玩笑、撤回的消息和图片里的字最容易漏掉或理解错。' },
      { name: '一次看几个群', text: '把群名列出来，请它按重要程度排序。例如：「读取项目交付群、供应商群和值班群，先告诉我哪几件事今天必须回。」' },
    ],
    faq: [
      ['能每天自动总结，再发回群里吗？', '发不了。`co wechat` 没有发送功能，摘要要自己粘贴。想要能在群里回话的机器人，可以用[飞书](/zh/guides/claude-code-feishu)。'],
      ['Windows 能用吗？', '目前不能，只支持 Mac 版微信。'],
      ['群里的消息会传到哪里？', '读取在你的 Mac 上完成，读到的文字会发给你使用的 AI 模型。群里有客户资料或别人的隐私时，先确认能不能这样处理。'],
      ['为什么少了一些消息？', '有的聊天数据库还没有密钥。列表最后一行会写明打开了几个，再运行一次 `co wechat key capture` 就能补上。'],
    ],
    related: [['让 Codex、Claude Code 读取微信聊天记录', '/zh/guides/claude-code-wechat'], ['微信怎么接入 Codex、Claude Code、Hermes 和 OpenClaw', '/zh/guides/wechat-ai-agent']],
    keywords: ['微信群聊总结', '微信聊天总结', 'AI 总结微信聊天记录', '微信群消息总结'],
    updated: UPDATED,
    checked: '命令已对照 ConnectOnion 1.9.8 的帮助核对。',
  },
  {
    slug: 'feishu-cli-codex',
    title: 'Codex 接入飞书 CLI：读飞书文档，还是做群聊机器人？',
    seoTitle: '飞书 CLI 接入 Codex、Claude Code：读文档、群聊机器人怎么选 | ConnectOnion',
    description: '让 Codex 读写飞书文档和多维表格，用飞书官方的 lark-cli；让它在群里收发消息，用 co feishu。两种的安装命令和区别。',
    answer: '读写飞书文档、多维表格和日历，用飞书官方的 [lark-cli](https://github.com/larksuite/cli)。想在飞书群里 @ 一个机器人，由你电脑上的 Codex 或 Claude Code 回答，用 `co feishu`。两个可以一起装。',
    steps: [
      { name: '按要做的事选', text: '| 你想做的事 | 用哪个 |\n|---|---|\n| 总结一篇飞书文档 | lark-cli |\n| 往多维表格里加记录 | lark-cli |\n| 查日历、约会议 | lark-cli |\n| 群里 @ 机器人，由 Codex 回答 | `co feishu` |\n| 同一套命令也接 Telegram、WhatsApp | `co feishu` |' },
      { name: '装官方的飞书 CLI', text: '需要先有 Node.js。第一条会带你建应用，第二条登录并选常用权限。', code: 'npx @larksuite/cli@latest install\nlark-cli auth login --recommend\nlark-cli auth status' },
      { name: '让 Codex 先预览再写', text: '会改动内容的命令可以加 `--dry-run`，只看不执行。把这句写进 `AGENTS.md`：「用 lark-cli 写入飞书之前，先加 --dry-run 给我看，等我同意。」', code: 'lark-cli im +messages-send --chat-id oc_xxx --text "测试" --dry-run' },
      { name: '做一个群聊机器人', text: '扫码后，机器人会建在你自己的飞书企业里。把它拉进群，再 @ 它一次。`--once` 只处理一条消息，适合先试。', code: GET + '\nco auth feishu\nco feishu check\nco feishu consume --once -- codex exec -' },
    ],
    faq: [
      ['飞书 CLI 和飞书 MCP 有什么区别？', 'CLI 在终端里运行，Codex 需要时才查帮助，也能写进脚本。MCP 适合不能运行终端命令的客户端。能用终端的话，先试 CLI。'],
      ['机器人能读飞书文档吗？', '`co feishu` 只收发消息，读不了文档。文档交给 lark-cli。'],
      ['权限给多大合适？', 'lark-cli 登录后，Codex 就能以你的身份操作授权过的内容。先只授权要用的，例如 `lark-cli auth login --domain calendar,task`。'],
      ['电脑关了，机器人还会回复吗？', '电脑关机后就不回复了，程序在你的电脑上运行。'],
    ],
    related: [['Codex、Claude Code 怎么接入飞书', '/zh/guides/claude-code-feishu'], ['CLI 和 MCP 怎么选', '/zh/guides/cli-vs-mcp']],
    keywords: ['codex 接入飞书 CLI', '飞书 CLI', 'codex 读取飞书文档', '飞书 CLI 和 MCP 区别', 'lark-cli codex'],
    updated: UPDATED,
    checked: 'co 命令已对照 ConnectOnion 1.9.8 的帮助核对。lark-cli 命令来自它的官方说明，查看日期是 2026 年 12 月 25 日。',
  },
  {
    slug: 'codex-obsidian-knowledge-base',
    title: '用 Codex 和 Obsidian 搭个人知识库',
    seoTitle: 'Codex + Obsidian 个人知识库：整理笔记的四步教程 | ConnectOnion',
    description: '把 Obsidian 笔记库交给 Codex 或 Claude Code 整理：先备份，再定规则，每周归档一次收集箱。',
    answer: 'Obsidian 的笔记就是电脑里的 Markdown 文件，Codex 和 Claude Code 可以直接在笔记库的文件夹里工作，不用装插件。动手之前先做好备份，再写清楚哪些能改。要是只想让它查某一个文件夹，用 `co obsidian`。',
    steps: [
      { name: '先备份', text: '用 git 存一份，改坏了能退回来。「工作笔记」换成你自己的笔记库路径。', code: 'cd ~/Documents/工作笔记\ngit init\ngit add -A\ngit commit -m "整理前"' },
      { name: '写下规则', text: '在笔记库里新建 `AGENTS.md`，Codex 每次都会读。Claude Code 读的文件叫 `CLAUDE.md`，内容可以一样。', lang: 'markdown', code: '- 新内容先放「收集箱」，整理后再移到「项目」或「资料」。\n- 一篇笔记只写一件事，标题写结论。\n- 保留原文链接，写上日期。\n- 不改「日记」文件夹。\n- 移动或改写之前，先列出清单等我确认。' },
      { name: '每周整理一次收集箱', text: '在笔记库里打开 `codex`，这样说：「看一下收集箱，把讲同一件事的笔记合并成一篇，列出要移动的文件。先给我清单。」确认后用 `git diff` 看改了什么。' },
      { name: '只开放一个文件夹', text: '平时在别的项目里写代码，想顺手查笔记，就不用把整个笔记库交出去。`co obsidian` 只搜你写明的文件夹。', code: GET + '\nco obsidian search "报价" --vault 工作笔记 --folder 项目\nco obsidian read 1' },
    ],
    faq: [
      ['要装 Obsidian 的 AI 插件吗？', '不用。Codex 和 Claude Code 在终端里读写文件，Obsidian 会显示改动后的内容。'],
      ['和 Obsidian 自带的 CLI 有什么不同？', 'Obsidian 的命令行要打开软件才能用，能调用模板等软件功能。`co obsidian` 不用打开软件，写入前会先给你预览。'],
      ['手机同步会不会冲突？', '整理时先暂停同步，看过改动再打开。'],
      ['笔记会传给谁？', '文件留在你的电脑上，读到的文字会发给你使用的 AI 模型。日记和密码这类内容不要放进它能读的文件夹。'],
    ],
    related: [['Obsidian 接入 Claude Code 或 Codex，怎么只查项目笔记？', '/zh/guides/claude-code-obsidian'], ['让 Codex 连接你的应用', '/zh/guides/connect-codex-to-apps']],
    keywords: ['codex obsidian 个人知识库', 'codex obsidian 知识库', 'codex obsidian 教学', 'claude code obsidian 教学'],
    updated: UPDATED,
    checked: 'co 命令已对照 ConnectOnion 1.9.8 的帮助核对。',
  },
]

export const GUIDES_ZH_TERMS: Record<string, Guide> = Object.fromEntries(TERM_GUIDES_ZH.map((g) => [g.slug, g]))
