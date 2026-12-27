import { fdeZh } from './guides-forward-deployed-engineer'
import { transformationZh } from './guides-ai-native-enterprise-transformation'
import { caseStudiesZh } from './guides-case-studies'
import { fdeGuideZh } from './guides-fde'
import { MUSE_GUIDES_ZH } from './guides-muse'
import type { Guide } from './guides'

const UPDATED = '2026-12-23'
const INSTALL = 'pip install connectonion\nco init'
const SKILLS = INSTALL + '\nco skills link'
const CHECKED = '命令已按 ConnectOnion 文档核对。产品功能以文中链接的厂商说明为准，尚未在这些智能体中实测 co。'
const WECHAT = '`co wechat` 仅支持 macOS，可列出、读取和搜索自己的本机聊天，查询联系人，不能发送、回复或删除消息。'
const RISK = '先给终端开启“完全磁盘访问权限”。获取密钥会退出微信并打开临时重新签名的副本。腾讯不支持这种操作，可能违反平台条款。请先阅读[账号风险说明](/zh/guides/claude-code-wechat)，能接受风险再继续。'
const PRIVACY = '智能体读取的文字会发给它使用的模型，只选你有权分享的内容。'
const GROK = '按 [Grok Bot 的说明](https://docs.grok.com/grok-bot/faq)，在你的电脑上执行命令需要你批准。'

export const GUIDES_ZH_SEARCH: Record<string, Guide> = {
  'case-studies': caseStudiesZh,
  [fdeZh.slug]: fdeZh,
  [transformationZh.slug]: transformationZh,
  [fdeGuideZh.slug]: fdeGuideZh,
  ...MUSE_GUIDES_ZH,
  'grok-bot-vs-muse': {
    slug: 'grok-bot-vs-muse',
    title: 'Grok Bot 和 Muse 有什么区别？从接入微信和共享文件说起',
    seoTitle: 'Grok Bot vs Muse：接入微信和 Google Drive 前先看运行环境 | ConnectOnion',
    description: '项目群在微信，验收表在 Google Drive。对比 Grok Bot 的云电脑和 Muse Secure VM，了解对话入口、文件权限和本机命令的区别。',
    answer: '要把微信群里定下的交付日期和共享表核对一遍，得先弄清两件事。智能体能打开共享表吗？它能在登录微信的 Mac 上执行命令吗？Grok Bot 和 Muse 的公开介绍里都没列出原生微信连接器。能在手机上跟智能体对话，也不代表它能读手机里的微信。',
    steps: [
      { name: '看共享表由谁打开', text: '据 SpaceXSI 的 [Grok Bot 概述](https://docs.grok.com/grok-bot/overview)，多个 Bot 可以交接任务，共用一台有浏览器、文件系统和终端的云电脑。文档列出了 Google Drive、Slack、Notion 和 Teams。可以从桌面端、手机、Slack 或 X 交代任务。' },
      { name: '看个人应用授权给了谁', text: 'Meta 的 [Muse](https://ai.meta.com/muse/) 是运行在 Muse Secure VM 上的个人智能体，可在 Muse 应用或 WhatsApp 里对话。[Mac 版](https://www.meta.com/help/superintelligence/1126304576638594/)可访问你允许的文件和应用。[发布说明](https://about.fb.com/news/2026/09/introducing-muse-personal-ai-agent/)提到，发邮件或购物前会征得同意。尚未验证 Muse 能否运行终端命令。' },
      { name: '把云端文件和本机记录分开检查', text: '在实际执行命令的电脑上安装 ConnectOnion。Google 授权后，`co gdrive` 可列出、下载和上传文件。最后一行只检查本机微信的读取条件，须在登录微信的 Mac 上运行。' + GROK + WECHAT, code: INSTALL + '\nco auth google\nco gdrive\nco wechat doctor' },
    ],
    faq: [
      ['想接入微信，应该看哪篇？', '按你已有的工具查看 [Grok Bot 本机授权](/zh/guides/grok-bot-wechat)、[Muse 的 Mac 权限](/zh/guides/muse-wechat)或 [Claude Duet 与 Claude Code 的区别](/zh/guides/claude-duet-wechat)。三篇都只讲读取自己的记录。'],
      ['要换成 ConnectOnion 的智能体吗？', '不用。两款产品都独立于 ConnectOnion。企业内部开发和现场交付时，已有智能体只要能执行命令，就可以调用 `co` 连接应用。'],
      ['能按价格或效果选吗？', '这里没有测试速度或准确率。套餐、适用地区和可连接的应用请查两家的最新说明。'],
    ],
    related: [
      ['Muse 应用接入指南', '/zh/guides/muse-integrations'],
      ['Muse 和 WhatsApp', '/zh/guides/muse-whatsapp'],
      ['Grok Bot 如何接入微信', '/zh/guides/grok-bot-wechat'],
      ['Muse 如何接入微信', '/zh/guides/muse-wechat'],
      ['Grok Bot 和 Google Drive', '/zh/guides/grok-bot-google-drive'],
    ],
    keywords: ['Grok Bot vs Muse', 'Muse vs Grok Bot', 'grok bot vs muse', 'Grok Bot Muse 对比'],
    updated: UPDATED,
    checked: CHECKED,
  },
  'grok-bot-wechat': {
    slug: 'grok-bot-wechat',
    title: 'Grok Bot 接入微信，为什么云电脑查不到群聊？',
    seoTitle: 'Grok Bot 接入微信：在 Mac 上查群聊和联系人 | ConnectOnion',
    description: '在 Mac 上允许 Grok Bot 执行本机命令，先检查微信权限和账号风险，再用 co wechat 查群聊。只读，不能在群里自动回复。',
    answer: '想查“项目群里谁确认了排期”，先看 Grok Bot 在哪儿执行命令。它的云电脑读不到你 Mac 上的微信文件。即使把一段群聊粘过去，也不能让它继续查本机记录。' + WECHAT,
    steps: [
      { name: '先核对本机执行权限', text: GROK + ' 在 Settings → Computer → Your computer 查看设置，保留默认的逐次确认。只想在微信群里 @ Bot 派任务的话，这套命令做不到。' },
      { name: '在 Mac 上检查环境', text: '需要 Python 3.11 或更新版本。登录微信 Mac 版，自己打开终端运行诊断。', code: INSTALL + '\nco wechat doctor' },
      { name: '决定是否继续', text: RISK, code: 'co wechat key capture' },
      { name: '按排期关键词找消息，再核对发言人', text: '先从列表确认群名。示例中的 1 是聊天编号，15 分钟内有效，也可以用聊天名称。搜索会跨聊天查找，交给 Bot 总结前先确认范围。' + PRIVACY, code: 'co wechat\nco wechat read 1 --limit 50\nco wechat search 排期\nco wechat contacts --search 小周' },
    ],
    faq: [
      ['Grok Bot 连接微信需要装第三方桥接工具吗？', '[官方概述](https://docs.grok.com/grok-bot/overview)列出了 Slack、Notion、Google Drive、Teams 和自定义工具，没列出微信。这里用本机命令读取，不安装第三方桥接工具。'],
      ['在 Windows 上登录了同一个微信号，能查吗？', '不能。手机和 Windows 都不支持这套命令。'],
      ['查到排期后能直接回复群里吗？', '不能。可以请 Bot 整理待确认的日期，由你核对后自行回复。'],
    ],
    related: [
      ['Grok Bot vs Muse', '/zh/guides/grok-bot-vs-muse'],
      ['让 Codex、Claude Code 读取微信聊天记录', '/zh/guides/claude-code-wechat'],
      ['co wechat 说明', '/cli/wechat'],
    ],
    keywords: ['grok bot 接入微信', 'grok bot 连接微信', 'Grok Bot 微信', 'co wechat'],
    updated: UPDATED,
    checked: CHECKED,
  },
  'muse-wechat': {
    slug: 'muse-wechat',
    title: 'Muse 接入微信，能在群里 @ 它吗？',
    seoTitle: 'Muse 接入微信：Mac 版微信聊天记录怎么查 | ConnectOnion',
    description: '区分在微信里找 Muse 和在 Mac 上查自己的聊天记录。了解 Meta 公布的 Mac 权限、社区技能和 co wechat 的只读限制。',
    answer: '想把 Muse 拉进家长群，让它提醒你哪天交材料？[Meta 的 Muse 介绍](https://ai.meta.com/muse/)列出的对话入口是手机或桌面上的 Muse 应用和 WhatsApp，没列微信。安装 co 也不会让通讯录里多一个 Muse 联系人。',
    steps: [
      { name: '只想找通知，先留在本机', text: WECHAT + ' 例如，可以自己查“回执”，核对截止日期，没必要把孩子的姓名和整段群聊交给模型。它也不能直接读 iPhone 里的记录。' },
      { name: '确认 Mac 能读取微信文件', text: '在已登录微信 Mac 版的电脑上运行以下命令。`doctor` 用来检查还缺哪些权限。', code: INSTALL + '\nco wechat doctor' },
      { name: '了解账号风险后再取密钥', text: RISK, code: 'co wechat key capture' },
      { name: '找回执，核对原消息', text: '先看聊天列表，把 1 换成目标群的编号。记不清是哪个群发的，再用关键词搜索。', code: 'co wechat\nco wechat read 1 --limit 50\nco wechat search 回执' },
    ],
    faq: [
      ['允许 Muse 操作 Mac 后就能读微信吗？', '[Mac 帮助](https://www.meta.com/help/superintelligence/1126304576638594/)列出了文件、信息、备忘录、提醒事项、邮件、日历以及点击和输入操作，没说明终端权限。我们尚未验证 Muse 能运行 `co wechat`。可自己操作，或使用这台 Mac 上有终端权限的 Claude Code、Codex。' + PRIVACY],
      ['搜到的“Muse 微信 link skill”是官方接入方式吗？', '这些社区项目没有列在上述 Meta 页面里，我们没有测试。'],
      ['能让 Muse 在群里确认收到吗？', '不能通过 `co wechat` 回复。需要你自己打开微信确认。'],
    ],
    related: [
      ['Muse 应用接入指南', '/zh/guides/muse-integrations'],
      ['Muse 和 WhatsApp', '/zh/guides/muse-whatsapp'],
      ['Grok Bot vs Muse', '/zh/guides/grok-bot-vs-muse'],
      ['Grok Bot 如何接入微信', '/zh/guides/grok-bot-wechat'],
      ['让 Codex、Claude Code 读取微信聊天记录', '/zh/guides/claude-code-wechat'],
    ],
    keywords: ['muse接入微信', 'muse接入微信教程', 'Muse 微信', 'muse wechat link skill'],
    updated: UPDATED,
    checked: CHECKED,
  },
  'claude-code-codex-handoff': {
    slug: 'claude-code-codex-handoff',
    title: '在 Claude Code 和 Codex 之间交接对话，或分享给同事',
    description: '用 co handoff 把 Codex 对话交给 Claude Code，或反向交接。先核对脱敏预览，再加密发给自己或同事，在项目目录里粘贴一行提示就能继续。',
    seoTitle: 'Codex 和 Claude Code 如何互相导入对话、分享会话 | ConnectOnion',
    answer: '**想在 Claude Code 里接着用 Codex 的对话，先把会话发给自己。** 核对脱敏预览，确认发送后，在同一项目目录里新开 Claude Code 对话，粘贴 `send` 打印的那一行。反过来，从 Claude Code 发出，粘贴到 Codex 即可。`co handoff` 目前是实验功能，即使在同一台电脑上也要经过[加密交接服务](https://handoff.openonion.ai)，暂不支持离线导入。',
    steps: [
      {
        name: '安装技能和命令行工具',
        text: '给智能体安装 [handoff 技能](https://github.com/openonion/handoff)，再更新 ConnectOnion 命令行工具。下面的 pip 命令允许安装预发布版。接收方需要联网，并使用 Codex 或 Claude Code。',
        code: 'npx skills add openonion/handoff\npip install --upgrade --pre connectonion',
      },
      {
        name: '在项目目录里预览会话',
        text: '在原对话里说“把这次讨论交给 bob@example.com，先给我看预览”，也可以在终端按下面的例子发给自己。收件人必填，把 `you@example.com` 换成自己的邮箱或已保存的本人联系人名称。也可以填完整的 `0x` 智能体地址。\n\n要从 Claude Code 发给 Codex，把参数换成 `--agent claude`。省略 `--agent` 时，co 会从当前目录中选取最新的受支持会话。要选旧会话，用 `--session` 指定 ID 或路径。',
        code: 'co handoff send you@example.com "在 Claude Code 里继续写 slugify 测试" --agent codex --lang zh',
      },
      {
        name: '检查脱敏结果，确认后再发送',
        text: '上一条命令只生成预览。核对收件人、自己的原话、AI 回复（长回复可能会截短）、报告、代码位置和附带的改动。需要修改时，加 `--edit` 重新预览。加 `--no-code` 可排除未推送的提交和未提交的改动。报告和通知的语言只支持 `--lang zh` 和 `--lang en`。\n\n确认内容无误后，保持收件人不变，把示例 ID 换成刚核对过的草稿 ID。加上 `--draft <id> --yes` 才会发送。',
        code: 'co handoff send you@example.com --draft ho-1a2b3c4d --yes',
      },
      {
        name: '粘贴提示，接着上次的对话继续',
        text: '复制 `send` 打印的那一行，也可以从通知里复制。在同一目录下用另一个工具新开对话，粘贴这一行。同事接收时，在自己的项目目录里操作。智能体会用提示里的接收码运行 `co handoff accept <code>`，发件人会收到你的智能体地址。\n\n在 Codex 侧栏或 `/resume` 里找 `Handoff from <sender>: <title>`。在 Claude Code 里用 `claude --resume` 查看列表。找不到时，在项目目录里用已接收的交接 ID 运行 `co handoff thread <id> --agent claude` 补写会话。要写入 Codex，改用 `--agent codex`。',
      },
      {
        name: '向发件人提问或交回结果',
        text: '接收方用接收码提问 `co handoff ask <code> "下划线要保留吗？"`，完成后运行 `co handoff done <code> "已补上 slugify 测试"`，可加 `--file result.patch` 附上补丁。发件人用交接 ID 查看进度 `co handoff status <id>`，用 `co handoff answer <id> "保留"` 回复。',
      },
      {
        name: '保护交接链接',
        text: '自动脱敏后仍要检查预览。检测到凭据时，co 会阻止发送。工具调用及其输出留在本机。交接内容在本机加密，但通知是普通邮件。链接里带有密钥，请妥善保管链接和粘贴提示。服务只保留有限时间。用 `co handoff withdraw <id>` 可以提前删除页面并停止领取，已送达的邮件和已下载的副本仍会保留。',
      },
    ],
    faq: [
      ['能在另一台电脑上把 Codex 对话导入 Claude Code 吗？', '可以。先发给自己，再在另一台电脑的项目目录里打开 Claude Code，粘贴提示。发送和接收时都需要联网。'],
      ['怎么把 Claude Code 对话分享给同事？', '把 `co handoff send bob@example.com "检查 slugify 测试" --agent claude` 中的邮箱换成同事的地址。核对预览后向同一地址发送这份草稿。同事在 Codex 或 Claude Code 里粘贴提示就能继续。'],
      ['能把 Claude Code 对话导出为 Markdown 吗？', '目前没有 Markdown 导出命令。可以直接复制预览中的 Markdown 文本，无需发送。'],
    ],
    related: [
      ['co handoff 命令参考', '/cli/handoff'],
    ],
    keywords: ['Codex 导入 Claude Code 对话', 'Claude Code 导出对话给 Codex', 'Claude Code 分享对话', 'Codex 会话迁移', 'co handoff'],
    updated: UPDATED,
    checked: '命令已对照 co 1.9.8a26+rempages.1 的帮助核对。',
  },
  'workbuddy-wechat': {
    slug: 'workbuddy-wechat',
    title: 'WorkBuddy 怎么接入微信、怎么读微信聊天记录：两种用法分清',
    seoTitle: 'WorkBuddy 接入微信与读取微信聊天记录（Mac）| ConnectOnion',
    description: '用 WorkBuddy 微信助理扫码派活，或在 Mac 上查自己的聊天记录。了解本机命令的前提、账号风险，以及 REM 如何整理已授权的聊天。',
    answer:
      '**在微信里给 WorkBuddy 派活**，用桌面版的 Claw（微信助理）扫码连接。我们没有亲自跑过这个流程。扫码后，WorkBuddy 只能看到你发给它的消息。\n\n' +
      '**让 WorkBuddy 读取微信聊天记录**，需要另外的工具。WorkBuddy 本身没有读取个人微信历史的功能。第三方方案多为 Windows 上的 MCP 工具或技能。Mac 上可以用只读的 `co wechat`，前提是 WorkBuddy 能在这台 Mac 上执行命令。我们尚未实测 WorkBuddy 能否调用它。',
    steps: [
      {
        name: '只想在微信里派活？扫码后就可以停在这一步',
        text: '打开 WorkBuddy 桌面版，点左下角头像，进入 Claw 设置，选微信通道，再用微信扫码。[腾讯发布时的教程](https://ithome.com/0/931/431.htm)要求 iOS 版微信 8.0.70 或更新，当时 ClawBot 插件还在逐步开放。',
      },
      {
        name: '安装 ConnectOnion',
        text: '要查历史消息，请先在自己的 Mac 上登录微信 Mac 版。' + WECHAT + ' 它只读这台 Mac 上已有的数据。' + PRIVACY,
        code: 'pip install connectonion',
      },
      {
        name: '在本机终端检查权限',
        text: '首次初始化前先了解 [co init 的设置范围](/cli/init)，它也会设置 REM。打开「系统设置 → 隐私与安全性 → 完全磁盘访问权限」，勾选你用的终端。用 `doctor` 检查权限和密钥。',
        code: 'co init\nco skills link\nco wechat doctor',
      },
      {
        name: '缺少密钥时，先评估账号风险',
        text: RISK + ' 确认后，用手机扫码登录临时副本。从手机迁移聊天记录后，可能需要重新取密钥。',
        code: 'co wechat key capture',
      },
      {
        name: '先自己核对群名和消息范围',
        text: '逐条运行。先列出最近的会话，把第二条里的 1 换成目标群的编号（15 分钟内有效），读取最近 50 条消息。最后一条会跨会话搜索“合同”，只想看这个群就跳过。',
        code: 'co wechat\nco wechat read 1 --limit 50\nco wechat search 合同',
      },
      {
        name: '让 WorkBuddy 总结微信群聊',
        text: '如果 WorkBuddy 能在这台 Mac 上运行命令，可以这样问：“只读合同评审群最近 50 条消息，列出已确认的修改、负责人和截止日期。每项附消息时间，没说清的标为待确认。” 如果不能运行命令，自己在终端查看结果，只分享获准使用且已脱敏的片段。',
      },
      {
        name: 'REM × 微信',
        text: '想日后按联系人查到决定的来龙去脉，可以用实验性的 [REM](https://rem.openonion.ai/zh/)（`co rem`）。它把微信作为来源，为联系人建人物页，夜间或按需读取已授权的聊天，写成本地笔记，保留可追溯的消息出处。群聊只包括你明确选择并批准的群。它只能读已同步到这台 Mac 的消息。\n\n先查看来源。只有微信已获授权时，再用第二条预览待处理的消息元数据。预览不读正文、不调用模型，也不写笔记。',
        code: 'co rem sources\nco rem collect --source wechat --dry-run',
      },
      {
        name: '按需更新笔记',
        text: '确认授权范围后，可手动运行一晚的任务。这会处理各个已授权来源，调用配置的模型并保存笔记。',
        code: 'co rem catchup --nights 1',
      },
    ],
    faq: [
      ['来源列表里有微信，为什么添加时找不到？', 'REM 命令随版本变化。我们核对的 `co rem sources --help` 列出了微信，但 `co rem sources add --help` 没有列出微信。请以本机版本支持的来源和授权选项为准。'],
      ['为什么找不到手机上的消息？', '先在微信 Mac 版确认消息已经同步。迁移后若仍有缺失，查看 [微信 CLI 说明](/cli/wechat)，检查是否有新数据库缺少密钥。'],
    ],
    related: [
      ['微信接入 AI 的几种方式', '/zh/guides/wechat-ai-agent'],
      ['让 Codex、Claude Code 读取微信聊天记录', '/zh/guides/claude-code-wechat'],
      ['REM 命令参考', '/cli/rem'],
      ['微信群待办实战案例', '/zh/guides/case-studies'],
    ],
    keywords: ['WorkBuddy 微信', 'WorkBuddy 接入微信', 'WorkBuddy 读取微信', 'WorkBuddy 微信聊天记录', 'WorkBuddy 总结微信群聊'],
    updated: UPDATED,
    checked: '命令已对照 ConnectOnion 文档和 REM 帮助核对。未实测 WorkBuddy 扫码连接或调用本机命令。',
  },
  'claude-duet-wechat': {
    slug: 'claude-duet-wechat',
    title: 'Claude Duet 接入微信，什么时候要用 Claude Code？',
    seoTitle: 'Claude Duet 接入微信：在 Mac 上整理群聊待办 | ConnectOnion',
    description: 'Duet 的云电脑无法直接查本机微信。用 Mac 终端或 Claude Code 核对群聊待办，了解账号风险和只读范围。',
    answer: '把业主群的报修记录整理成待办，关键是能在登录微信的 Mac 上执行命令。Claude Code 有本机终端可用。我们尚未验证 Claude Duet 能否直接调用 `co wechat`。即使 Duet 能启动 Claude Code 会话，也得看命令最终在哪台电脑上运行。',
    steps: [
      { name: '先选出允许整理的聊天', text: WECHAT + ' 住户电话、门牌号等信息不需要出现在维修清单里。' + PRIVACY },
      { name: '在登录微信的 Mac 上自查', text: 'Duet 的云电脑看不到这台 Mac 上的聊天。可自己运行下面的命令，或用[本机的 Claude Code](/zh/guides/claude-code-wechat)。', code: INSTALL + '\nco wechat doctor' },
      { name: '确认风险，再查报修消息', text: RISK + ' 查到目标群后，把 1 换成对应编号。可以请 Claude Code 按“故障、是否已处理、待确认事项”整理，群里没说的就留空。', code: 'co wechat key capture\nco wechat\nco wechat read 1 --limit 50\nco wechat search 报修\nco wechat contacts' },
    ],
    faq: [
      ['Duet 能用 Slack，为什么找不到微信？', '[产品介绍](https://claude.com/product/claude-duet)提到邮件、日历、聊天、文件和网页浏览。[入门指南](https://support.claude.com/en/articles/17631495-get-started-with-claude-duet)列出了 Gmail、Google 日历、Google Drive 和 Slack 等连接器，没列微信。'],
      ['给 Duet 开放 Mac 文件夹就够了吗？', '应用和文件夹权限不能证明它能运行终端命令。还需要在 Mac 上检查微信读取条件，Windows 不支持。'],
      ['可以把待办发回业主群吗？', '这套命令只读。请核对内容后自己发。'],
    ],
    related: [
      ['让 Codex、Claude Code 读取微信聊天记录', '/zh/guides/claude-code-wechat'],
      ['Grok Bot 如何接入微信', '/zh/guides/grok-bot-wechat'],
      ['Muse 如何接入微信', '/zh/guides/muse-wechat'],
    ],
    keywords: ['Claude Duet 接入微信', 'Claude Duet 微信', 'co wechat'],
    updated: UPDATED,
    checked: CHECKED,
  },
  'grok-bot-google-drive': {
    slug: 'grok-bot-google-drive',
    title: 'Grok Bot 连接 Google Drive，怎么把验收资料下载到本机？',
    seoTitle: 'Grok Bot 连接 Google Drive：命令行下载和上传文件 | ConnectOnion',
    description: '用 co gdrive 按文件名找验收资料，核对下载目录、表格导出范围和上传结果，避免漏掉工作表或重复上传。',
    answer: '海外团队把验收表放在 Google Drive，想让 Grok Bot 对照本地测试结果，先确认两份文件能放在同一台电脑上。[Grok Bot 自带的连接器](https://docs.grok.com/grok-bot/overview)支持 Google Drive。要明确指定下载目录，可以在目标电脑上用 `co gdrive`。' + GROK,
    steps: [
      { name: '先看验收表有几个工作表', text: 'Google 表格只导出第一张工作表，格式为 CSV。如果缺陷清单在第二张，下载后就看不到。Google 文档导出为 Markdown，幻灯片和绘图导出为 PDF，普通文件保留原格式。' },
      { name: '在存放测试结果的电脑上授权', text: '智能体需要能在这里执行命令。旧授权没包含云端硬盘时，请重新运行 `co auth google`，刷新令牌不会增加权限。', code: INSTALL + '\nco auth google' },
      { name: '用文件名定位，再按列表下载', text: '搜索匹配文件名中单词的开头，不查正文。把 `<listing-id>` 换成搜索结果上方的列表 ID，核对第 1 行再下载。也可直接用完整文件 ID。本地已有同名文件时不会覆盖。', code: 'co gdrive\nco gdrive search "验收清单"\nco gdrive get 1 --listing <listing-id> --to ./notes/' },
      { name: '检查报告后再上传', text: '`put` 把报告上传到云端硬盘根目录并输出链接。收不到响应时，先用 `co gdrive` 查文件是否已经出现，以免传两份。', code: 'co gdrive put report.pdf --name "联调验收报告.pdf"' },
    ],
    faq: [
      ['下载成功，为什么 Bot 还答不出验收结论？', '传输直接写入磁盘，不受模型上下文长度限制。Bot 看到的是命令输出，还需要打开本地文件才能分析内容。'],
      ['大文件上传中断，能从断点续传吗？', '[命令文档](/cli/gdrive)只说明普通文件支持断点续传下载。没有说明 `put` 支持分片重试或续传上传。'],
    ],
    related: [
      ['把 Google Drive 接入 Claude Code 或 Codex', '/zh/guides/claude-code-google-drive'],
      ['co gdrive 说明', '/cli/gdrive'],
      ['Grok Bot vs Muse', '/zh/guides/grok-bot-vs-muse'],
    ],
    keywords: ['Grok Bot Google Drive', 'Grok Bot 云端硬盘', 'co gdrive', 'Google Drive 命令行'],
    updated: UPDATED,
    checked: CHECKED,
  },
  'send-outlook-email-cli': {
    slug: 'send-outlook-email-cli',
    title: '命令行发送 Outlook 邮件，怎么先给同事审稿？',
    seoTitle: '命令行发送 Outlook 邮件：存草稿、定时发送和回复 | ConnectOnion',
    description: '让智能体先把割接通知存入 Outlook 草稿箱，人工核对收件人和时间后再发送。附取消定时邮件和回复原邮件的命令。',
    answer: '运维要发割接通知，时间还在等业务方确认。此时请智能体只生成带 `--draft` 的命令，先给你看。`co outlook send` 用当前登录的账号发信，不加 `--draft` 或 `--at` 就会立即发出。',
    steps: [
      { name: '只申请这次需要的权限', text: '`--core` 申请邮件、日历、联系人和人脉权限，完整登录还包括 OneNote、OneDrive、Teams 和 To Do。发送草稿和定时邮件需要 Mail.ReadWrite。', code: INSTALL + '\nco auth microsoft --core' },
      { name: '把割接通知放进草稿箱', text: '依次填收件人、主题和正文。`--draft` 保存后会打印链接。打开核对时间、影响范围和收件人，再列出草稿。', code: 'co outlook send ops@example.com "割接通知" "具体时段待确认。" --draft\nco outlook drafts' },
      { name: '按审批结果处理草稿', text: '以下命令按需选一条。编号取自草稿列表。发送时采用 Outlook 里最新的正文。要两小时后送出，可在 `send-draft 1` 后加 `--at +2h`。', code: 'co outlook send-draft 1\nco outlook delete-draft 2' },
      { name: '安排提醒，改期时取消', text: '`--at` 可填相对时间或 UTC 的 ISO 时间，不能和 `--draft` 同用。后两行用于改期时查询和取消，取消前先核对待发列表编号。', code: 'co outlook send ops@example.com "割接提醒" "请提前保存工作。" --at +30m\nco outlook scheduled\nco outlook cancel 1' },
      { name: '在原邮件里确认恢复', text: '从 `inbox` 或 `search` 取同一份结果的行号和列表 ID，替换 `<listing-id>`。第一种立即回复，第二种只留草稿。加 `--all` 会回复原来的所有收件人和抄送人。', code: 'co outlook inbox\nco outlook reply 3 "服务已恢复。" --listing <listing-id>\nco outlook reply 3 "恢复时间待核实。" --listing <listing-id> --draft' },
      { name: '已确认的通知可以直接发送', text: '下面是两个立即发信的示例。`--cc` 和 `--bcc` 用逗号分隔多个地址。`--attach` 可以重复，按 [Outlook 命令说明](/cli/outlook)，Graph 的附件合计上限约为 3 MB。', code: 'co outlook send ops@example.com "割接完成" "各项检查已通过。"\nco outlook send ops@example.com "割接报告" "详见附件。" --attach report.pdf' },
    ],
    faq: [
      ['正文已经写在文件里，怎么发？', '正文位置用 `-` 从标准输入读取。例如 `co outlook send ops@example.com "割接报告" - < body.txt` 会立即发送。'],
      ['智能体能不能只写不发？', '让它只运行带 `--draft` 的命令。不要批准直接发送或定时发送的命令。'],
      ['个人 Outlook.com 账号可以吗？', '可以发邮件。安排 Teams 会议需要工作或学校账号，详见 [Outlook 教程](/zh/guides/claude-code-outlook)。'],
    ],
    related: [
      ['把 Outlook 接入 Claude Code 或 Codex', '/zh/guides/claude-code-outlook'],
      ['co outlook 说明', '/cli/outlook'],
    ],
    keywords: ['命令行发送 Outlook 邮件', 'co outlook send', 'Outlook 命令行', 'AI 发送 Outlook', 'Outlook 草稿'],
    updated: UPDATED,
    checked: '命令已按 Outlook 文档核对，未实际发送邮件。',
  },
  'grok-bot-gmail': {
    slug: 'grok-bot-gmail',
    title: 'Grok Bot 接入 Gmail，怎么只查询盘、先不回信？',
    seoTitle: 'Grok Bot 接入 Gmail：筛选未读邮件和审核草稿 | ConnectOnion',
    description: '外贸邮箱交接时，用 co gmail 查近期询盘，保留未读状态。核对报价草稿后再决定是否发送。',
    answer: '早班接手海外询盘，希望同事打开 Gmail 时仍能看到未读标记。用 `co gmail read` 读信默认保留未读状态。可以先让 Grok Bot 列出需要补充的规格和交期，报价由你确认后再发。',
    steps: [
      { name: '先说清楚哪些命令可以执行', text: '可以这样交代：“用 `co gmail inbox --unread` 找询盘，按客户、型号、待确认事项整理。不要加 `--mark-read`，也不要发送。”保留逐条确认。`co gmail send` 会立即发信。' },
      { name: '核对工作邮箱授权', text: '在实际运行命令的电脑上通过 OpenOnion 的 Google 应用授权，不必创建 Google Cloud 项目。凭据留在这台电脑，云电脑不会沿用笔记本的登录。' + GROK, code: INSTALL + '\nco auth google' },
      { name: '先查未读，再核对同一客户的来信', text: '将 `<listing-id>` 换成未读列表上方的 ID。最后一行另查这位客户最近一周的来信，搜索结果有自己的列表 ID。', code: 'co gmail inbox --unread\nco gmail read 1 --listing <listing-id>\nco gmail search "from:buyer@example.com newer_than:7d"' },
      { name: '把缺少的规格写进草稿', text: '替换草稿 ID，检查收件人、正文和报价。先停在审核这一步。', code: 'co gmail draft create buyer@example.com "打样规格确认" "请确认样品尺寸和收货城市。"\nco gmail draft review <draft-id> --json' },
      { name: '确认可以对外发送后再运行', text: '用审核返回的令牌替换 `<review-token>`，也可以在终端交互确认。', code: 'co gmail draft send <draft-id> --confirm <review-token> --json' },
    ],
    faq: [
      ['Grok Bot 已经连接 Gmail，还要用 co 吗？', '看你的工作方式。[Grok Bot 自带的 Gmail 应用](https://docs.grok.com/grok-bot/computer-and-apps)一次连接一个邮箱，可搜索、阅读、起草、发送和打标签。需要从终端按上面的步骤审核时，再单独授权 `co gmail`。'],
      ['同事还要跟进，怎样避免把信标成已读？', '保持 `read` 的默认行为。只有加上 `--mark-read` 才会改为已读。'],
    ],
    related: [
      ['让 Codex、Claude Code 读取和处理邮件', '/zh/guides/claude-code-gmail'],
      ['co gmail 说明', '/cli/gmail'],
    ],
    keywords: ['Grok Bot 接入 Gmail', 'grok bot gmail', 'Grok Bot Gmail', 'co gmail'],
    updated: UPDATED,
    checked: CHECKED,
  },
  'grok-bot-feishu': {
    slug: 'grok-bot-feishu',
    title: 'Grok Bot 接入飞书，群里 @ 机器人没反应怎么办？',
    seoTitle: 'Grok Bot 接入飞书或 Lark：排查机器人收消息和回复 | ConnectOnion',
    description: '从企业账号、群成员和监听进程排查飞书机器人收不到消息的问题。用 co feishu 手动回一条，再决定是否交给脚本处理。',
    answer: '群里 @ 了值班机器人，先确认它加进了哪个群、哪台电脑在监听。扫码创建机器人不会自动把群消息交给 Grok Bot。[Grok Bot 概述](https://docs.grok.com/grok-bot/overview)和[应用列表](https://docs.grok.com/grok-bot/computer-and-apps)没有列出飞书或 Lark 原生连接器。这里用 ConnectOnion 收发机器人消息。',
    steps: [
      { name: '已有值班机器人，别重复创建', text: '已有应用时把下面的授权行改为 `co auth feishu --app-id cli_…`，填现有应用 ID。直接扫码会在自己的企业里新建应用。用飞书或 Lark 扫码，确认选对企业。', code: INSTALL + '\nco auth feishu\nco feishu check' },
      { name: '海外团队先核对 Lark 凭据', text: '国际版用 `co lark`，操作相同，单独使用 `LARK_APP_ID` 和 `LARK_APP_SECRET`。下面示例分别用于检查和收取消息，收取前需启动对应的监听。', code: 'co lark check\nco lark receive' },
      { name: '在能保持唤醒的机器上监听', text: '监听从本机向外连接，无需公网地址。要交给 Grok Bot，必须让它能在装好 co、完成机器人授权且能持续监听的电脑上执行命令。云电脑也得单独配置。', code: 'co feishu listen' },
      { name: '先私信，再进群测试', text: '先私信机器人“值班测试”。另开终端接收一行 JSON，用里面的 `id` 替换 `<message-id>`。私信通了，再把同一个机器人拉进群并 @ 它测试。', code: 'co feishu receive\nco feishu reply <message-id> "收到，正在核对值班表。"' },
      { name: '限制脚本能做的事', text: '准备好自己的 `answer.sh` 后，先只处理一条。命令会把脚本输出发回去。任何能给机器人发消息的人都能触发脚本，只授予这些人本来就有的权限。', code: 'co feishu consume --once -- ./answer.sh' },
    ],
    faq: [
      ['合上笔记本就收不到消息了？', '如果电脑休眠或关机，监听就会中断。请检查实际运行监听的机器。'],
      ['接入飞书后能改值班表、查审批吗？', '不能。这组命令只处理机器人消息，不能读写飞书文档、表格、日历或审批。'],
      ['机器人发错群能撤回吗？', '飞书和 Lark 命令都不支持编辑、删除或表情回应。回复前请核对消息 ID。'],
    ],
    related: [
      ['Codex、Claude Code 怎么接入飞书', '/zh/guides/claude-code-feishu'],
      ['co feishu 说明', '/cli/feishu'],
      ['Grok Bot 如何接入 Gmail', '/zh/guides/grok-bot-gmail'],
    ],
    keywords: ['Grok Bot 接入飞书', 'Grok Bot Lark', 'co feishu', 'co lark', '飞书机器人'],
    updated: UPDATED,
    checked: CHECKED,
  },
  'mistral-models': {
    slug: 'mistral-models',
    title: 'ConnectOnion 怎么接入 Mistral 模型？',
    seoTitle: 'ConnectOnion 使用 Mistral 模型：密钥和模型名怎么填',
    description: '用一条中文报修记录试跑 Python Agent，核对 MISTRAL_API_KEY 和 mistral/ 前缀。Mistral 暂不支持 co/ 托管密钥。',
    answer: '假设你在做工单分类，想先试试 Mistral 能否把“打印机卡纸”归到办公设备。准备一条虚构的报修记录就够了，暂时不用接入微信或邮箱。按[模型文档](/models)，Mistral 使用兼容 OpenAI 的接口，需要自己的密钥。',
    steps: [
      { name: '先核对密钥和前缀', text: '密钥放在 `MISTRAL_API_KEY`，模型名以 `mistral/` 开头。这里不能用 `co/` 托管密钥。替换示例中的省略号，别把密钥提交到仓库。', code: 'pip install connectonion\nexport MISTRAL_API_KEY="..."' },
      { name: '用中文工单试跑', text: '在同一终端运行 Python 示例。`model=` 决定由哪个模型处理这条记录。', lang: 'python', code: 'from connectonion import Agent\n\nagent = Agent("assistant", model="mistral/mistral-large-latest")\nprint(agent.input("打印机卡纸。请从办公设备和网络故障中选一类。"))' },
      { name: '换模型时保留同一条工单', text: '将模型名替换成 `mistral/mistral-small-latest` 或 `mistral/mistral-medium-latest`，用相同输入检查分类结果。' },
    ],
    faq: [
      ['为什么命令列表里找不到 co mistral？', 'Mistral 是模型提供方，在 Python 里设置 `model=` 即可，没有对应的应用命令。'],
      ['能直接从邮箱或共享文件取工单吗？', '模型密钥不授予应用权限。取邮件和文件还要分别配置 [`co gmail`](/zh/guides/claude-code-gmail) 和 [`co gdrive`](/zh/guides/claude-code-google-drive)。'],
    ],
    related: [
      ['模型', '/models'],
      ['使用 OpenRouter 模型', '/zh/guides/openrouter-models'],
    ],
    keywords: ['ConnectOnion Mistral', 'mistral/mistral-large-latest', 'MISTRAL_API_KEY', '使用 Mistral 模型'],
    updated: UPDATED,
    checked: '模型名和 MISTRAL_API_KEY 已按模型文档核对，未调用 Mistral API。',
  },
  'openrouter-models': {
    slug: 'openrouter-models',
    title: 'ConnectOnion 接入 OpenRouter，模型名怎么写？',
    seoTitle: 'ConnectOnion 使用 OpenRouter 模型：前缀、密钥和来源标注',
    description: '拆解 openrouter/openai/gpt-4o-mini 的写法，用中文周报示例验证配置，区分必填的 API 密钥和可选的应用标注。',
    answer: '做周报工具时，从 OpenRouter 复制了 `openai/gpt-4o-mini`，填进 ConnectOnion 还要在最前面加 `openrouter/`。保留中间的 `openai/`，它是模型 ID 的一部分。完整写法见[模型文档](/models)。',
    steps: [
      { name: '把配置分成必填和选填', text: '先装包，设置自己的 `OPENROUTER_API_KEY`。后两行用于标注应用来源和名称，个人脚本可以省略。不要把真实密钥提交到仓库。', code: 'pip install connectonion\nexport OPENROUTER_API_KEY="sk-or-..."\nexport OPENROUTER_HTTP_REFERER="https://weekly.example"\nexport OPENROUTER_X_TITLE="项目周报"' },
      { name: '先用一段虚构的周报检查输出', text: 'ConnectOnion 通过兼容 OpenAI 的接口调用模型。先直接提供文字，方便单独检查模型配置。', lang: 'python', code: 'from connectonion import Agent\n\nagent = Agent("assistant", model="openrouter/openai/gpt-4o-mini")\nprint(agent.input("本周完成对账，下周补齐退款测试。请按已完成和待办分两行。"))' },
    ],
    faq: [
      ['换模型要改哪一段？', '保留 `openrouter/`，后面改成 OpenRouter 列出的完整模型 ID。'],
      ['要在终端运行 co openrouter 登录吗？', '没有这条命令。用环境变量提供密钥，在 Python 的 `model=` 参数里选择模型。'],
      ['周报能自动从微信、Gmail 或云端硬盘取材吗？', '模型配置不包含应用授权。读取资料还要单独配置对应的 `co` 命令。'],
    ],
    related: [
      ['模型', '/models'],
      ['使用 Mistral 模型', '/zh/guides/mistral-models'],
    ],
    keywords: ['ConnectOnion OpenRouter', 'openrouter/openai/gpt-4o-mini', 'OPENROUTER_API_KEY', '使用 OpenRouter 模型'],
    updated: UPDATED,
    checked: 'openrouter/ 前缀、OPENROUTER_API_KEY 和可选标注变量已按模型文档核对，未调用 OpenRouter。',
  },
  'claude-code-linear': {
    slug: 'claude-code-linear',
    title: 'Linear 接入 Claude Code 或 Codex，怎么避免重复提单？',
    seoTitle: 'Linear 接入 Claude Code 和 Codex：查重、预览和建单 | ConnectOnion',
    description: '群里反馈扫码登录反复跳转，先用 co linear 查已有工单，再预览新单。了解个人密钥、通知和 --yes 的作用。',
    answer: '测试群里几个人都说“扫码后又回到登录页”。先让 Claude Code 或 Codex 查 Linear，找到旧单就读评论、查代码，找不到再预览新单。创建、更新和评论都要加 `--yes` 才会提交，署名是创建密钥的成员。',
    steps: [
      { name: '先决定用谁的身份提单', text: '要单独署名，需用另一个 Linear 成员的密钥。在 Linear 打开 Settings → Security & access → Personal API keys，创建个人密钥。`--secret` 会加密保存。', code: SKILLS + '\nco env set LINEAR_API_KEY lin_api_... --secret\nco linear check' },
      { name: '查自己的待办，再查相同症状', text: '个人列表默认不显示已完成的工单，指定状态才会列出。用关键词查重，有编号就直接看详情和评论。', code: 'co linear issues --mine\nco linear search "扫码登录"\nco linear issue ENG-123' },
      { name: '已有工单就先写评论草稿', text: '在仓库里告诉智能体：“读 ENG-123 的评论，检查扫码回调逻辑。把复现步骤和可疑代码位置写成评论，给我看预览。”提交后，订阅者会像在 Linear 里直接操作时一样收到通知。' },
      { name: '没有对应工单再建单', text: '先运行第一行，检查团队、标签和优先级。团队、标签或人名填错时会列出可选值。确认后再运行第二行。', code: 'co linear create "扫码登录后反复跳回登录页" --team ENG --label bug --priority high\nco linear create "扫码登录后反复跳回登录页" --team ENG --label bug --priority high --yes' },
    ],
    faq: [
      ['修复后怎么关单？', '先用 `co linear states --team ENG` 查看团队状态名。确认有 Done 后，可用 `co linear update ENG-123 --state Done --yes` 提交。'],
      ['换到 Codex 要重配 MCP 吗？', '这套命令不依赖 MCP。Claude Code、Codex、脚本和定时任务都可以调用同一条命令。MCP 服务则要在各客户端配置，见 [CLI 与 MCP](/zh/guides/cli-vs-mcp)。'],
    ],
    related: [
      ['co linear 说明', '/cli/linear'],
      ['把 Outlook 接入 Claude Code 或 Codex', '/zh/guides/claude-code-outlook'],
    ],
    keywords: ['Linear 接入 Claude Code', 'Codex Linear', 'Linear 命令行', '创建 Linear 问题'],
    updated: UPDATED,
    checked: '命令已按 ConnectOnion 的 linear 文档核对。',
  },
  'claude-code-microsoft-teams': {
    slug: 'claude-code-microsoft-teams',
    title: 'Teams 接入 Claude Code 或 Codex，能读会议聊天吗？',
    seoTitle: 'Microsoft Teams 接入 Claude Code 和 Codex：读会议聊天、预览回复 | ConnectOnion',
    description: '用工作或学校账号查 Teams 未读聊天，整理跨时区交接问题。能读会议聊天，频道只能列出名称。',
    answer: '海外同事说“昨晚发在 Teams 里了”，先问清是会议聊天还是频道帖子。`co teams` 能读一对一、群组和会议聊天。频道只能列名称，不能读帖子。回复时对方看到的是你的名字。',
    steps: [
      { name: '确认用的是公司或学校账号', text: '个人 Microsoft 账号不能用。完整授权才包含 Teams，不要加 `--core`。`check` 会显示账号类型和权限，权限不足时可能需要管理员批准。', code: SKILLS + '\nco auth microsoft\nco teams check' },
      { name: '找出夜间交接里还没回答的问题', text: '先看最近一周有活动的未读聊天，核对会议名称，再把 1 换成目标编号。消息从旧到新排列。请智能体按“已确认、等我回复”分类，先别发送。', code: 'co teams chats --unread --since 7d\nco teams read 1 --limit 50' },
      { name: '核对同名会议，避免回错群', text: '第一行只预览。检查聊天名称和正文，确认目标无误再执行带 `--yes` 的一行。', code: 'co teams send 1 "上海这边已完成回归测试。"\nco teams send 1 "上海这边已完成回归测试。" --yes' },
    ],
    faq: [
      ['能看到频道名称，为什么打不开帖子？', '按 [Teams 命令说明](/cli/teams)，读取频道消息需要租户管理员批准，`co teams channels` 只列出名称。'],
      ['能像飞书机器人一样监听吗？', '不能。它以当前账号的身份操作，不监听新消息。'],
      ['要约下一次交接会呢？', '用 `co outlook calendar teams` 创建 Teams 会议，见 [Outlook 教程](/zh/guides/claude-code-outlook)。'],
    ],
    related: [
      ['co teams 说明', '/cli/teams'],
      ['把 Outlook 接入 Claude Code 或 Codex', '/zh/guides/claude-code-outlook'],
    ],
    keywords: ['Teams 接入 Claude Code', 'Codex Teams', 'Microsoft Teams 命令行', '阅读 Teams 聊天'],
    updated: UPDATED,
    checked: '命令已按 ConnectOnion 的 teams 文档核对。',
  },
  'claude-code-onenote': {
    slug: 'claude-code-onenote',
    title: 'OneNote 接入 Claude Code 或 Codex，怎么整理评审纪要？',
    seoTitle: 'OneNote 接入 Claude Code 和 Codex：按分区读笔记、新建纪要 | ConnectOnion',
    description: '定位 OneNote 笔记本和分区，提取评审记录的文字，另建待办页。了解附件、页面搜索和写入确认的限制。',
    answer: '想从“需求评审”分区整理一页待办，先告诉智能体笔记本和分区名。`co onenote` 不能全文搜索，也不会改写原来的纪要。它可以列出分区、读取页面文字，再把整理结果存成新页。',
    steps: [
      { name: '先确认原始记录是文字还是截图', text: '如果结论全在白板照片里，读页面只会拿到图片名称。附件也一样，不会下载。可以要求智能体把这类页面标成“待人工核对”。' },
      { name: '用存放笔记的账号登录', text: '个人和工作账号都支持。完整授权包含 OneNote，`--core` 不包含。旧授权缺少权限时重新执行 `co auth microsoft`。', code: SKILLS + '\nco auth microsoft' },
      { name: '分清分区编号和页面编号', text: '分区在所有笔记本中统一编号，15 分钟内有效。示例先列第 2 个分区里的页面，再读其中第 1 页。按实际列表替换两个编号。', code: 'co onenote ls\nco onenote pages 2\nco onenote read 1' },
      { name: '把遗留问题单独存一页', text: '请智能体只摘录已明确的待办，没定负责人的留空。用分区编号创建时，终端会显示笔记本和分区，请核对后确认。', code: 'co onenote create 2 "需求评审待办" "确认退款到账提醒的文案。"' },
    ],
    faq: [
      ['智能体卡在确认提示怎么办？', '智能体无法回答交互提问。用 `co onenote ls --ids` 找到分区 ID，人工核对后改用 ID 创建，就会跳过提问。'],
      ['创建时超时，要重跑吗？', '先回到目标分区查有没有同名新页。请求超时也可能已经成功，直接重跑容易重复。'],
    ],
    related: [
      ['co onenote 说明', '/cli/onenote'],
      ['把 Outlook 接入 Claude Code 或 Codex', '/zh/guides/claude-code-outlook'],
      ['把 Obsidian 接入 Claude Code 或 Codex', '/zh/guides/claude-code-obsidian'],
    ],
    keywords: ['OneNote 接入 Claude Code', 'Codex OneNote', 'OneNote 命令行', '阅读 OneNote'],
    updated: UPDATED,
    checked: '命令已按 ConnectOnion 的 onenote 文档核对。',
  },
}

export function getZhSearchGuide(slug: string): Guide {
  const g = GUIDES_ZH_SEARCH[slug]
  if (!g) throw new Error(`Unknown Chinese search guide: ${slug}`)
  return g
}
