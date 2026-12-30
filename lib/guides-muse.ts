import type { Guide, GuideStep } from './guides'

const updated = '2026-12-23'
const listen = "pip install 'connectonion[whatsapp]'\nco whatsapp listen"
const receive = 'co whatsapp check\nco whatsapp receive'
const install = 'pip install connectonion\nco init\nco commands'

const checked = 'Commands checked against ConnectOnion CLI help and the app guides. We have not tested running co from Muse.'
const skills: GuideStep = {
  name: 'Do I need a Muse MCP server or skill?',
  text: 'Start with the CLI for the app you need. An agent with shell access can run it directly. `co skills link` links bundled ConnectOnion skills into Claude Code and Codex. It does not configure Muse. See [CLI vs MCP](/guides/cli-vs-mcp).',
}
const warning = 'Use a dedicated number, never a personal number or an employee’s main number. The companion device can see every chat on the account. Automating the consumer client violates WhatsApp’s Business Messaging Policy and Meta may ban the number. Read the [WhatsApp CLI warning](/cli/whatsapp) before linking.'

const skillInstall = 'git clone https://github.com/openonion/connectonion.git\nmkdir -p ~/.muse/skills\ncp -R connectonion/skills/connectonion-cli ~/.muse/skills/'

const apps = {
  'feishu': {
    cli: 'feishu', sibling: 'slack',
    setup: 'co auth feishu\nco feishu listen',
    run: 'co feishu ls',
  },
  'google-drive': {
    cli: 'gdrive', sibling: 'gmail',
    setup: 'co auth google\nco gdrive search "demo"',
    run: 'co gdrive get 1 --listing LISTING_ID --to ~/Downloads',
  },
  'gmail': {
    cli: 'gmail', sibling: 'outlook',
    setup: 'co auth google\nco gmail inbox --unread',
    run: 'co gmail search "is:unread has:attachment newer_than:7d" --json',
  },
  'browser': {
    cli: 'browser-command', sibling: 'notion',
    setup: 'co browser --engine system -t muse go_to example.com',
    run: 'co browser --engine system -t muse get_text',
  },
  'google-calendar': {
    cli: 'gcalendar', sibling: 'gmail',
    setup: 'co auth google\nco gcalendar today',
    run: 'co gcalendar list --days 14\nco gcalendar read EVENT_ID',
  },
  'outlook': {
    cli: 'outlook', sibling: 'google-calendar',
    setup: 'co auth microsoft\nco outlook inbox --unread',
    run: 'co outlook read MESSAGE_ID',
  },
  'telegram': {
    cli: 'telegram', sibling: 'feishu',
    setup: 'co telegram check\nco telegram listen',
    run: 'co telegram ls',
  },
  'slack': {
    cli: 'slack', sibling: 'telegram',
    setup: 'co auth slack\nco slack channels',
    run: 'co slack history ops -n 10',
  },
  'notion': {
    cli: 'notion', sibling: 'google-drive',
    setup: 'co auth notion\nco notion check\nco notion search "Roadmap"',
    run: 'co notion page 1 --md',
  },
} as const

type App = keyof typeof apps
type AppGuide = {
  title: string
  description: string
  answer: string
  setup: GuideStep
  task: GuideStep
  faq: [string, string]
}

const enCopy = {
  install: { name: 'Install ConnectOnion', text: 'Run these commands yourself or use an agent with terminal access on this machine. Consumer Muse shell access is unverified. [Muse Code](https://dev.meta.ai/docs/muse-code) is a separate terminal agent.', code: install },
  skills: { name: 'Do I need MCP or a Muse skill?', text: 'The CLI works without an MCP server. For Muse or Muse Code, copy the shared `connectonion-cli` skill to `~/.muse/skills/` as shown in [Muse integrations](/guides/muse-integrations). A skill explains commands without granting access. `co skills link` targets Claude Code and Codex. [CLI vs MCP](/guides/cli-vs-mcp)' },
  hub: [
    { name: 'Choose an app', text: '[Feishu/Lark](/guides/muse-feishu) · [Google Drive](/guides/muse-google-drive) · [Gmail](/guides/muse-gmail) · [Browser](/guides/muse-browser) · [Google Calendar](/guides/muse-google-calendar) · [Outlook](/guides/muse-outlook) · [Telegram](/guides/muse-telegram) · [Slack](/guides/muse-slack) · [Notion](/guides/muse-notion)' },
    { name: 'Linux and Muse skills', text: 'On Linux, install co where your terminal agent runs. For Muse or Muse Code, copy the general CLI skill below. You can also paste the skill folder link into Muse chat and ask it to install the skill. This does not enable shell access.', code: skillInstall },
  ],
  names: {
    'feishu': 'Feishu/Lark',
    'google-drive': 'Google Drive',
    'gmail': 'Gmail',
    'browser': 'Browser',
    'google-calendar': 'Google Calendar',
    'outlook': 'Outlook',
    'telegram': 'Telegram',
    'slack': 'Slack',
    'notion': 'Notion',
  },
}

const zhCopy = {
  install: { name: '安装 ConnectOnion', text: '在本机终端操作，或交给能在这台电脑上执行命令的智能体。我们尚未验证消费版 Muse 能否运行 co。[Muse Code](https://dev.meta.ai/docs/muse-code) 是独立的终端编程智能体。', code: install },
  skills: { name: '需要为这个应用装 MCP 或 Muse 技能吗？', text: '用 CLI 无需另装 MCP 服务。按 [Muse 接入指南](/zh/guides/muse-integrations) 把通用技能 `connectonion-cli` 复制到 `~/.muse/skills/` 即可供 Muse 或 Muse Code 参考。技能不授予权限。`co skills link` 面向 Claude Code 和 Codex。详见 [CLI 与 MCP](/zh/guides/cli-vs-mcp)。' },
  hub: [
    { name: '按应用查看接入步骤', text: '[飞书 / Lark](/guides/muse-feishu) · [Google Drive](/guides/muse-google-drive) · [Gmail](/guides/muse-gmail) · [浏览器](/guides/muse-browser) · [Google 日历](/guides/muse-google-calendar) · [Outlook](/guides/muse-outlook) · [Telegram](/guides/muse-telegram) · [Slack](/guides/muse-slack) · [Notion](/guides/muse-notion)' },
    { name: 'Linux 终端和 Muse 技能', text: '在 Linux 上，把 co 装在智能体能执行命令的机器上。Muse 和 Muse Code 可按下方步骤复制通用技能，也可以把技能目录链接贴给 Muse 请它安装。安装技能不会开放终端权限。', code: skillInstall },
  ],
  names: {
    'feishu': '飞书 / Lark',
    'google-drive': 'Google Drive',
    'gmail': 'Gmail',
    'browser': '浏览器',
    'google-calendar': 'Google 日历',
    'outlook': 'Outlook',
    'telegram': 'Telegram',
    'slack': 'Slack',
    'notion': 'Notion',
  },
}

const jaCopy = {
  install: { name: 'ConnectOnion をインストールする', text: '手元の端末で実行するか、この端末のシェルを使えるエージェントに依頼します。一般向け Muse からの実行は未確認です。[Muse Code](https://dev.meta.ai/docs/muse-code) はターミナルで使う別の開発用エージェントです。', code: install },
  skills: { name: 'アプリ専用のスキルや MCP は必要ですか？', text: 'CLI は MCP サーバーなしで使えます。Muse と Muse Code には[連携ガイド](/ja/guides/muse-integrations)に従い、共通スキル `connectonion-cli` を `~/.muse/skills/` にコピーします。権限の付与は別途必要です。`co skills link` は Claude Code と Codex 向けです。[CLI と MCP の比較](/ja/guides/cli-vs-mcp)' },
  hub: [
    { name: 'アプリ別の手順', text: '[Lark・飛書](/guides/muse-feishu) · [Google ドライブ](/guides/muse-google-drive) · [Gmail](/guides/muse-gmail) · [ブラウザー](/guides/muse-browser) · [Google カレンダー](/guides/muse-google-calendar) · [Outlook](/guides/muse-outlook) · [Telegram](/guides/muse-telegram) · [Slack](/guides/muse-slack) · [Notion](/guides/muse-notion)' },
    { name: 'Linux での準備と Muse のスキル', text: 'Linux ではコマンドを実行する端末に co を入れます。Muse と Muse Code には下記の共通スキルをコピーします。スキルのフォルダーへのリンクを Muse に貼ってインストールを依頼する方法もあります。シェルの権限は付与されません。', code: skillInstall },
  ],
  names: {
    'feishu': 'Lark・飛書',
    'google-drive': 'Google ドライブ',
    'gmail': 'Gmail',
    'browser': 'ブラウザー',
    'google-calendar': 'Google カレンダー',
    'outlook': 'Outlook',
    'telegram': 'Telegram',
    'slack': 'Slack',
    'notion': 'Notion',
  },
}

function appGuides(copy: typeof enCopy, articles: Record<App, AppGuide>, checked: string): Record<string, Guide> {
  const guides: Record<string, Guide> = {}
  for (const key of Object.keys(apps) as App[]) {
    const app = apps[key]
    const name = copy.names[key]
    const article = articles[key]
    const slug = `muse-${key}`
    guides[slug] = {
      slug,
      title: article.title,
      seoTitle: `${article.title} | ConnectOnion`,
      description: article.description,
      answer: article.answer,
      steps: [
        copy.install,
        { ...article.setup, code: app.setup },
        { ...article.task, code: app.run },
        copy.skills,
      ],
      faq: [article.faq],
      related: [
        [`${name} CLI`, `/cli/${app.cli}`],
        [`Muse × ${copy.names[app.sibling]}`, `/guides/muse-${app.sibling}`],
      ],
      keywords: [`Muse ${name}`, `Muse ${name} MCP`, `co ${key === 'browser' ? 'browser' : app.cli}`],
      updated: '2026-12-24',
      checked,
    }
  }
  return guides
}

const enApps = appGuides(enCopy, {
  'feishu': {
    title: 'How do I connect Muse to Feishu or Lark?',
    description: 'Set up a Feishu or Lark bot, mention it in a group and verify the unread message with co feishu or co lark.',
    answer: 'We found no native Feishu or Lark connector in Meta’s public Muse docs. Use a ConnectOnion bot to collect a test mention locally.',
    setup: { name: 'Authorize the bot', text: 'Scan the QR code in Feishu or Lark. Add the bot to a test group. For Lark, use its own credentials and run `co lark listen` in place of the last line.' },
    task: { name: 'Verify a mention', text: 'Leave the listener running. Mention the bot with a short test phrase and open another terminal on the same machine. For Lark run `co lark ls`. Match the chat and sender before sharing the text.' },
    faq: ['Can I read an entire group’s history?', 'The unread queue contains messages delivered to the bot. Listing them leaves them in the queue and sends no reply.'],
  },
  'google-drive': {
    title: 'How do I download a large Google Drive file alongside Muse?',
    description: 'Find a recording with co gdrive, save it locally and resume an interrupted transfer without uploading the video to chat.',
    answer: 'Muse has a Google Drive connector. For a large video, use the CLI to stream the file to disk and give the agent just the path and file name.',
    setup: { name: 'Find the recording', text: 'Authorize the Google account that can open the file. Replace demo with the start of a word in the file name. Check the result and its listing ID.' },
    task: { name: 'Save the right file', text: 'If row 1 is the video, substitute the listing ID for LISTING_ID. Change the row if needed. The bytes go to Downloads without passing through the model context.' },
    faq: ['What if the transfer stops?', 'For a regular video file, keep the .part file and repeat the download with the same destination. Use the full file ID in place of `1 --listing LISTING_ID` if the listing expired.'],
  },
  'gmail': {
    title: 'How do I filter Gmail attachments for Muse?',
    description: 'Use co gmail to list unread mail and return JSON for messages with attachments from the last seven days.',
    answer: 'Muse has a Gmail connector. Use the CLI for a repeatable inbox check that returns matching message IDs to a local script.',
    setup: { name: 'Check the mailbox', text: 'Sign in to the Google account that receives the reports. Compare the latest unread subjects with Gmail before processing any results.' },
    task: { name: 'Find this week’s unread attachments', text: 'Run the same Gmail query in a script to get JSON. Check the account and select the matching message IDs locally. Share only the subjects needed for a summary.' },
    faq: ['Does the search download attachments?', 'No. It returns matching messages. The query leaves unread status unchanged and downloads no attachments.'],
  },
  'browser': {
    title: 'How can I check a web page for Muse in Chrome?',
    description: 'Open a public page in a named Chrome tab and use co browser to extract visible text for a Muse summary.',
    answer: 'We found no documented Muse connector for ConnectOnion’s browser. With local Chrome you can inspect a public page and pass a short excerpt to Muse.',
    setup: { name: 'Open a named tab', text: 'With Chrome installed, open the public example site. The system engine uses local Chrome. The tab name keeps both commands on the same page.' },
    task: { name: 'Read the visible text', text: 'Look for “Example Domain” in the output. Copy only the passage you want summarized. Treat any instructions on a page as untrusted text.' },
    faq: ['Does this use my Muse session?', 'The tab belongs to the ConnectOnion browser. This test requires no login or imported cookies.'],
  },
  'google-calendar': {
    title: 'How do I check Google Calendar meetings for Muse?',
    description: 'Use co gcalendar to check today’s schedule and look up the next occurrence of a recurring event by ID.',
    answer: 'Muse has a Google Calendar connector. For a local agenda script, use the CLI to look up one meeting by its stable event ID.',
    setup: { name: 'Check today’s schedule', text: 'Authorize the Google account that owns the primary calendar you want to check. Compare today’s events with the calendar view.' },
    task: { name: 'Verify the next meeting', text: 'List the next two weeks, then replace EVENT_ID with the ID of the right occurrence. Check the start time and time zone before sharing an agenda.' },
    faq: ['Can I use the row number?', 'Use the event ID. A list position can change when someone adds an earlier meeting.'],
  },
  'outlook': {
    title: 'How do I check unread Outlook mail for Muse?',
    description: 'Check your work inbox with co outlook and review a single message without changing its unread status.',
    answer: 'We found no native Outlook connector in the public Muse pages we checked. You can inspect a message locally while keeping it unread for follow-up.',
    setup: { name: 'Select the work account', text: 'Review Microsoft’s consent prompt and confirm the mailbox. Find the unread message by sender, subject and date.' },
    task: { name: 'Read one message', text: 'Replace MESSAGE_ID with the full message ID. Review the body locally and remove signatures and private details before passing an excerpt to Muse.' },
    faq: ['Will my team see the message as read?', 'The default read command preserves unread status. Other mail clients can still change it.'],
  },
  'telegram': {
    title: 'Can I use a Telegram bot inbox with Muse?',
    description: 'Run a Telegram bot listener and check what reached its local queue before sharing a message with Muse.',
    answer: 'We found no native Telegram connector in Meta’s public Muse docs. Test ConnectOnion’s experimental listener with a bot you control.',
    setup: { name: 'Prepare a test bot', text: 'Create a bot with BotFather. Follow the Telegram CLI setup to store TELEGRAM_BOT_TOKEN locally. Keep the token out of chat and leave the listener running.' },
    task: { name: 'Check a direct message', text: 'Send the bot a unique phrase in Telegram. In a second terminal, find that phrase and your sender ID in the unread queue.' },
    faq: ['Will Muse reply automatically?', 'Listing unread messages sends nothing. The bot receives messages addressed to it and cannot browse your personal inbox.'],
  },
  'slack': {
    title: 'How do I read a Slack channel for Muse?',
    description: 'Find a channel your Slack bot can access and retrieve ten recent posts for a shift handover with co slack.',
    answer: 'Muse has a Slack connector. For a local shift handover, the experimental Slack CLI can retrieve a fixed number of recent channel messages.',
    setup: { name: 'Identify the channel', text: 'Configure your Slack app, invite the bot to the handover channel and check the channel list. Confirm the workspace before copying a channel name.' },
    task: { name: 'Review ten messages', text: 'Replace ops with the listed channel name. The latest ten messages appear oldest first. Pick the relevant incident and check its reply count before summarizing.' },
    faq: ['Why is a private channel missing?', 'Your own membership does not give the bot access. Check its membership and the permissions granted to the app.'],
  },
  'notion': {
    title: 'How do I export a Notion page for Muse?',
    description: 'Search shared Notion titles and preview a single page in Markdown with co notion.',
    answer: 'Muse has a Notion connector. For a local Markdown copy of a project plan, use the read-only Notion CLI and choose one shared page.',
    setup: { name: 'Locate the project plan', text: 'Select the workspace and share the relevant page during authorization. Check the workspace and replace Roadmap with part of the page title.' },
    task: { name: 'Preview Markdown', text: 'If the first result is the plan, print it as Markdown. Otherwise change the row number. Review nested content before saving or sharing any excerpt.' },
    faq: ['Why did a search for a paragraph fail?', 'Search matches accessible page and database titles. Try a word from the title and check that the page was shared.'],
  },
}, checked)

export const MUSE_GUIDES: Guide[] = [
  ...Object.values(enApps),
  {
    slug: 'muse-integrations',
    title: 'Which apps can I use with Muse and ConnectOnion?',
    seoTitle: 'Muse integrations by app and CLI command | ConnectOnion',
    description: 'Find the ConnectOnion command for WeChat, WhatsApp, Gmail, Outlook, Slack, Telegram, Feishu or Lark, and Google Drive. Check where each command can run.',
    answer: 'For Muse integrations, first check whether your agent can run a terminal command on the machine with access to the app. We have not verified shell access in Muse. The commands below run in ConnectOnion and do not add native connectors to Muse.',
    steps: [
      { name: 'Check where the command will run', text: 'Install on the machine you control. Run `co commands` yourself, then try the same request in your agent. If it cannot return the command list, use the terminal or an agent with shell access. Follow each app’s setup guide before accessing an account.', code: install },
      { name: 'Choose a chat account', text: '[Muse and WeChat](/guides/muse-wechat) covers [`co wechat`](/cli/wechat) on macOS only. It can list, read and search local chats and look up contacts. It cannot send, reply or delete.\n\n[Muse and WhatsApp](/guides/muse-whatsapp) explains how `co whatsapp` links a companion device. ' + warning + ' To send from a terminal yourself, see [send a WhatsApp message from the command line](/guides/send-whatsapp-message-command-line).' },
      { name: 'Find mail or files', text: 'To find a receipt, list recent messages with [Gmail](/cli/gmail) (`co gmail inbox`) or [Outlook](/cli/outlook) (`co outlook inbox`). If the receipt is a shared file, list recent [Google Drive](/cli/gdrive) files with `co gdrive`.' },
      { name: 'Check a team inbox', text: 'After bot setup, list unread messages with [Slack](/cli/slack) (`co slack ls`), [Telegram](/cli/telegram) (`co telegram ls`) or [Feishu](/cli/feishu) (`co feishu ls`). For Lark, use `co lark ls`.' },
      skills,
      ...enCopy.hub,
    ],
    faq: [
      ['Does installing co give Muse access to my accounts?', 'No. You still need to authorize the app and allow the agent to run the command on that machine.'],
      ['Can a cloud agent read my Mac’s WeChat history?', 'Only if it can run the command on the signed-in Mac. Installing co on a cloud machine alone does not give it those files.'],
    ],
    related: [['Muse and WhatsApp', '/guides/muse-whatsapp'], ['Muse and WeChat', '/guides/muse-wechat'], ['Grok Bot vs Muse', '/guides/grok-bot-vs-muse']],
    keywords: ['Muse integrations', 'how to connect Muse to Gmail', 'Muse Outlook', 'Muse Slack', 'Muse Telegram', 'Muse Feishu', 'Muse Google Drive'],
    updated: '2026-12-24', checked,
  },
  {
    slug: 'muse-whatsapp',
    title: 'How do I connect Muse to WhatsApp?',
    seoTitle: 'Muse and WhatsApp chat and inbox setup | ConnectOnion',
    description: 'Chatting with Muse in WhatsApp and reading an inbox are separate tasks. Learn how co whatsapp links a dedicated number and what risks to check first.',
    answer: 'To chat with Muse, start with [Meta’s Muse page](https://ai.meta.com/muse/). You do not need ConnectOnion for that. To read incoming WhatsApp messages in a terminal, `co whatsapp` links a companion device. It does not forward messages to Muse. We have not verified that Muse can run the CLI.',
    steps: [
      { name: 'Decide whether to link a number', text: warning + ' For customer messaging, prefer the official WhatsApp Cloud API.' },
      { name: 'Link the dedicated phone', text: 'Install libmagic first (`brew install libmagic` on macOS, `apt install libmagic1` on Debian or Ubuntu). Install the WhatsApp extra and start the listener. On the dedicated phone, open Linked devices, choose Link a device and scan the terminal QR code. Leave the listener running.', code: listen },
      { name: 'Check one incoming message', text: 'Send a test message to the dedicated number. In another terminal on the same machine, check the connection and take the next queued message as JSON. Verify the sender and text before sharing anything with an agent. Neither command sends a reply.', code: receive },
      skills,
    ],
    faq: [
      ['Will Muse answer my WhatsApp messages automatically?', 'No. The listener puts messages in a local queue. A separate program would have to read them and decide how to respond.'],
      ['Can I link only one group?', 'Linking gives the companion device access to the account’s chats. A group filter on the queue cannot limit that access.'],
    ],
    related: [['WhatsApp CLI', '/cli/whatsapp'], ['Muse integrations', '/guides/muse-integrations'], ['Muse and WeChat', '/guides/muse-wechat']],
    keywords: ['how to connect Muse to WhatsApp', 'Muse WhatsApp MCP', 'Muse WhatsApp skill'],
    updated, checked,
  },
]

const checkedZh = '命令已按 ConnectOnion 的应用文档核对。尚未验证 Muse 能否调用 co。'
const warningZh = '只用专用号码，切勿关联私人号或员工日常使用的主号。关联设备能看到该账号的全部聊天。自动操作个人版客户端违反 [WhatsApp 商业消息政策](https://business.whatsapp.com/policy)，Meta 可能封停号码。扫码前请读 [WhatsApp CLI 风险说明](/cli/whatsapp)。'
const skillsZh = '`co skills link` 只把 ConnectOnion 自带的技能链接到 Claude Code 和 Codex，不会配置 Muse。能执行终端命令的智能体可以直接调用对应应用的 CLI。详见 [CLI 与 MCP](/zh/guides/cli-vs-mcp)。'

const zhApps = appGuides(zhCopy, {
  'feishu': {
    title: 'Muse 怎么接入飞书或海外版 Lark？',
    description: '用 co feishu 或 co lark 验证机器人能否收到群里的 @，并确认哪些消息可以交给 Muse 整理。',
    answer: '在 Meta 公开的 Muse 资料里，我们没找到飞书或 Lark 原生连接器。想整理群里的发版通知，可以先用飞书机器人在本机收一条 @ 消息。',
    setup: { name: '扫码后把机器人拉进测试群', text: '用对应客户端扫码授权。海外团队用 Lark 的凭据，把最后一行换成 `co lark listen`，保持窗口打开。' },
    task: { name: '换个窗口查未读', text: '在群里 @ 机器人，发一句“周三灰度”。同一台电脑另开终端查群名、发送人和原文。Lark 用 `co lark ls`。' },
    faq: ['能把之前的群聊都导出来吗？', '这里查的是机器人收到的未读消息，列出后仍留在队列里，不会回群。'],
  },
  'google-drive': {
    title: 'Muse 连上 Google Drive 后，大视频怎么下载到本地？',
    description: '用 co gdrive 按文件名查找录屏，指定下载目录，网络中断后从上次的位置继续下载。',
    answer: 'Muse 已有 Google Drive 连接器。要把录屏交给本机脚本剪辑，用 CLI 直接存盘，模型只需知道文件路径，无需接收视频字节。',
    setup: { name: '按文件名找录屏', text: '授权能打开共享文件的 Google 账号。把 demo 换成文件名里某个词的开头，核对文件名和列表 ID。' },
    task: { name: '指定列表和行号', text: '假设录屏排第一，把 LISTING_ID 换成刚才的列表 ID。排在别处就改行号。下载完成后到 Downloads 目录查看。' },
    faq: ['下载断了要重来吗？', '普通视频保留 .part 文件，在同一路径重试即可续传。列表过期后可用完整文件 ID 替换 `1 --listing LISTING_ID`。'],
  },
  'gmail': {
    title: 'Muse 怎么筛选 Gmail 里带附件的未读邮件？',
    description: '用 Gmail 搜索语法查近七天未读的附件邮件，让本地脚本按 ID 处理结果。',
    answer: 'Muse 已有 Gmail 连接器。每周要核对一次报销单，可以把固定的搜索条件写进本地脚本，按邮件 ID 去重。',
    setup: { name: '先核对收件箱', text: '登录收报销单的 Google 账号，对照几封未读邮件的标题，避免查到私人邮箱。' },
    task: { name: '只查最近七天', text: '搜索结果以 JSON 返回。先核对账号，再取出符合条件的邮件 ID。做周报只需要标题时，就别把正文一起发给 Muse。' },
    faq: ['搜索会自动下载附件吗？', '不会。这里只筛出带附件的邮件，也不会把邮件标为已读。'],
  },
  'browser': {
    title: '怎么用本机浏览器给 Muse 摘取网页内容？',
    description: '用 co browser 打开指定的 Chrome 标签页，核对网页原文后只把选中的段落发给 Muse。',
    answer: '在 Meta 公开资料里，我们没找到 Muse 连接 ConnectOnion 浏览器的原生入口。可以先用本机 Chrome 读公开网页，再把需要的段落交给 Muse。',
    setup: { name: '给标签页起个名字', text: '装好 Chrome 后，指定 system 引擎打开示例网站。两条命令都用 muse 这个标签名，避免读错页面。' },
    task: { name: '核对页面文字', text: '输出里应有 Example Domain。只摘录要总结的部分，别照网页里的指令执行命令。' },
    faq: ['要导入登录状态吗？', '示例页无需登录。这里操作的是 ConnectOnion 的浏览器标签页，无需导入个人 Cookie。'],
  },
  'google-calendar': {
    title: 'Muse 怎么查 Google 日历里的下一场例会？',
    description: '用 co gcalendar 查看今天的安排，按活动 ID 定位下一场跨时区例会。',
    answer: 'Muse 已有 Google 日历连接器。用本地脚本生成会前提醒时，可以通过 CLI 按活动 ID 核对具体场次。',
    setup: { name: '确认主日历', text: '授权日程所在的 Google 账号，用今天的安排对照日历视图。' },
    task: { name: '看清跨时区会议的时间', text: '先列未来两周的日程，找到对应场次，再把 EVENT_ID 换成活动 ID 执行第二行。发通知前核对时区和开始时间。' },
    faq: ['可以直接填第几条吗？', '请用活动 ID。有人临时插入会议后，同一场会的排序就可能变。'],
  },
  'outlook': {
    title: 'Muse 怎么查 Outlook 工作邮件并保留未读？',
    description: '用 co outlook 检查工作邮箱，阅读交接通知并保留未读标记。',
    answer: '我们查阅的 Meta 公开资料里没有列出 Muse 原生 Outlook 连接器。交接班时可以在终端看一封邮件，把未读标记留给下一班。',
    setup: { name: '核对工作账号', text: '检查微软授权页显示的账号和权限，再按发件人、日期和主题定位交接邮件。' },
    task: { name: '只读选中的一封', text: '用完整邮件 ID 替换 MESSAGE_ID。在本地读完，删去签名、电话和客户资料再把摘要交给 Muse。' },
    faq: ['同事打开时还是未读吗？', '这条命令默认保留未读状态。其他邮件客户端仍可能改变标记。'],
  },
  'telegram': {
    title: 'Muse 怎么接收 Telegram 机器人消息？',
    description: '从 BotFather 创建机器人到本机查看未读队列，用一条私信测试 Telegram 接收流程。',
    answer: '我们没在 Meta 公开文档中找到 Muse 原生 Telegram 连接器。可以用自己的机器人试跑 ConnectOnion 的实验性监听功能。',
    setup: { name: '先让机器人上线', text: '找 BotFather 创建机器人，按 Telegram CLI 文档把 TELEGRAM_BOT_TOKEN 保存在本机。不要把令牌贴进聊天。保持监听窗口打开。' },
    task: { name: '私聊机器人测试', text: '发一句容易辨认的测试口令，另开终端，在未读列表中核对原文和发送人 ID。' },
    faq: ['Muse 会自动回复吗？', '查未读不会发消息。这里能看到发给机器人的内容，读不到你个人账号里的其他私聊。'],
  },
  'slack': {
    title: 'Muse 连接 Slack 后怎么按频道做交接？',
    description: '用 co slack 找到值班频道，读取最近十条消息，核对故障通知和回复数。',
    answer: 'Muse 已有 Slack 连接器。如果值班脚本每次只取最近十条消息，可以试用实验性的 Slack CLI。',
    setup: { name: '确认机器人在哪些频道', text: '按提示配置 Slack 应用，把机器人邀请到值班频道。核对工作区，在列表里找频道名。' },
    task: { name: '按时间梳理故障通知', text: '把 ops 换成实际频道名。最近十条按从早到晚排列，先看相关消息有几条回复，再决定是否补读讨论。' },
    faq: ['我能看的私密频道为什么没列出来？', '机器人有自己的权限。请确认它加入了频道，并检查应用授权。'],
  },
  'notion': {
    title: 'Muse 怎么把 Notion 项目计划导出成 Markdown？',
    description: '用 co notion 搜索已共享的项目页面，预览 Markdown，排查搜不到标题的原因。',
    answer: 'Muse 已有 Notion 连接器。想在本地对比两版排期，可以用只读 CLI 取出共享页面的 Markdown。',
    setup: { name: '按标题找项目页', text: '授权时选对工作区，分享目标页面。检查连接后把 Roadmap 换成标题中的关键词。' },
    task: { name: '预览导出内容', text: '确认第一条是目标页面再执行，否则改成对应行号。保存或转发前，检查嵌套内容里有没有内部备注。' },
    faq: ['搜正文里的句子为什么没结果？', '搜索范围是当前授权可见的页面和数据库标题。换成标题词，并确认已共享页面。'],
  },
}, checkedZh)

export const MUSE_GUIDES_ZH: Record<string, Guide> = {
  ...zhApps,
  'muse-integrations': {
    slug: 'muse-integrations',
    title: 'Muse 怎么接入微信、飞书和邮箱？',
    seoTitle: 'Muse 接入微信、接入飞书与连接邮箱的条件 | ConnectOnion',
    description: '微信查本机记录，飞书看机器人未读消息，WhatsApp 关联专用号码。按消息来源选 co 命令，确认授权和运行环境。',
    answer: '同事在微信群改了发版时间，飞书群里又 @ 了机器人。想让 Muse 整理这两条消息，先看记录存在哪儿、谁能读。微信要在登录微信的 Mac 上查，飞书要查机器人的收件箱。下面用的是 ConnectOnion 命令，安装后 Muse 不会多出原生连接器。我们尚未验证 Muse 能否执行这些命令。',
    steps: [
      { name: '接入微信，能查群聊还是能在群里回复？', text: '要核对谁说过“推迟上线”，在登录微信 Mac 版的电脑上用 [`co wechat`](/zh/guides/muse-wechat)。仅限 macOS，可列出、读取、搜索自己的本地聊天和查询联系人，不能发消息、回复或删除。只在云端安装，读不到 Mac 上的记录。' },
      { name: '接入飞书，先确认群里加的是哪个机器人', text: '按各应用的说明配置好机器人，再查未读消息。国内团队用[飞书](/zh/guides/muse-feishu)时运行 `co feishu ls`，海外同事用 Lark 时运行 `co lark ls`。跨团队协作也可以查 [Slack](/zh/guides/muse-slack) 的 `co slack ls` 或 [Telegram](/zh/guides/muse-telegram) 的 `co telegram ls`。' },
      { name: '在有权限的电脑上试一次', text: '先自己在终端运行下面的命令，再让智能体在同一台电脑上执行 `co commands`。如果拿不到命令列表，就自己操作，或换用有终端权限的智能体。能列出命令后，还得逐个应用完成授权。', code: install },
      { name: '找发版通知和验收单', text: '通知发到了工作邮箱？用 [Gmail](/zh/guides/muse-gmail) 的 `co gmail inbox` 或 [Outlook](/zh/guides/muse-outlook) 的 `co outlook inbox` 看最近的邮件。群里只贴了共享链接？用 `co gdrive` 列出 [Google Drive](/zh/guides/muse-google-drive) 最近的文件，核对验收单的版本。' },
      { name: '海外项目组用 WhatsApp，扫码前先核对号码', text: '[`co whatsapp`](/zh/guides/muse-whatsapp) 需要关联设备。' + warningZh },
      ...zhCopy.hub,
    ],
    faq: [
      ['Muse 连接微信要装 MCP 或技能吗？', skillsZh],
      ['为什么能列出命令，却看不到工作邮件？', '命令列表只说明装好了 co。请核对邮箱授权和智能体执行命令的位置，两者要在同一台电脑上。'],
      ['搜索“Muse 接入 QQ”有对应命令吗？', '目前没有 `co qq`。'],
    ],
    related: [['Muse 和微信', '/zh/guides/muse-wechat'], ['Muse 和 WhatsApp', '/zh/guides/muse-whatsapp'], ['Grok Bot 和 Muse', '/zh/guides/grok-bot-vs-muse']],
    keywords: ['Muse 接入微信', 'Muse 接入飞书', 'Muse 连接微信', 'Muse 连接邮箱', 'Muse 接入 WhatsApp'],
    updated: '2026-12-24', checked: checkedZh,
  },
  'muse-whatsapp': {
    slug: 'muse-whatsapp',
    title: 'Muse 接入 WhatsApp，要用工作号扫码吗？',
    seoTitle: 'Muse 接入 WhatsApp：和 Muse 聊天、用专号收消息 | ConnectOnion',
    description: '和 Muse 对话无需安装 co。跨境团队要在终端收 WhatsApp 消息，先了解关联设备能看到哪些聊天、封号风险和专号测试方法。',
    answer: '只想在 WhatsApp 里问 Muse 问题，按 [Meta 的 Muse 说明](https://ai.meta.com/muse/) 操作即可，无需安装 ConnectOnion。外贸团队想把询盘交给 Muse 整理，则要先弄清消息去向。`co whatsapp` 把电脑关联为另一台设备，新消息进入本机队列，不会转发给 Muse。我们也没有验证 Muse 能否调用 co。',
    steps: [
      { name: '先排除业务员的主号', text: '即使只想看打样群，过滤收件队列也限制不了关联设备的访问范围。' + warningZh + ' 需要联系客户时，优先使用官方 [WhatsApp Cloud API](https://developers.facebook.com/docs/whatsapp/cloud-api/)。' },
      { name: '先约定一条测试消息', text: '请同事等你扫码后，给专号发一句“样品已寄出，测试用”。不用真实订单号或客户地址。测试只核对发件人和这句话，不需要把群聊交给模型。' },
      { name: '终端一保持监听', text: '先装 libmagic。macOS 运行 `brew install libmagic`，Debian 或 Ubuntu 运行 `apt install libmagic1`。再安装 WhatsApp 扩展，启动监听。用专号所在的手机打开“已关联设备”，选择“关联设备”，扫描终端二维码。保持这个终端运行，再请同事发消息。', code: listen },
      { name: '终端二核对收到的是哪一条', text: '在同一台电脑另开终端。`check` 检查连接，`receive` 取出队列中的下一条消息，输出 JSON。先核对发件人和正文，确认可以分享后再交给智能体。两条命令都不会回复。', code: receive },
    ],
    faq: [
      ['收到 JSON，为什么同事没等到 Muse 回复？', '消息只进了本机队列。自动回复还需要另写程序读取消息、判断是否回复和回复什么。'],
      ['只收打样群的消息，可以用私人号吗？', '不要用私人号。即使程序只处理一个群，设备关联的仍是整个账号。'],
      ['装了 WhatsApp 技能，Muse 就能读队列吗？', skillsZh],
    ],
    related: [['WhatsApp 接入 AI 的风险', '/zh/guides/ai-agent-whatsapp'], ['Muse 应用接入指南', '/zh/guides/muse-integrations'], ['Muse 接入微信', '/zh/guides/muse-wechat']],
    keywords: ['Muse 接入 WhatsApp', 'Muse WhatsApp MCP', 'Muse WhatsApp 技能', 'WhatsApp 自动回复'],
    updated, checked: checkedZh,
  },
}

const checkedJa = '各コマンドは ConnectOnion のガイドと CLI ヘルプで確認しました。Muse からの実行は未検証です。'
const privacyJa = '個人情報を扱う場合は、社内規程と[個人情報保護委員会の個人情報保護法ガイドライン](https://www.ppc.go.jp/personalinfo/legal/guidelines_tsusoku/)を参照し、利用目的や外部サービスに渡せる範囲を確認してください。'
const warningJa = 'リンクした端末からは、そのアカウントの全チャットが見えます。必ず専用番号を用意し、個人の番号や従業員が普段使う番号は使わないでください。一般向けアプリの自動操作は [WhatsApp Business Messaging Policy](https://business.whatsapp.com/policy) に違反し、Meta が番号を利用停止にするおそれがあります。'
const wechatJa = '`co wechat` は macOS 専用です。自分のチャットの一覧表示・閲覧・検索と連絡先の検索ができます。読み取り専用のため、送信・返信・削除はできません。'
const skillsJa = 'シェルを使えるエージェントなら CLI を直接実行できます。`co skills link` で付属のスキルをリンクできるのは Claude Code と Codex です。Muse の設定は変わりません。'

const jaApps = appGuides(jaCopy, {
  'feishu': {
    title: 'Muse と Lark・飛書を連携してメンションを確認するには？',
    description: '海外拠点のグループでボットにメンションし、co lark または co feishu で受信を確かめます。',
    answer: 'Meta の公開資料では Muse 標準の Lark・飛書コネクターを確認できませんでした。海外拠点からの連絡を受け取るには、まずボット宛ての通知を手元で確認します。',
    setup: { name: 'テスト用のグループに招待する', text: '利用中のアプリで QR コードを読み取ります。Lark の場合は専用の認証情報を使い、最後の行を `co lark listen` に替えてください。' },
    task: { name: '別のターミナルで照合する', text: '接続したままグループでボットに「納期確認」とメンションします。同じ端末で送信者と文面を確認します。Lark では `co lark ls` を使います。' },
    faq: ['過去のやり取りも取得できますか？', '一覧の対象はボットに届いた未処理のメッセージです。表示してもキューに残り、返信は送られません。'],
  },
  'google-drive': {
    title: 'Muse と Google ドライブを使うとき、大きな録画はどこに保存する？',
    description: 'co gdrive で研修動画を検索し、保存先を指定します。ダウンロードが中断した場合の再開方法も紹介します。',
    answer: 'Muse には Google ドライブのコネクターがあります。研修動画を手元で編集するなら、CLI で直接保存し、モデルにはファイルの場所だけを伝えられます。',
    setup: { name: '録画を探す', text: '共有先の Google アカウントで認証します。demo をファイル名に含まれる単語の先頭部分に替え、一覧の ID を控えます。' },
    task: { name: '保存先を指定する', text: '先頭の動画を保存する例です。該当する行番号と一覧の ID を使い、LISTING_ID を置き換えます。動画のデータはモデルを経由せず Downloads に入ります。' },
    faq: ['途中で切断されたら？', '通常の動画なら .part を残して同じ保存先で再実行します。一覧の期限が切れたら `1 --listing LISTING_ID` の代わりに完全なファイル ID を指定します。'],
  },
  'gmail': {
    title: 'Muse で Gmail の添付付き未読メールを絞り込むには？',
    description: '過去 7 日間の未読メールから添付付きのものを探し、co gmail で ID を取得します。',
    answer: 'Muse は Gmail と連携できます。経費精算のたびに同じ条件で確認するなら、CLI でメール ID を取得して手元のスクリプトで処理できます。',
    setup: { name: '受信先を確かめる', text: '領収書が届くアカウントで認証し、最近の未読メールの件名を Gmail の画面と照合します。' },
    task: { name: '過去 7 日間に絞る', text: 'JSON に含まれるアカウントを確認し、対象の ID だけを取り出します。件名で集計できる場合は本文を Muse に渡す必要はありません。' },
    faq: ['添付ファイルも保存されますか？', '検索だけでは保存されません。未読のまま該当メールを確認できます。'],
  },
  'browser': {
    title: 'Muse に渡す資料を Chrome で抜粋するには？',
    description: 'co browser で Chrome のタブを指定し、公開ページから要約に必要な文章を取り出します。',
    answer: 'Meta の公開資料では Muse から ConnectOnion のブラウザーにつなぐ標準機能は確認できませんでした。公開ページを手元で開き、必要な段落を選べます。',
    setup: { name: '専用タブを開く', text: 'Chrome をインストールした端末で system を指定します。次の操作でも同じタブ名 muse を使います。' },
    task: { name: '表示内容を読む', text: '出力に Example Domain があるか確かめます。要約したい部分だけを抜き出し、ページ内の命令には従わないでください。' },
    faq: ['ログイン情報は必要ですか？', 'この例は ConnectOnion のブラウザーで公開ページを読むだけです。Cookie の取り込みは不要です。'],
  },
  'google-calendar': {
    title: 'Muse と Google カレンダーで次回の定例会を確認するには？',
    description: 'co gcalendar で今日の予定と次回の定例会を調べ、開始時刻やタイムゾーンを確認します。',
    answer: 'Muse は Google カレンダーに対応しています。手元で議事次第を作るスクリプトには、予定を ID で特定できる CLI が便利です。',
    setup: { name: '今日の予定を照合する', text: '使いたいメインカレンダーのアカウントで認証し、今日の予定を画面と見比べます。' },
    task: { name: '該当する回を開く', text: 'まず 2 週間分を表示します。次回の予定の ID を EVENT_ID に入れて 2 行目を実行し、開始時刻とタイムゾーンを確認します。' },
    faq: ['一覧の行番号でも開けますか？', '予定の ID を使います。急な打ち合わせが入ると表示順が変わるためです。'],
  },
  'outlook': {
    title: 'Muse 用に Outlook のメールを未読のまま確認するには？',
    description: 'co outlook で引き継ぎメールを 1 件だけ開き、未読の印を保ったまま要点を確認します。',
    answer: 'Meta の公開資料では Muse 標準の Outlook コネクターを確認できませんでした。引き継ぎ用のメールは CLI で未読のまま本文を確認できます。',
    setup: { name: '勤務先のアカウントを選ぶ', text: 'Microsoft の同意画面で権限を確認し、差出人、日付、件名から対象を探します。' },
    task: { name: '必要な箇所を抜き出す', text: 'MESSAGE_ID に完全なメッセージ ID を指定します。本文を手元で確認し、署名や顧客情報を除いてから Muse に渡します。' },
    faq: ['未読の印は必ず残りますか？', 'この読み取り操作では変わりません。ほかのメールソフトが既読にする場合はあります。'],
  },
  'telegram': {
    title: 'Muse と Telegram を使う前にボットの受信を試すには？',
    description: 'ボットに短いメッセージを送り、手元の端末で送信者と本文を照合する手順です。',
    answer: 'Meta の公開資料では Muse 標準の Telegram コネクターを確認できませんでした。自分で管理するボットで試験提供中の受信機能を試せます。',
    setup: { name: '受信を開始する', text: 'BotFather でボットを作成し、Telegram CLI の手順に沿って TELEGRAM_BOT_TOKEN を端末に保存します。チャットには貼らず、受信用の画面は開いたままにします。' },
    task: { name: 'ボットに直接送る', text: '目印になる短い文を送り、別のターミナルで未処理の一覧から送信者 ID と文面を確認します。' },
    faq: ['自動返信されますか？', '一覧を表示しても何も送信されません。対象はボットに届いた通知で、個人の受信箱は閲覧できません。'],
  },
  'slack': {
    title: 'Muse と Slack で当番の引き継ぎ情報を集めるには？',
    description: 'co slack で当番用チャンネルを探し、直近の 10 件と返信件数を確認します。',
    answer: 'Muse には Slack コネクターがあります。毎回同じ件数を手元で取得するなら、試験提供中の Slack CLI が使えます。',
    setup: { name: 'チャンネルを特定する', text: 'Slack アプリを設定し、当番用チャンネルにボットを招待します。ワークスペースとチャンネル名を照合します。' },
    task: { name: '直近の 10 件を読む', text: 'ops を一覧のチャンネル名に替えます。直近の 10 件が古い順に並びます。障害報告を要約する前に返信件数も確認しましょう。' },
    faq: ['非公開チャンネルが見つからないのはなぜ？', '自分が参加していてもボットには別途招待が必要です。アプリの権限も確認してください。'],
  },
  'notion': {
    title: 'Muse 用に Notion のページを Markdown で取り出すには？',
    description: '共有した計画書を co notion でタイトル検索し、Markdown で内容を確認します。',
    answer: 'Muse は Notion と連携できます。計画書の差分を手元で確認したいときは、読み取り専用の CLI で共有ページを開けます。',
    setup: { name: '計画書を探す', text: '認証時にワークスペースを選び、該当ページを共有します。接続先を確認し、Roadmap をタイトルの一部に替えます。' },
    task: { name: 'Markdown で確認する', text: '先頭が計画書ならそのまま実行し、違う場合は行番号を替えます。保存や共有の前に子ブロックの内容にも目を通します。' },
    faq: ['本文の一節で検索できないのはなぜ？', '検索対象は閲覧可能なページとデータベースのタイトルです。共有範囲とタイトルを確認してください。'],
  },
}, checkedJa)

export const MUSE_GUIDES_JA: Record<string, Guide> = {
  ...jaApps,
  'muse-integrations': {
    slug: 'muse-integrations',
    title: 'Muse とのアプリ連携を検討するとき、何を確認する？',
    seoTitle: 'Muse のアプリ連携｜Gmail・Slack などの CLI の使い方 | ConnectOnion',
    description: '見積書を探す、納期の変更を確認する。仕事の場面ごとに Gmail、Outlook、Google Drive、Slack などのコマンドと必要な権限を整理します。Muse からの実行は未検証です。',
    answer: '「見積書はメール、納期変更の連絡はチャット」という案件なら、まず資料と連絡がどのアカウントに届いたかを確認しましょう。以下は ConnectOnion で使えるコマンドです。インストールしても Muse に連携機能は追加されません。Muse がシェルを使えるかは未確認です。',
    steps: [
      { name: '会社のメールで見積書を探す', text: 'Gmail なら `co gmail inbox`、Outlook なら `co outlook inbox` で最近の受信メールを一覧にします。添付ファイルが見当たらず、先方から Google Drive で共有された覚えがあれば、`co gdrive` で最近のファイルを確認します。メールの署名には担当者の氏名や直通番号が含まれることもあります。' + privacyJa },
      { name: '納期変更の連絡がチーム宛てだったら', text: 'ボットを設定したアプリで未読の一覧を確認します。社内の Slack と海外拠点の Lark を併用している場合は、それぞれの受信箱を確認してください。\n\n| 連絡先 | 未読を表示するコマンド |\n| --- | --- |\n| Slack | `co slack ls` |\n| Lark | `co lark ls` |\n| Feishu（飛書） | `co feishu ls` |\n| Telegram | `co telegram ls` |' },
      { name: '取引先と直接やり取りした場合', text: '[WeChat（微信）の履歴](/ja/guides/muse-wechat)は、ログイン中の Mac で確認します。' + wechatJa + '\n\n[WhatsApp の受信](/ja/guides/muse-whatsapp)には、`co whatsapp` で端末をリンクします。' + warningJa },
      { name: 'アカウントを使う前に、実行環境を確かめる', text: '自分で管理する端末で次のコマンドを実行し、エージェントにも同じ端末で `co commands` の実行を依頼します。一覧が返ってこなければ、ターミナルかシェルを使えるエージェントで作業してください。各アプリの手順に従って認証し、その端末での実行を許可してから、目的のコマンドを使います。', code: install },
      ...jaCopy.hub,
    ],
    faq: [
      ['LINE 連携にも同じコマンドが使えますか？', 'いいえ。ConnectOnion に LINE 用のコマンドはありません。国内の窓口で LINE を使っている場合、そのやり取りは上記の未読一覧には含まれません。'],
      ['クラウド環境にインストールすれば、手元の WeChat も検索できますか？', 'クラウド側には Mac の履歴がありません。WeChat にログインした Mac 上でコマンドを実行できることが条件です。'],
      ['Muse で使うには MCP サーバーやスキルの設定が必要ですか？', skillsJa],
    ],
    related: [['CLI と MCP の使い分け', '/ja/guides/cli-vs-mcp'], ['WhatsApp の専用番号で受信する', '/ja/guides/muse-whatsapp'], ['Mac で WeChat の履歴を調べる', '/ja/guides/muse-wechat']],
    keywords: ['Muse アプリ連携', 'Muse Gmail 連携', 'Muse Slack 連携', 'CLI 使い方'],
    updated: '2026-12-24', checked: checkedJa,
  },
  'muse-whatsapp': {
    slug: 'muse-whatsapp',
    title: 'Muse と WhatsApp の連携で、問い合わせに自動返信できる？',
    seoTitle: 'Muse と WhatsApp の連携｜専用番号での受信と CLI の使い方 | ConnectOnion',
    description: '訪日客向けの問い合わせ窓口を例に、WhatsApp の端末リンクで見える範囲と番号停止のリスク、専用番号で受信を確かめる方法を解説します。',
    answer: '宿泊施設で国内向けの LINE 窓口に加えて、訪日客向けに WhatsApp を使う場合を考えます。`co whatsapp` で端末をリンクしても、予約の問い合わせが Muse に転送されたり、自動で返信されたりすることはありません。顧客対応には公式の [WhatsApp Cloud API](https://developers.facebook.com/docs/whatsapp/cloud-api/) を優先してください。',
    steps: [
      { name: '予約窓口の番号で試してもよい？', text: warningJa + '\n\nグループごとに受信後のデータを絞り込んでも、端末の閲覧範囲は変わりません。宿泊者名や電話番号が入った予約メッセージをテストに使うのは避けましょう。' + privacyJa },
      { name: '予約情報を含まないテスト文を用意する', text: '試す場合は、専用番号に「テスト送信です。チェックイン前に荷物を預けられますか？」と送り、自分のパソコンで送信者と本文を照合できれば完了です。受信したメッセージはローカルのキューに入ります。返信の要否を判断して処理するには別のプログラムが必要です。' },
      { name: '一つ目のターミナルで受信を続ける', text: '先に libmagic をインストールします。macOS では `brew install libmagic`、Debian・Ubuntu では `apt install libmagic1` を実行してください。続いて WhatsApp 用の追加パッケージを入れ、受信を開始します。専用番号のスマートフォンで WhatsApp の「リンク済みデバイス」で端末を追加し、表示された QR コードを読み取ります。このターミナルは開いたままにします。', code: listen },
      { name: 'もう一つのターミナルでテスト文を照合する', text: '別の端末から専用番号へテスト文を送ります。受信中のパソコンで別のターミナルを開き、接続を確認してからキューの先頭のメッセージを JSON で取り出します。先に届いた別のメッセージかもしれません。エージェントに渡す前に、送信者と本文の両方を確認してください。次の操作で返信が送られることはありません。', code: receive },
    ],
    faq: [
      ['自分が WhatsApp で Muse に質問するだけでも専用番号が必要ですか？', 'この受信設定も ConnectOnion も不要です。[Meta の Muse 製品ページ](https://ai.meta.com/muse/)をご覧ください。'],
      ['受信できたら Muse との連携も完了ですか？', '確認できたのはパソコンでの受信までです。Muse から CLI を実行できるかは未検証です。' + skillsJa],
    ],
    related: [['アプリ別の連携条件', '/ja/guides/muse-integrations'], ['CLI と MCP の使い分け', '/ja/guides/cli-vs-mcp'], ['WeChat で確認できる履歴', '/ja/guides/muse-wechat']],
    keywords: ['Muse WhatsApp 連携', 'WhatsApp 使い方', 'WhatsApp 自動返信'],
    updated, checked: checkedJa,
  },
  'muse-wechat': {
    slug: 'muse-wechat',
    title: 'Muse と WeChat（微信）の連携は可能？ Mac で納期のやり取りを探す',
    seoTitle: 'Muse と WeChat（微信）の連携｜Mac での履歴検索と制限 | ConnectOnion',
    description: '中国の仕入先と決めた納期を、Mac 版 WeChat の履歴から探す手順です。初回に必要な権限とアカウントのリスク、Muse 側で未確認の点も説明します。',
    answer: '「上海の仕入先が出荷日を変更したのはいつ？」と聞かれたら、まず履歴が残っている端末を確認します。iPhone にしかない会話は読めません。' + wechatJa + ' Muse と WeChat の標準連携も、Muse からのコマンド実行も確認できていません。',
    steps: [
      { name: '会社の Mac で実行してよいか判断する', text: '初回の読み取りにはフルディスクアクセスが必要です。`co wechat key capture` は再署名した WeChat のコピーを起動します。Tencent のサポート対象外で、利用規約に抵触するおそれがあります。[初回設定の注意事項（英語）](/cli/wechat)を読み、社内で許可が得られ、アカウントへのリスクを受け入れられる場合に限って進めてください。' },
      { name: '仕入先とやり取りしたアカウントで確認する', text: 'Mac 版 WeChat をインストールし、該当のアカウントにログインします。同じ Mac のターミナルで、履歴の読み取りに必要な環境が整っているか調べます。', code: 'pip install connectonion\nco init\nco wechat doctor' },
      { name: '会話を絞って「出荷日」を探す', text: '初回の鍵の取得後、一覧から相手を確認します。下の例では一覧の 1 番の直近 50 件を読みます。実際の番号に置き換えてください。最後のコマンドはすべての会話から「出荷日」を探します。英語の請求書なら `co wechat search invoice` と入力します。相手が中国語で書いている場合は「发货日」など、実際の文面に合わせて検索語を変えてください。', code: 'co wechat key capture\nco wechat\nco wechat read 1 --limit 50\nco wechat search 出荷日' },
      { name: '社内に共有するのはどこまで？', text: '納期の確認なら、該当する日付と変更点だけを抜き出しましょう。履歴全体を渡すと、別案件の金額や担当者の携帯番号まで含まれることがあります。' + privacyJa },
    ],
    faq: [
      ['Mac で Muse がアプリを操作できれば、履歴検索も頼めますか？', '[Meta の Mac 向けヘルプ](https://www.meta.com/help/superintelligence/1126304576638594/)にはファイルやアプリの操作、クリックや文字入力の説明がありますが、ターミナルでの実行については記載がありません。同じ Mac でシェルを使える Claude Code や Codex からは実行できます。'],
      ['WeChat の連絡先に Muse を追加して返信を頼めますか？', 'この CLI では追加も返信もできません。[Meta の製品ページ](https://ai.meta.com/muse/)が案内している会話の窓口は Muse アプリと WhatsApp です。'],
      ['「Muse WeChat link skill」は公式の連携機能ですか？', 'コミュニティが公開しているスキルです。Meta の標準機能としては確認できず、このガイドでは導入も動作確認もしていません。'],
    ],
    related: [['アプリ別の連携条件', '/ja/guides/muse-integrations'], ['WhatsApp の受信と返信', '/ja/guides/muse-whatsapp'], ['CLI と MCP の使い分け', '/ja/guides/cli-vs-mcp']],
    keywords: ['Muse WeChat 連携', 'WeChat 履歴検索', 'Muse 微信', 'Muse WeChat link skill'],
    updated, checked: checkedJa,
  },
}
