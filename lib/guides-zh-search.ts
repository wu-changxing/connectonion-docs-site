import { MUSE_GUIDES_ZH } from './guides-muse'
import type { Guide } from './guides'

/**
 * Chinese pages for the search guides in lib/guides-search.ts, plus Chinese
 * translations of Linear, Teams and OneNote. Commands match the English pages
 * and public/cli. Do not add a command that those sources do not show.
 */

const UPDATED = '2026-12-23'
const INSTALL = 'pip install connectonion\nco init'
const CHECKED =
  '命令已对照本站 public/cli 与模型文档核对。Grok Bot、Muse、Claude Duet 的说明来自它们的公开页面。写这些页时没有用这些智能体实际跑过 co。'
const WECHAT =
  '`co wechat` 从终端读取你自己的微信 Mac 版聊天：列出、阅读、搜索、查联系人。它只读，不能发送、回复或删除，而且只支持 macOS。'

export const GUIDES_ZH_SEARCH: Record<string, Guide> = {
  ...MUSE_GUIDES_ZH,
  'grok-bot-vs-muse': {
    slug: 'grok-bot-vs-muse',
    title: 'Grok Bot 和 Muse 有什么不同',
    seoTitle: 'Grok Bot vs Muse：两者定位和怎么读应用 | ConnectOnion',
    description: '按各自公开文档比较 Grok Bot 和 Muse：谁做的、在哪里对话、工作在哪台电脑上。两者都不是 ConnectOnion。能运行命令时，可以用同一套 CLI 读应用。',
    answer:
      'Grok Bot 和 Muse 是两个不同的产品，都不是 ConnectOnion。Grok Bot 的文档把它写成主动干活的队友：多个 Bot 共用一台带浏览器、文件系统和终端的云电脑，你可以在桌面、手机、Slack 或 X 上跟它们说话。Meta 的 Muse 页面把它写成个人智能体，运行在 Muse Secure VM 上，可以在 Muse 应用或 WhatsApp 里对话。这一页不排名，也不写价格。实际能共用的一点是：只要智能体能运行终端命令，就可以用同一套 ConnectOnion CLI，在 Mac 上读取微信这类应用。',
    steps: [
      { name: '先看各自的公开文档', text: 'Grok Bot 的[概述](https://docs.grok.com/grok-bot/overview)写了 Bot 之间交接、共用云电脑，以及桌面、手机、Slack、X。同一页把 Slack、Notion、Google Drive、Teams 列为常用连接。Muse 的[产品页](https://ai.meta.com/muse/)和 Meta 的[发布说明](https://about.fb.com/news/2026/09/introducing-muse-personal-ai-agent/)写的是个人智能体，发邮件或购买前会先征求同意。定位以这些页面为准。' },
      { name: '把问题分开', text: '| 问题 | 公开页面怎么写 |\n| --- | --- |\n| 谁做的 | Grok Bot：SpaceXSI 的公开文档。Muse：Meta。 |\n| 在哪里对话 | Grok Bot：桌面、手机、Slack、X。Muse：Muse 应用或 WhatsApp。 |\n| 工作在哪 | Grok Bot：多个 Bot 共用云电脑。只有你允许时，才会在你自己的电脑上运行命令。Muse：Secure VM；Mac 应用可使用你允许的文件和应用。 |\n| 有没有写明微信连接器 | 我们在上述页面没有看到微信。Muse 写的是 WhatsApp。 |\n\n套餐和地区会变，以厂商当前页面为准。' },
      { name: '这一页不声称什么', text: '不比较谁更快、更便宜或更准，也不写用户数。不把 Grok Bot、Muse、Dots、Claude 或 Hermes 说成 ConnectOnion 的产品。ConnectOnion 是把智能体接到应用的 CLI，用于企业内部开发和 FDE。' },
      { name: '能运行命令时，用同一套 CLI', text: '在将要运行命令的那台机器上安装。`co gdrive` 列出、下载、上传云端硬盘文件。`co wechat` 不同：它读的是那台 Mac 上的微信，而且智能体必须被允许在那台 Mac 上运行命令。' + WECHAT, code: INSTALL + '\nco auth google\nco gdrive\nco wechat doctor' },
      { name: '如果要读微信记录', text: '按你用的智能体看对应页面：[Grok Bot 和微信](/zh/guides/grok-bot-wechat)、[Muse 和微信](/zh/guides/muse-wechat)、[Claude Duet 和微信](/zh/guides/claude-duet-wechat)。`co wechat` 只负责读取自己的聊天。' },
    ],
    faq: [
      ['这是 ConnectOnion 和它们的产品对比吗？', '不是。Grok Bot 和 Muse 属于各自的厂商。ConnectOnion 是 `co` 命令行。'],
      ['该选哪一个？', '按你要做的事和厂商当前文档来选。这一页不打分。'],
      ['两者都能读微信吗？', '只有只读这一种，而且要能在已登录微信 Mac 版的那台 Mac 上运行 `co wechat`。云电脑上看不到这些本地文件。'],
      ['有价格或跑分吗？', '没有。价格以厂商页面为准。'],
    ],
    related: [
      ['Muse 应用接入指南', '/zh/guides/muse-integrations'],
      ['Muse 和 WhatsApp', '/zh/guides/muse-whatsapp'],
      ['English version', '/guides/grok-bot-vs-muse'],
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
    title: 'Grok Bot 如何接入微信',
    seoTitle: 'Grok Bot 接入微信：在 Mac 上读取聊天记录 | ConnectOnion',
    description: 'Grok Bot 的公开文档没有微信连接器。在 Mac 上，co wechat 可以列出、阅读和搜索你自己的微信聊天。只读，不能发送、回复或删除。',
    answer:
      'Grok Bot 的公开文档没有列出微信连接器。现在能做的事情更窄。' +
      WECHAT +
      ' Grok Bot 的 FAQ 写明：只有你允许「在这台电脑上执行」时，Bot 才会在你的电脑上运行命令。云电脑是另一台机器，看不到微信 Mac 版的文件。这不是在微信里给 Grok Bot 发消息，也不是微信机器人。',
    steps: [
      { name: '先分清两种「接入微信」', text: '一种是在微信里给 Bot 派活，一种是让 Bot 读你已有的聊天。Grok Bot 的[概述](https://docs.grok.com/grok-bot/overview)列出 Slack、Notion、Google Drive、Teams 和自定义工具，我们没有在那里看到微信。第三方微信桥不是 Grok Bot 文档里的连接器，这一页也不配置它们。要在 Mac 上读自己的记录，用 `co wechat`。' },
      { name: '在装了微信的 Mac 上安装 co', text: '需要已登录的微信 Mac 版，以及 Python 3.11 或更新版本。', code: INSTALL },
      { name: '允许 Bot 在这台 Mac 上运行命令', text: 'FAQ 写明默认每次询问。请保持确认。不要指望在云电脑上运行 `co wechat` 就能看到你 Mac 上的聊天。' },
      { name: '准备读取', text: '给终端「完全磁盘访问权限」，再取数据库密钥。取密钥会退出微信并打开重新签名的副本，腾讯不支持这一步。开始前先看[风险说明](/zh/guides/claude-code-wechat)。', code: 'co wechat doctor\nco wechat key capture' },
      { name: '列出、阅读、搜索', text: '行号 15 分钟内有效，也可以写聊天名称。让 Bot 运行这些命令并总结打印出的文字。这些文字会发给该 Bot 使用的模型。', code: 'co wechat\nco wechat read 1 --limit 50\nco wechat search 合同\nco wechat contacts --search 张三' },
    ],
    faq: [
      ['Grok Bot 能接入微信吗？', '我们核对的公开文档里没有原生微信连接器。如果你允许它在 Mac 上运行命令，它可以运行 `co wechat` 来读取。它仍然不能发送、回复或删除。'],
      ['能用它在微信里回复吗？', '不能。`co wechat` 不能发送、回复或删除。'],
      ['Windows 或手机能用吗？', '不能。只支持 macOS 上的微信 Mac 版。'],
      ['云电脑能读我的微信吗？', '不能。聊天在你 Mac 上的微信 Mac 版里。'],
    ],
    related: [
      ['English version', '/guides/grok-bot-wechat'],
      ['Grok Bot vs Muse', '/zh/guides/grok-bot-vs-muse'],
      ['让 Codex、Claude Code 读取微信聊天记录', '/zh/guides/claude-code-wechat'],
      ['co wechat 说明', '/cli/wechat'],
    ],
    keywords: ['grok bot 接入微信', 'grok bot 连接微信', 'Grok Bot 微信', 'can grok bot connect to wechat', 'co wechat'],
    updated: UPDATED,
    checked: CHECKED,
  },
  'muse-wechat': {
    slug: 'muse-wechat',
    title: 'Muse 如何接入微信',
    seoTitle: 'Muse 接入微信：在 Mac 上读取聊天记录 | ConnectOnion',
    description: 'Meta 的 Muse 页面写的是 WhatsApp，不是微信。在 Mac 上，co wechat 可以列出、阅读和搜索你自己的聊天。只读，不能发送、回复或删除。',
    answer:
      'Meta 的公开 Muse 页面写明，可以在 Muse 应用或 WhatsApp 里和 Muse 对话。我们没有在这些页面看到原生微信连接器。网上的「Muse 微信 link skill」不是 Meta 文档里的连接器，这一页也不安装它们。' +
      WECHAT +
      ' Muse 的 Mac 帮助写的是文件、本地应用，以及点击和输入，没有写终端。我们没有验证 Muse 能运行 `co wechat`。如果某个智能体能在已登录微信 Mac 版的 Mac 上运行这条命令，就可以用同一套只读 CLI。',
    steps: [
      { name: '先看 Muse 文档写了什么', text: 'Muse [产品页](https://ai.meta.com/muse/)写的是 Muse 应用或 WhatsApp。[Muse 如何使用你的 Mac](https://www.meta.com/help/superintelligence/1126304576638594/)列出文件、信息、备忘录、提醒、邮件和日历，以及点击和输入。两页都没有写微信。搜索「muse wechat link skill」会看到社区项目，我们没有验证它们。' },
      { name: '先记住 co wechat 的边界', text: WECHAT + ' 它不会把 Muse 变成微信联系人，也不能从 iPhone 读聊天。' },
      { name: '在这台 Mac 上安装 co', text: '微信 Mac 版需要已登录。', code: INSTALL + '\nco wechat doctor' },
      { name: '接受风险后再取密钥', text: '第一次读取需要完全磁盘访问权限和 `co wechat key capture`。完整步骤见[读取微信聊天记录](/zh/guides/claude-code-wechat)。', code: 'co wechat key capture\nco wechat\nco wechat read 1 --limit 50\nco wechat search 合同' },
      { name: '如果 Muse 不能运行这条命令', text: '可以让 Claude Code、Codex，或其他在这台 Mac 上有终端的智能体来运行。不要假定 Muse 的 Mac 应用会在终端里输入 `co wechat`，除非你自己在这台机器上看到过。' },
    ],
    faq: [
      ['Muse 能接入微信吗？', '我们核对的 Meta 公开页面写的是 WhatsApp，不是微信。能在那台 Mac 上运行命令时，`co wechat` 可以读取微信 Mac 版记录。它不能发送。'],
      ['Muse 微信 link skill 是什么？', '社区 skill 和桥接项目。它们没有出现在 Meta 产品页的原生连接器里，我们也没有测试。'],
      ['能用 co wechat 让 Muse 回复微信吗？', '不能。`co wechat` 不能发送、回复或删除。'],
      ['没有 Mac 能用吗？', '不能。只支持 macOS。'],
    ],
    related: [
      ['Muse 应用接入指南', '/zh/guides/muse-integrations'],
      ['Muse 和 WhatsApp', '/zh/guides/muse-whatsapp'],
      ['English version', '/guides/muse-wechat'],
      ['Grok Bot vs Muse', '/zh/guides/grok-bot-vs-muse'],
      ['Grok Bot 如何接入微信', '/zh/guides/grok-bot-wechat'],
      ['让 Codex、Claude Code 读取微信聊天记录', '/zh/guides/claude-code-wechat'],
    ],
    keywords: ['muse接入微信', 'muse接入微信教程', 'Muse 微信', 'can muse connect to wechat', 'muse wechat link skill'],
    updated: UPDATED,
    checked: CHECKED,
  },
  'claude-duet-wechat': {
    slug: 'claude-duet-wechat',
    title: 'Claude Duet 如何接入微信',
    seoTitle: 'Claude Duet 接入微信：在 Mac 上读取聊天 | ConnectOnion',
    description: 'Claude Duet 的公开页面列出邮件、日历、文件等已连接应用，没有写微信。在 Mac 上，co wechat 可以读取你的聊天。只读。',
    answer:
      'Claude Duet 的公开页面把它写成主动干活的工作智能体：使用已连接的应用、云电脑，以及你允许的 Mac 应用和文件夹。我们没有在这些页面看到原生微信连接器。' +
      WECHAT +
      ' Duet 的帮助写明 Mac 应用可以使用你允许的应用并读取文件夹，但没有写可以运行 `co wechat` 的终端。我们没有验证 Duet 能运行这条命令。Claude Code 是另一个应用，它可以在你的电脑上运行命令，做法见[微信读取教程](/zh/guides/claude-code-wechat)。',
    steps: [
      { name: '先看 Duet 自己的说明', text: '[Claude Duet 产品页](https://claude.com/product/claude-duet)写的是邮件、日历、聊天和文件，以及浏览网页。[入门说明](https://support.claude.com/en/articles/17631495-get-started-with-claude-duet)列出 Gmail、Google 日历、Google Drive、Slack 等连接器，并写明 Duet 在云电脑上运行。这些列表里没有微信。' },
      { name: '不要把 Duet 当成 Claude Code', text: 'Claude Code 在终端里运行，可以在 Mac 上执行 `co wechat`。Duet 是单独的应用。它的帮助写明可以启动 Claude Code 会话，这不等于 Duet 自带微信连接器。' },
      { name: '在装了微信的 Mac 上安装 co', text: WECHAT, code: INSTALL + '\nco wechat doctor' },
      { name: '取密钥后再读', text: '取密钥前先看[风险说明](/zh/guides/claude-code-wechat)。然后列出、阅读、搜索。', code: 'co wechat key capture\nco wechat\nco wechat read 1 --limit 50\nco wechat search 合同\nco wechat contacts' },
      { name: '如果 Duet 不能运行命令', text: '自己运行，或交给这台 Mac 上已有终端的智能体。不要指望 Duet 的云电脑能看到微信 Mac 版的文件。' },
    ],
    faq: [
      ['Claude Duet 能接入微信吗？', '我们核对的页面里没有原生微信连接器。读取自己的聊天是另一件事，需要在 Mac 上使用 `co wechat`。'],
      ['能用它发微信吗？', '不能。`co wechat` 不能发送、回复或删除。'],
      ['这和 Claude Code 读微信是一回事吗？', '命令相同，智能体不同。Claude Code 能运行终端命令。我们没有验证 Claude Duet 能这样做。'],
      ['Windows 能用吗？', '不能。只支持 macOS。'],
    ],
    related: [
      ['English version', '/guides/claude-duet-wechat'],
      ['让 Codex、Claude Code 读取微信聊天记录', '/zh/guides/claude-code-wechat'],
      ['Grok Bot 如何接入微信', '/zh/guides/grok-bot-wechat'],
      ['Muse 如何接入微信', '/zh/guides/muse-wechat'],
    ],
    keywords: ['Claude Duet 接入微信', 'Claude Duet 微信', 'can Claude Duet connect to WeChat', 'co wechat'],
    updated: UPDATED,
    checked: CHECKED,
  },
  'grok-bot-google-drive': {
    slug: 'grok-bot-google-drive',
    title: 'Grok Bot 如何用 co gdrive 操作 Google Drive',
    seoTitle: 'Grok Bot Google Drive：用命令行下载和上传 | ConnectOnion',
    description: 'Grok Bot 文档把 Google Drive 列为可连接应用。co gdrive 把文件下载到磁盘，大文件不必经过模型上下文。上传没有文档写明的分片重试。',
    answer:
      'Grok Bot 的概述把 Google Drive 列为 Bot 可以连接的工具。另外，`co gdrive` 在 `co auth google` 之后，可以从终端列出、搜索、下载和上传云端硬盘文件。下载落在磁盘上。Google 文档会变成 Markdown，表格变成 CSV，其他文件保持原样。传输本身不必把整个文件塞进模型上下文，所以上下文长度不是这次传输的上限。智能体之后只读取它选择打开的内容。这一页不声称分片上传重试已经发布：`co gdrive put` 上传本地文件，云端硬盘 CLI 文档没有写可续传的上传重试。',
    steps: [
      { name: '分清两条 Drive 路径', text: 'Grok Bot [概述](https://docs.grok.com/grok-bot/overview)写明可以连接 Google Drive。那是 Grok Bot 自己的连接器。`co gdrive` 是 ConnectOnion 的命令。只有 Bot 能在已安装 `co` 且已登录 Google 的机器上运行命令时，才用这条 CLI。FAQ 写明，在你自己的电脑上运行命令需要你允许。' },
      { name: '安装并连接 Google', text: '如果以前授权时还没有 Drive 权限，再运行一次 `co auth google`。刷新令牌不会补上新权限。', code: INSTALL + '\nco auth google' },
      { name: '找文件', text: '搜索匹配文件名里单词的开头，不搜索文件内容。', code: 'co gdrive\nco gdrive search "Q3 budget"' },
      { name: '下载到磁盘，再在本地读', text: '行号要和列表 ID 一起用，也可以用完整文件 ID。字节写进文件。在有程序去读这个文件之前，模型看到的是命令输出，不是整个文件。本地已有同名文件时不会覆盖。', code: 'co gdrive get 1 --listing <列表 ID> --to ./notes/' },
      { name: '上传本地文件', text: '`put` 上传到云端硬盘根目录并打印链接。请先检查文件。如果上传响应丢失，先列出云端硬盘再决定是否重传，以免重复。这不是文档写明的分片上传重试。', code: 'co gdrive put report.pdf --name "Q3 report.pdf"' },
    ],
    faq: [
      ['Grok Bot 本身能连 Google Drive 吗？', '能。公开概述把 Google Drive 列为可连接工具。这一页讲的是命令行：命令能运行、并且你希望文件落在磁盘上时使用。'],
      ['为什么要下载，而不是把文件贴进对话？', '下载把文件写到本地。传输完成并不要求模型上下文装下整个文件。如果任务需要内容，智能体仍要再读这个本地文件。'],
      ['上传会分片重试吗？', '文档写了有自身字节的文件可以续传下载。没有写分片上传重试。不要假定 `put` 会接着传中断的上传。'],
      ['Google 文档下载后是什么格式？', 'Markdown。表格是第一张工作表的 CSV。幻灯片和绘图是 PDF。'],
    ],
    related: [
      ['English version', '/guides/grok-bot-google-drive'],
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
    title: '用命令行或 AI 智能体发送 Outlook 邮件',
    seoTitle: '命令行发送 Outlook 邮件：co outlook send | ConnectOnion',
    description: '用 co auth microsoft 登录后，用 co outlook 发送、起草、定时发送或回复。AI 智能体使用同一套命令。想自己再看一遍，就先加 --draft。',
    answer:
      '先运行 `co auth microsoft`，再用 `co outlook send`，依次写上收件人、主题和正文。加上 `--draft` 会把邮件存进 Outlook 草稿箱，不会发出。`--at` 用于定时发送。`co outlook reply` 在原会话里回复。能运行终端命令的 AI 智能体使用同一套命令。不加 `--draft` 的 `co outlook send` 会以你的身份立刻发出。',
    steps: [
      { name: '安装并登录', text: '`--core` 只申请邮件、日历、联系人和人脉。完整登录还会申请 OneNote、OneDrive、Teams 和 To Do。保存草稿或定时发送需要 `co auth microsoft` 授予的 Mail.ReadWrite。', code: INSTALL + '\nco auth microsoft --core' },
      { name: '发送一封', text: '三个参数都要写：收件人、主题、正文。`--cc` 和 `--bcc` 用逗号分隔。`--attach` 可以重复。Graph 的附件合计上限大约 3 MB。', code: 'co outlook send bob@example.com "主题" "正文"\nco outlook send bob@example.com "报告" "见附件。" --attach report.pdf' },
      { name: '先存草稿', text: '`--draft` 把邮件放进草稿箱并打印链接。这条命令不会发送。`--draft` 和 `--at` 不能一起用。先列出草稿，再按 `co outlook drafts` 的编号发送或删除。', code: 'co outlook send bob@example.com "介绍" "请我改完再发" --draft\nco outlook drafts\nco outlook send-draft 1\nco outlook delete-draft 2' },
      { name: '定时发送或取消', text: '`--at` 可以写 `+30m`、`+2h`，或 UTC 的 ISO 时间。发出前可以取消。', code: 'co outlook send bob@example.com "提醒" "三十分钟后开会。" --at +30m\nco outlook scheduled\nco outlook cancel 1' },
      { name: '在原会话里回复', text: '行号要和 inbox 或 search 打印的列表 ID 一起用。`--all` 回复原来的全部收件人和抄送。`reply --draft` 只保存回复草稿。', code: 'co outlook inbox\nco outlook reply 3 "好的，到时见。" --listing <列表 ID>\nco outlook reply 3 "回复草稿" --listing <列表 ID> --draft' },
      { name: '让智能体先写草稿', text: '让它使用 `--draft`，并把命令给你看。长正文可以把消息写成 `-`，从标准输入读取：`co outlook send alice@example.com "每周更新" - < body.txt`。' },
    ],
    faq: [
      ['怎样用终端发送 Outlook 邮件？', '运行 `co auth microsoft` 之后，用 `co outlook send` 写上收件人、主题和正文。不加 `--draft` 或 `--at` 就会立刻发出。'],
      ['AI 智能体能发吗？', '能，只要它能运行 `co outlook send`。邮件以已登录账号发出。核对正文之前，优先用 `--draft`。'],
      ['草稿怎么发出去？', '`co outlook drafts` 列出未发送草稿。`co outlook send-draft 1` 按 Outlook 里当前的内容发送第 1 封。加上 `--at +2h` 可以改成定时发送。'],
      ['个人 Outlook.com 能用吗？', '邮件可以。Teams 会议需要工作或学校账号。见 [Outlook 教程](/zh/guides/claude-code-outlook)。'],
    ],
    related: [
      ['English version', '/guides/send-outlook-email-cli'],
      ['把 Outlook 接入 Claude Code 或 Codex', '/zh/guides/claude-code-outlook'],
      ['co outlook 说明', '/cli/outlook'],
    ],
    keywords: ['命令行发送 Outlook 邮件', 'co outlook send', 'Outlook 命令行', 'AI 发送 Outlook', 'Outlook 草稿'],
    updated: UPDATED,
    checked: '命令已对照 public/cli/outlook.md 和本站 Outlook 教程。写这一页时没有实际发出邮件。',
  },
  'grok-bot-gmail': {
    slug: 'grok-bot-gmail',
    title: 'Grok Bot 如何接入 Gmail',
    seoTitle: 'Grok Bot 接入 Gmail：连接器或 co gmail | ConnectOnion',
    description: 'Grok Bot 有自己的 Gmail 应用。co gmail 是另一条命令行路径：co auth google 之后列出、阅读、搜索和起草。发送前优先用草稿。',
    answer:
      'Grok Bot 的文档写明，它的 Gmail 应用可以搜索和阅读邮件、起草和发送，并添加标签，一次连接一个邮箱。如果你要用 Bot 自己的连接器，就按 Grok Bot 的方式连接 Gmail。`co gmail` 是另一条路径：`co auth google` 之后，能运行命令的智能体可以列出、阅读和搜索邮箱，也可以创建草稿。`co gmail send` 会立刻发出。需要有人先看一遍时，用 `co gmail draft`。只有你允许时，Grok Bot 才会在你的电脑上运行命令。',
    steps: [
      { name: '先选路径', text: 'Grok Bot 的[电脑和应用](https://docs.grok.com/grok-bot/computer-and-apps)页面写了 Gmail 应用：搜索、阅读、起草、发送、标签，一次一个邮箱。那是 Grok Bot 的连接器。这一页讲命令行。Bot 或你自己能在已登录 Google 的机器上运行 `co` 时使用。FAQ 写明，在你的电脑上运行命令需要你允许。' },
      { name: '安装并连接 Google', text: '授权走 OpenOnion 的 Google 应用，你不用创建 Google Cloud 项目。凭据留在运行命令的那台机器上。', code: INSTALL + '\nco auth google' },
      { name: '列出和阅读', text: '行号必须和列表上方的列表 ID 一起用。阅读不会把邮件标成已读，除非加上 `--mark-read`。', code: 'co gmail inbox --unread\nco gmail read 1 --listing <列表 ID>\nco gmail search "from:billing@example.com newer_than:7d"' },
      { name: '先起草、再检查、再发送', text: '`co gmail send` 会立刻发出。草稿路径要等到 `draft send` 拿到检查令牌，或在终端里确认，才会发送。', code: 'co gmail draft create alice@example.com "你好" "谢谢今天的会议。"\nco gmail draft review <草稿 ID> --json\nco gmail draft send <草稿 ID> --confirm <检查令牌> --json' },
      { name: '让 Bot 先读，不要直接发', text: '例如：「运行 co gmail inbox --unread，总结哪些需要回复。不要发送任何邮件。」请保持命令确认。' },
    ],
    faq: [
      ['Grok Bot 已经有 Gmail 集成吗？', '有。文档写了可以搜索、阅读、起草、发送和标记一个邮箱的 Gmail 应用。`co gmail` 是 ConnectOnion 的命令行，不是那个应用。'],
      ['co gmail 能发信吗？', '能。`co gmail send` 会立刻发出。优先用 `co gmail draft create`，检查后再 `co gmail draft send`。'],
      ['需要 Google Cloud 项目吗？', '不需要。'],
      ['云电脑能直接用我电脑上的 Gmail 登录吗？', '只有运行命令的那台机器安装了 `co` 并登录了 Google 才行。笔记本上的登录不会自动出现在云电脑上。'],
    ],
    related: [
      ['English version', '/guides/grok-bot-gmail'],
      ['让 Codex、Claude Code 读取和处理邮件', '/zh/guides/claude-code-gmail'],
      ['co gmail 说明', '/cli/gmail'],
    ],
    keywords: ['Grok Bot 接入 Gmail', 'grok bot gmail', 'connect grok bot to gmail', 'Grok Bot Gmail', 'co gmail'],
    updated: UPDATED,
    checked: 'Gmail 命令已对照 public/cli/gmail.md。Grok Bot 的 Gmail 应用说明来自其公开页面。写这一页时没有用 Grok Bot 实际运行 co gmail。',
  },
  'grok-bot-feishu': {
    slug: 'grok-bot-feishu',
    title: 'Grok Bot 如何接入飞书或 Lark',
    seoTitle: 'Grok Bot 接入飞书和 Lark：用 co feishu | ConnectOnion',
    description: '我们没有在 Grok Bot 公开文档里看到飞书或 Lark 应用。co feishu 和 co lark 可以创建机器人、收消息和回复。监听要在保持连接的那台机器上运行。',
    answer:
      '我们核对的 Grok Bot 应用文档里没有飞书或 Lark。那些文档列出的是 Gmail、Slack、Notion、Google Drive、Teams 等。`co feishu` 是 ConnectOnion 的飞书机器人命令：`co auth feishu` 打印二维码，`co feishu listen` 保持连接，`receive` 打印下一条消息，`reply` 回复。`co lark` 是同一套工具，用于 Lark，凭据分开保存。智能体只有能在机器人已登录、并且监听能保持运行的那台机器上执行这些命令时，才能使用。它不能读飞书文档、日历或审批。',
    steps: [
      { name: '先看 Grok Bot 写了什么', text: 'Grok Bot 的[概述](https://docs.grok.com/grok-bot/overview)和[电脑和应用](https://docs.grok.com/grok-bot/computer-and-apps)写了已连接应用和云电脑，没有点名飞书或 Lark。这一页不添加自定义连接器，只说明需要终端的 CLI。' },
      { name: '创建机器人', text: '用飞书或 Lark 扫码。应用建在你自己的企业里。已有机器人时加上 `--app-id cli_…`。国际版用 `co lark`。', code: INSTALL + '\nco auth feishu\nco feishu check' },
      { name: '监听、收取、回复', text: '把机器人拉进群并 @ 它，或给它发私信。`listen` 保持连接，电脑需要保持唤醒。`receive` 打印一行 JSON。用消息的 `id` 回复。', code: 'co feishu listen\nco feishu receive\nco feishu reply <消息 id> "收到。"' },
      { name: '让一条命令回答一条消息', text: '`consume --once` 收取一条消息，运行命令，再把输出发回去。能给机器人发消息的人都能触发它，所以只给这些人本来就该有的权限。', code: 'co feishu consume --once -- ./answer.sh' },
      { name: 'Lark 用 co lark', text: '`co lark` 使用相同的动作，凭据是单独的 `LARK_APP_ID` 和 `LARK_APP_SECRET`。飞书和 Lark 目前不能编辑、删除或回应消息。', code: 'co lark check\nco lark receive' },
    ],
    faq: [
      ['Grok Bot 有原生飞书连接器吗？', '写这一页时核对的公开文档里没有看到。`co feishu` 是另一套命令行。'],
      ['需要公网地址吗？', '不需要。监听由这台电脑主动连出去。电脑关机或休眠后就不会再回复。'],
      ['能改飞书文档吗？', '不能。`co feishu` 只处理机器人消息。文档、表格和日历请用 Lark 自己的工具。'],
      ['能在云电脑上跑吗？', '只有那里安装了 ConnectOnion、登录了机器人，并且监听能一直运行才行。笔记本上的登录不会跟着 Bot 走。'],
    ],
    related: [
      ['English version', '/guides/grok-bot-feishu'],
      ['Codex、Claude Code 怎么接入飞书', '/zh/guides/claude-code-feishu'],
      ['co feishu 说明', '/cli/feishu'],
      ['Grok Bot 如何接入 Gmail', '/zh/guides/grok-bot-gmail'],
    ],
    keywords: ['Grok Bot 接入飞书', 'Grok Bot Lark', 'co feishu', 'co lark', '飞书机器人'],
    updated: UPDATED,
    checked: '飞书和 Lark 命令已对照 public/cli/feishu.md。写这一页时没有用 Grok Bot 实际运行 co feishu。',
  },
  'mistral-models': {
    slug: 'mistral-models',
    title: '在 ConnectOnion 里使用 Mistral 模型',
    seoTitle: 'ConnectOnion 使用 Mistral 模型 | MISTRAL_API_KEY',
    description: 'Mistral 是模型提供方，不是应用命令行。设置 MISTRAL_API_KEY，并把 model 写成 mistral/mistral-large-latest。Mistral 目前没有 co/ 托管密钥。',
    answer:
      'Mistral 是模型提供方。ConnectOnion 没有 `co mistral` 这种应用命令。模型文档要求使用你自己的 `MISTRAL_API_KEY`，并给模型名加上 `mistral/` 前缀，例如 `Agent("assistant", model="mistral/mistral-large-latest")`。同一份文档写明，Mistral 目前不能使用 `co/` 托管密钥。这一页讲的是智能体调用哪个模型，不是微信、云端硬盘或 Gmail 集成。',
    steps: [
      { name: '安装软件包', text: '模型写在 Python 的 `Agent` 或其他接受 `model=` 的调用里。', code: 'pip install connectonion' },
      { name: '设置 Mistral 密钥', text: '文档写的环境变量是 `MISTRAL_API_KEY`。使用你自己的 Mistral 账号密钥，不要提交到仓库。', code: 'export MISTRAL_API_KEY="..."' },
      { name: '模型名加上 mistral/ 前缀', text: '文档中的名字是 `mistral/mistral-large-latest`、`mistral/mistral-small-latest` 和 `mistral/mistral-medium-latest`。文档把 Mistral 当作兼容 OpenAI 的提供方。', lang: 'python', code: 'from connectonion import Agent\n\nagent = Agent("assistant", model="mistral/mistral-large-latest")\nprint(agent.input("Hello!"))' },
      { name: '应用访问仍然分开', text: '读 Gmail 或云端硬盘仍然用 `co gmail`、`co gdrive` 这类命令。换模型不会接通这些应用。见[模型说明](/models)。' },
    ],
    faq: [
      ['有 co mistral 命令吗？', '没有。Mistral 通过 `model="mistral/..."` 和 `MISTRAL_API_KEY` 选择。'],
      ['能用 co/ 托管的 Mistral 吗？', '模型文档写明目前还没有。请使用自己的密钥。'],
      ['这会把 Mistral 接到微信或 Gmail 吗？', '不会。那些是应用命令。模型只决定由哪家提供方回答。'],
      ['完整模型列表在哪里？', '见[模型页](/models)。'],
    ],
    related: [
      ['English version', '/guides/mistral-models'],
      ['模型', '/models'],
      ['使用 OpenRouter 模型', '/zh/guides/openrouter-models'],
    ],
    keywords: ['ConnectOnion Mistral', 'mistral/mistral-large-latest', 'MISTRAL_API_KEY', '使用 Mistral 模型'],
    updated: UPDATED,
    checked: '模型名和 MISTRAL_API_KEY 已对照本站 public/concepts/models.md 以及 openonion/connectonion 的 docs/concepts/models.md。写这一页时没有调用 Mistral API。',
  },
  'openrouter-models': {
    slug: 'openrouter-models',
    title: '在 ConnectOnion 里使用 OpenRouter 模型',
    seoTitle: 'ConnectOnion 使用 OpenRouter 模型 | OPENROUTER_API_KEY',
    description: 'OpenRouter 是模型提供方，不是应用命令行。设置 OPENROUTER_API_KEY，并把 model 写成 openrouter/openai/gpt-4o-mini。可选的来源和标题请求头也有文档。',
    answer:
      'OpenRouter 是模型提供方。ConnectOnion 没有 `co openrouter` 这种应用命令。模型文档要求设置 `OPENROUTER_API_KEY`，并给模型加上 `openrouter/` 前缀，例如 `Agent("assistant", model="openrouter/openai/gpt-4o-mini")`。可选的 `OPENROUTER_HTTP_REFERER` 和 `OPENROUTER_X_TITLE` 用于来源标注。这一页讲的是智能体调用哪个模型，不是应用集成。',
    steps: [
      { name: '安装软件包', text: '在 Python 里选择模型。`co gmail` 等应用命令里没有单独的 OpenRouter 登录。', code: 'pip install connectonion' },
      { name: '设置 OpenRouter 密钥', text: '文档还列出两个可选的标注变量。', code: 'export OPENROUTER_API_KEY="sk-or-..."\nexport OPENROUTER_HTTP_REFERER="https://your-app.example"\nexport OPENROUTER_X_TITLE="Your App Name"' },
      { name: '模型名加上 openrouter/ 前缀', text: '文档示例是 `openrouter/openai/gpt-4o-mini`。文档把 OpenRouter 当作兼容 OpenAI 的提供方。请使用 OpenRouter 自己列出的模型 id，这一页不编造其他 id。', lang: 'python', code: 'from connectonion import Agent\n\nagent = Agent("assistant", model="openrouter/openai/gpt-4o-mini")\nprint(agent.input("Hello!"))' },
      { name: '应用访问仍然分开', text: '模型前缀不会登录 Gmail、云端硬盘或微信。那些仍然是 `co` 命令。见[模型说明](/models)。' },
    ],
    faq: [
      ['有 co openrouter 命令吗？', '没有。OpenRouter 通过 `model="openrouter/..."` 和 `OPENROUTER_API_KEY` 选择。'],
      ['前缀怎么写？', '文档示例是 `openrouter/openai/gpt-4o-mini`：先前缀，再写 OpenRouter 要求的提供方和模型 id。'],
      ['来源和标题是必填吗？', '文档把它们写成可选，并建议用于标注。'],
      ['这会把 OpenRouter 接到某个应用吗？', '不会。它只选择智能体使用的模型提供方。'],
    ],
    related: [
      ['English version', '/guides/openrouter-models'],
      ['模型', '/models'],
      ['使用 Mistral 模型', '/zh/guides/mistral-models'],
    ],
    keywords: ['ConnectOnion OpenRouter', 'openrouter/openai/gpt-4o-mini', 'OPENROUTER_API_KEY', '使用 OpenRouter 模型'],
    updated: UPDATED,
    checked: 'openrouter/ 前缀、OPENROUTER_API_KEY 和可选标注变量已对照本站 public/concepts/models.md 以及 openonion/connectonion 的 docs/concepts/models.md。写这一页时没有调用 OpenRouter。',
  },
  'claude-code-linear': {
    slug: 'claude-code-linear',
    title: '把 Linear 接入 Claude Code 或 Codex',
    seoTitle: '把 Linear 接入 Claude Code 或 Codex | ConnectOnion',
    description: '用一个 API 密钥，让 Claude Code 或 Codex 列出、搜索、创建、更新 Linear 问题并评论。每次改动都先预览。',
    answer:
      '在 Linear 里创建个人 API 密钥，用 `co env set LINEAR_API_KEY` 保存。之后 Claude Code 或 Codex 就能用 `co linear` 列出你的问题、阅读一条及其评论、搜索、创建、更新和评论。创建、更新和评论在命令加上 `--yes` 之前只显示预览。它做的每件事都会在 Linear 里显示为你本人。',
    steps: [
      { name: '安装 co', text: '不需要添加 MCP 服务器。', code: 'pip install connectonion\nco init\nco skills link' },
      { name: '保存 Linear API 密钥', text: '在 Linear 中打开 Settings，然后是 Security & access，然后是 Personal API keys。`--secret` 会加密保存密钥。', code: 'co env set LINEAR_API_KEY lin_api_... --secret\nco linear check' },
      { name: '阅读你的问题', text: '问题使用你已经熟悉的名字，例如 `ENG-123`。除非你指定该状态，否则已完成的问题不会列出。', code: 'co linear issues --mine\nco linear issue ENG-123\nco linear search "login redirect"' },
      { name: '先预览，再创建', text: '团队、标签和人名会先被检查。写错时命令会停止，并列出有效名称。', code: 'co linear create "Login redirect loops" --team ENG --label bug --priority high\nco linear create "Login redirect loops" --team ENG --label bug --priority high --yes' },
      { name: '交给智能体', text: '在代码目录里可以这样说：「阅读 ENG-123，在这个仓库里找原因，并给我看你准备发布的评论。」先看预览，再让它发布。' },
    ],
    faq: [
      ['和 Linear 的 MCP 服务器有什么不同？', 'MCP 服务器要在每个客户端里配置。`co linear` 是一条命令，Claude Code、Codex、脚本或定时任务都能运行。见 [CLI 与 MCP](/zh/guides/cli-vs-mcp)。'],
      ['能以机器人用户的身份操作吗？', '它以创建密钥的人的身份操作。如果要用另一个名字，请用另一个 Linear 成员创建密钥。'],
      ['队友会收到通知吗？', '会。Linear 会像你在应用里操作时一样，通知问题的订阅者。'],
      ['能关闭问题吗？', '能：`co linear update ENG-123 --state Done --yes`。各团队的状态名不同，用 `co linear states --team ENG` 列出。'],
    ],
    related: [
      ['English version', '/guides/claude-code-linear'],
      ['co linear 说明', '/cli/linear'],
      ['把 Outlook 接入 Claude Code 或 Codex', '/zh/guides/claude-code-outlook'],
    ],
    keywords: ['Linear 接入 Claude Code', 'Codex Linear', 'Linear 命令行', '创建 Linear 问题'],
    updated: UPDATED,
    checked: '内容与英文版 Linear 教程一致，命令已对照 public/cli/linear.md。',
  },
  'claude-code-microsoft-teams': {
    slug: 'claude-code-microsoft-teams',
    title: '把 Microsoft Teams 接入 Claude Code 或 Codex',
    seoTitle: '把 Microsoft Teams 接入 Claude Code 或 Codex | ConnectOnion',
    description: '让 Claude Code 或 Codex 从终端阅读 Teams 聊天并起草回复。仅支持工作或学校账号；不包括频道消息。',
    answer:
      '用工作或学校账号运行 `co auth microsoft`，然后运行 `co teams check`。Claude Code 或 Codex 可以阅读你的一对一、群组和会议聊天，并在预览之后以你的身份发送消息。有两点限制：个人 Microsoft 账号不能用，团队频道里的消息不能读，只能列出频道名称。',
    steps: [
      { name: '安装并登录', text: '使用完整登录。`--core` 不会包含 Teams。', code: 'pip install connectonion\nco init\nco skills link\nco auth microsoft' },
      { name: '检查账号', text: '它会显示账号类型，以及你有哪些 Teams 权限。如果缺了某项，可能需要管理员批准。', code: 'co teams check' },
      { name: '阅读聊天', text: '第一条命令列出带编号的聊天。消息按从旧到新打印。', code: 'co teams chats --unread --since 7d\nco teams read 1 --limit 50' },
      { name: '预览后再回复', text: '不加 `--yes` 时什么都不会发送。请核对预览里的聊天名称。', code: 'co teams send 1 "The build is green."\nco teams send 1 "The build is green." --yes' },
      { name: '交给智能体', text: '例如：「阅读我这周的未读 Teams 聊天，列出我还没回答的问题，并给每条起草回复。」' },
    ],
    faq: [
      ['为什么个人账号会失败？', 'Microsoft 只向工作或学校账号提供 Teams API。`co teams check` 会说明这一点并停止。'],
      ['能读频道帖子吗？', '不能。Microsoft 要求租户管理员批准该权限，所以 `co teams channels` 只列出名称。'],
      ['这是 Teams 机器人吗？', '不是。它以你的身份操作，别人看到的是你的名字。它不会监听新消息。'],
      ['能创建 Teams 会议吗？', '能，使用 `co outlook calendar teams`。见 [Outlook 教程](/zh/guides/claude-code-outlook)。'],
    ],
    related: [
      ['English version', '/guides/claude-code-microsoft-teams'],
      ['co teams 说明', '/cli/teams'],
      ['把 Outlook 接入 Claude Code 或 Codex', '/zh/guides/claude-code-outlook'],
    ],
    keywords: ['Teams 接入 Claude Code', 'Codex Teams', 'Microsoft Teams 命令行', '阅读 Teams 聊天'],
    updated: UPDATED,
    checked: '内容与英文版 Teams 教程一致，命令已对照 public/cli/teams.md。',
  },
  'claude-code-onenote': {
    slug: 'claude-code-onenote',
    title: '把 OneNote 接入 Claude Code 或 Codex',
    seoTitle: '把 OneNote 接入 Claude Code 或 Codex | ConnectOnion',
    description: '让 Claude Code 或 Codex 列出 OneNote 笔记本、把页面读成纯文本并创建新页面。已有页面不会被修改。',
    answer:
      '运行一次 `co auth microsoft`。之后 Claude Code 或 Codex 就能用 `co onenote` 列出笔记本和分区、把页面读成纯文本，并创建新页面。它不会修改已经存在的页面。个人账号和工作账号都可以。它不能在页面里搜索，所以请让智能体指向某个分区。',
    steps: [
      { name: '安装并登录', text: '使用完整登录。`--core` 不会包含 OneNote。', code: 'pip install connectonion\nco init\nco skills link\nco auth microsoft' },
      { name: '找到分区', text: '分区编号跨所有笔记本。编号 15 分钟内有效。', code: 'co onenote ls\nco onenote pages 2' },
      { name: '阅读页面', text: '你得到的是文字。图片和附件只显示名称，不会下载。', code: 'co onenote read 1' },
      { name: '创建页面', text: '使用分区编号时，命令会显示笔记本和分区，并请你确认。', code: 'co onenote create 2 "Week 5" "Results went here."' },
      { name: '交给智能体', text: '例如：「阅读我 Lab notes 分区这个月的页面，写一页列出所有未解决的问题。」' },
    ],
    faq: [
      ['能编辑页面吗？', '不能。它只创建新页面。'],
      ['OneNote 拒绝登录怎么办？', '再运行一次 `co auth microsoft`。旧的登录可能不包含 OneNote。'],
      ['智能体怎么确认新页面？', '它无法回答确认问题。让它使用 `co onenote ls --ids` 里的分区 ID，这样会跳过提问。'],
      ['创建页面超时了，页面丢了吗？', '重试前先看这个分区。Microsoft 可能较慢，页面也许已经在那里。'],
    ],
    related: [
      ['English version', '/guides/claude-code-onenote'],
      ['co onenote 说明', '/cli/onenote'],
      ['把 Outlook 接入 Claude Code 或 Codex', '/zh/guides/claude-code-outlook'],
      ['把 Obsidian 接入 Claude Code 或 Codex', '/zh/guides/claude-code-obsidian'],
    ],
    keywords: ['OneNote 接入 Claude Code', 'Codex OneNote', 'OneNote 命令行', '阅读 OneNote'],
    updated: UPDATED,
    checked: '内容与英文版 OneNote 教程一致，命令已对照 public/cli/onenote.md。',
  },
}

export function getZhSearchGuide(slug: string): Guide {
  const g = GUIDES_ZH_SEARCH[slug]
  if (!g) throw new Error(`Unknown Chinese search guide: ${slug}`)
  return g
}
