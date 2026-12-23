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

export const MUSE_GUIDES: Guide[] = [
  {
    slug: 'muse-integrations',
    title: 'Which apps can I use with Muse and ConnectOnion?',
    seoTitle: 'Muse integrations by app and CLI command | ConnectOnion',
    description: 'Find the ConnectOnion command for WeChat, WhatsApp, Gmail, Outlook, Slack, Telegram, Feishu or Lark, and Google Drive. Check where each command can run.',
    answer: 'For Muse integrations, first check whether your agent can run a terminal command on the machine with access to the app. We have not verified shell access in Muse. The commands below run in ConnectOnion and do not add native connectors to Muse.',
    steps: [
      { name: 'Check where the command will run', text: 'Install on the machine you control. Run `co commands` yourself, then try the same request in your agent. If it cannot return the command list, use the terminal or an agent with shell access. Follow each app’s setup guide before accessing an account.', code: install },
      { name: 'Choose a chat account', text: '[Muse and WeChat](/guides/muse-wechat) covers [`co wechat`](/cli/wechat) on macOS only. It can list, read and search local chats and look up contacts. It cannot send, reply or delete.\n\n[Muse and WhatsApp](/guides/muse-whatsapp) explains how `co whatsapp` links a companion device. ' + warning },
      { name: 'Find mail or files', text: 'To find a receipt, list recent messages with [Gmail](/cli/gmail) (`co gmail inbox`) or [Outlook](/cli/outlook) (`co outlook inbox`). If the receipt is a shared file, list recent [Google Drive](/cli/gdrive) files with `co gdrive`.' },
      { name: 'Check a team inbox', text: 'After bot setup, list unread messages with [Slack](/cli/slack) (`co slack ls`), [Telegram](/cli/telegram) (`co telegram ls`) or [Feishu](/cli/feishu) (`co feishu ls`). For Lark, use `co lark ls`.' },
      skills,
    ],
    faq: [
      ['Does installing co give Muse access to my accounts?', 'No. You still need to authorize the app and allow the agent to run the command on that machine.'],
      ['Can a cloud agent read my Mac’s WeChat history?', 'Only if it can run the command on the signed-in Mac. Installing co on a cloud machine alone does not give it those files.'],
    ],
    related: [['Muse and WhatsApp', '/guides/muse-whatsapp'], ['Muse and WeChat', '/guides/muse-wechat'], ['Grok Bot vs Muse', '/guides/grok-bot-vs-muse']],
    keywords: ['Muse integrations', 'how to connect Muse to Gmail', 'Muse Outlook', 'Muse Slack', 'Muse Telegram', 'Muse Feishu', 'Muse Google Drive'],
    updated, checked,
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

const checkedZh = '命令已对照 ConnectOnion 帮助和应用文档核对，尚未验证 Muse 能否运行 co。'
const skillsZh: GuideStep = {
  name: '需要 Muse MCP 或技能吗？',
  text: '如果你在找 Muse MCP 或 skill，可以先试对应应用的 CLI。能运行终端命令的智能体可以直接调用它。`co skills link` 把 ConnectOnion 自带的技能链接到 Claude Code 和 Codex，不会配置 Muse。参见 [CLI 与 MCP](/zh/guides/cli-vs-mcp)。',
}
const warningZh = '务必使用专用号码，绝不要用个人号码或员工的主号。关联设备能看到该账号的所有聊天。自动操作消费版客户端违反 WhatsApp 的商业消息政策，Meta 可能会封号。关联前请阅读 [WhatsApp CLI 风险提示](/cli/whatsapp)。'

export const MUSE_GUIDES_ZH: Record<string, Guide> = {
  'muse-integrations': {
    slug: 'muse-integrations',
    title: 'Muse 能接入哪些应用？微信、WhatsApp、飞书和邮箱接入指南',
    seoTitle: 'Muse 接入微信、WhatsApp、飞书、Telegram 和邮箱 | ConnectOnion',
    description: '按应用查找 ConnectOnion 命令，了解微信、WhatsApp、Gmail、Outlook、Slack、Telegram、飞书、Lark 和 Google Drive 的使用条件。',
    answer: '先确认智能体能否在已授权的电脑上运行终端命令。我们还没有验证 Muse 能否执行命令。下面列出的是 ConnectOnion 的命令，安装后不会给 Muse 添加原生连接器。',
    steps: [
      { name: '确认命令在哪台电脑上运行', text: '在自己的电脑上安装，先运行 `co commands`，再让智能体执行同一条命令。如果它无法列出命令，就用终端或能执行命令的智能体。按对应应用的文档完成授权。', code: install },
      { name: '读取聊天记录', text: '[Muse 如何接入微信](/zh/guides/muse-wechat)介绍了 [`co wechat`](/cli/wechat)。它仅支持 macOS，只能列出、读取、搜索本机聊天和查找联系人，不能发送、回复或删除。\n\n[Muse 如何接入 WhatsApp](/zh/guides/muse-whatsapp)介绍了如何用 `co whatsapp` 关联设备。' + warningZh },
      { name: '查邮件和文件', text: '找发票时，用 [Gmail](/cli/gmail) 的 `co gmail inbox` 或 [Outlook](/cli/outlook) 的 `co outlook inbox` 查看最近的邮件。如果对方分享的是文件，用 `co gdrive` 查看 [Google Drive](/cli/gdrive) 最近的文件。' },
      { name: 'Muse 如何接入飞书、Telegram 或 Slack？', text: '先按文档配置机器人，再列出未读消息。[飞书](/cli/feishu)用 `co feishu ls`，海外版 Lark 用 `co lark ls`，[Telegram](/cli/telegram) 用 `co telegram ls`，[Slack](/cli/slack) 用 `co slack ls`。' },
      skillsZh,
    ],
    faq: [
      ['安装 co 后 Muse 就能读邮箱吗？', '还需要授权邮箱，并确认智能体可以在这台电脑上运行命令。'],
      ['搜“Muse 接入 QQ”能找到对应命令吗？', '当前命令列表中没有 `co qq`。'],
    ],
    related: [['Muse 和 WhatsApp', '/zh/guides/muse-whatsapp'], ['Muse 和微信', '/zh/guides/muse-wechat'], ['Grok Bot 和 Muse', '/zh/guides/grok-bot-vs-muse']],
    keywords: ['Muse 接入应用', 'Muse 接入飞书', 'Muse 接入 Telegram', 'Muse 连接微信'],
    updated, checked: checkedZh,
  },
  'muse-whatsapp': {
    slug: 'muse-whatsapp',
    title: 'Muse 如何接入 WhatsApp？',
    seoTitle: 'Muse 接入 WhatsApp：聊天与专用号码收件指南 | ConnectOnion',
    description: '想在 WhatsApp 里和 Muse 聊天，还是想在终端读取新消息？了解 co whatsapp 如何关联专用号码、测试收件，以及关联前的隐私和封号风险。',
    answer: '想在 WhatsApp 里和 Muse 聊天，请先看 [Meta 的 Muse 页面](https://ai.meta.com/muse/)，无需安装 ConnectOnion。想在终端收消息，可以用 `co whatsapp` 关联设备。它不会把消息转发给 Muse，我们也尚未验证 Muse 能否运行这条命令。',
    steps: [
      { name: '先评估关联风险', text: warningZh + ' 给客户发消息时，优先使用官方 WhatsApp Cloud API。' },
      { name: '用专用手机扫码', text: '先安装 libmagic。macOS 用 `brew install libmagic`，Debian 或 Ubuntu 用 `apt install libmagic1`。安装 WhatsApp 扩展并启动监听，在专用手机的“已关联设备”中选择“关联设备”，扫描终端二维码。保持监听运行。', code: listen },
      { name: '验证一条测试消息', text: '给专用号码发一条测试消息。在同一台电脑另开终端，检查连接，从队列取出下一条 JSON 消息。交给智能体之前先核对发送人和正文。这两条命令都不会回复消息。', code: receive },
      skillsZh,
    ],
    faq: [
      ['Muse 会自动回复吗？', '不会。监听程序把消息写入本地队列，还需要另一个程序读取并处理。'],
      ['能只关联一个群吗？', '关联设备能看到整个账号的聊天。事后过滤队列无法缩小设备的访问范围。'],
    ],
    related: [['WhatsApp CLI', '/cli/whatsapp'], ['Muse 应用接入指南', '/zh/guides/muse-integrations'], ['Muse 和微信', '/zh/guides/muse-wechat']],
    keywords: ['Muse 接入 WhatsApp', 'Muse WhatsApp MCP', 'Muse WhatsApp 技能'],
    updated, checked: checkedZh,
  },
}

const checkedJa = 'コマンドは ConnectOnion のヘルプと各アプリのガイドで確認しました。Muse からの実行は未検証です。'
const skillsJa: GuideStep = {
  name: 'Muse 用の MCP サーバーやスキルは必要？',
  text: 'Muse 用の MCP やスキルを探している方は、まず対象アプリの CLI を試してください。シェルを使えるエージェントなら直接実行できます。`co skills link` は ConnectOnion 付属のスキルを Claude Code と Codex にリンクします。Muse の設定は変わりません。[CLI と MCP の比較](/ja/guides/cli-vs-mcp)もご覧ください。',
}
const warningJa = '必ず専用番号を使い、個人の番号や従業員のメイン番号は絶対に使わないでください。リンクした端末からは全チャットが見えます。一般向けクライアントの自動操作は WhatsApp のビジネスメッセージングポリシーに違反し、Meta が番号を利用停止にする可能性があります。事前に [WhatsApp CLI の注意事項](/cli/whatsapp)をお読みください。'
const wechatJa = '`co wechat` は macOS 専用で読み取りのみです。自分のチャットの一覧表示、閲覧、検索、連絡先の検索ができます。送信、返信、削除はできません。'

export const MUSE_GUIDES_JA: Record<string, Guide> = {
  'muse-integrations': {
    slug: 'muse-integrations',
    title: 'Muse と連携できるアプリは？ アプリ別の CLI 一覧',
    seoTitle: 'Muse と連携できるアプリ一覧と CLI の使い方 | ConnectOnion',
    description: 'WeChat、WhatsApp、Gmail、Outlook、Slack、Telegram、Feishu、Lark、Google Drive で使える ConnectOnion のコマンドと実行条件を紹介します。',
    answer: 'まず、アプリへのアクセスを許可した端末でエージェントがコマンドを実行できるか確認してください。Muse での実行は未確認です。以下は ConnectOnion のコマンドで、Muse に標準の連携機能を追加するものではありません。',
    steps: [
      { name: '実行する端末を確認する', text: '自分の端末にインストールし、`co commands` を実行します。次にエージェントにも同じ操作を頼みます。一覧が表示されなければ、ターミナルかシェルを使えるエージェントで進めてください。各ガイドに従ってアプリを認証します。', code: install },
      { name: 'チャットを読む', text: wechatJa + ' [Muse と WeChat](/ja/guides/muse-wechat)と [WeChat CLI](/cli/wechat)に手順があります。\n\n[Muse と WhatsApp](/ja/guides/muse-whatsapp)では `co whatsapp` で別の端末をリンクします。' + warningJa },
      { name: 'メールやファイルを探す', text: '領収書を探すなら、[Gmail](/cli/gmail) は `co gmail inbox`、[Outlook](/cli/outlook) は `co outlook inbox` で最近のメールを確認します。共有ファイルの場合は `co gdrive` で [Google Drive](/cli/gdrive) の最近のファイルを表示します。' },
      { name: 'チームの未読メッセージを確認する', text: 'ボットを設定したら、[Slack](/cli/slack) は `co slack ls`、[Telegram](/cli/telegram) は `co telegram ls`、[Feishu](/cli/feishu) は `co feishu ls`、Lark は `co lark ls` で未読一覧を表示します。' },
      skillsJa,
    ],
    faq: [
      ['インストールだけで Muse がメールを読めますか？', 'メールの認証と、その端末でコマンドを実行できる環境が必要です。'],
      ['クラウドから Mac の WeChat 履歴を読めますか？', 'ログイン中の Mac 上でコマンドを実行する必要があります。クラウドへのインストールだけでは読めません。'],
    ],
    related: [['Muse と WhatsApp', '/ja/guides/muse-whatsapp'], ['Muse と WeChat', '/ja/guides/muse-wechat']],
    keywords: ['Muse 連携できるアプリ 一覧', 'Muse Gmail 連携', 'Muse Slack 連携'],
    updated, checked: checkedJa,
  },
  'muse-whatsapp': {
    slug: 'muse-whatsapp',
    title: 'Muse と WhatsApp を連携するには？',
    seoTitle: 'Muse と WhatsApp の連携と専用番号での受信 | ConnectOnion',
    description: 'WhatsApp で Muse と話す場合と、端末でメッセージを受信する場合の違い、専用番号のリンク方法、利用停止のリスクを解説します。',
    answer: 'WhatsApp で Muse と話すには [Meta の Muse ページ](https://ai.meta.com/muse/)をご覧ください。ConnectOnion は不要です。ターミナルで受信する場合は `co whatsapp` で端末をリンクします。メッセージは Muse に転送されません。Muse が CLI を実行できるかは未確認です。',
    steps: [
      { name: 'リンクする前にリスクを確認する', text: warningJa + ' 顧客とのやり取りには公式の WhatsApp Cloud API を優先してください。' },
      { name: '専用番号のスマートフォンで端末をリンクする', text: '先に macOS では `brew install libmagic`、Debian や Ubuntu では `apt install libmagic1` を実行します。次のコマンドで WhatsApp 拡張をインストールし、受信を開始します。スマートフォンの「リンク済みデバイス」から端末の追加を選び、ターミナルの QR コードを読み取ります。受信は続けたままにします。', code: listen },
      { name: 'テストメッセージを確認する', text: '専用番号にテストメッセージを送ります。同じ端末で別のターミナルを開き、接続を確認してキューから次のメッセージを JSON で取り出します。エージェントに渡す前に送信者と本文を確認してください。どちらのコマンドも返信しません。', code: receive },
      skillsJa,
    ],
    faq: [
      ['Muse が自動返信しますか？', 'いいえ。メッセージはローカルのキューに保存されます。返信には別のプログラムが必要です。'],
      ['一つのグループだけをリンクできますか？', 'リンクした端末にはアカウント全体のチャットが見えます。受信後の絞り込みではアクセス範囲を制限できません。'],
    ],
    related: [['WhatsApp CLI', '/cli/whatsapp'], ['Muse の連携一覧', '/ja/guides/muse-integrations'], ['Muse と WeChat', '/ja/guides/muse-wechat']],
    keywords: ['Muse WhatsApp 連携', 'Muse WhatsApp MCP', 'Muse WhatsApp スキル'],
    updated, checked: checkedJa,
  },
  'muse-wechat': {
    slug: 'muse-wechat',
    title: 'Muse と WeChat（微信）を連携できますか？',
    seoTitle: 'Muse と WeChat（微信）の連携と Mac での閲覧 | ConnectOnion',
    description: 'Muse の公開情報と、Mac で自分の WeChat 履歴を読む方法を紹介します。co wechat は読み取り専用で、送信、返信、削除はできません。',
    answer: 'Meta は Muse アプリと WhatsApp での会話を案内していますが、WeChat との標準連携は確認できません。' + wechatJa + ' Muse がログイン中の Mac でこのコマンドを実行できるかは未確認です。',
    steps: [
      { name: 'Meta の案内を確認する', text: '[Muse の製品ページ](https://ai.meta.com/muse/)には WhatsApp が登場します。[Mac 向けヘルプ](https://www.meta.com/help/superintelligence/1126304576638594/)にはファイルやアプリの操作、クリックや入力の説明がありますが、ターミナルの実行については記載がありません。' },
      { name: '読み取れる範囲を確認する', text: wechatJa + ' iPhone 内の履歴は読めません。Muse を WeChat の連絡先に追加する機能もありません。' },
      { name: 'Mac にインストールする', text: 'Mac 版 WeChat にログインしてから環境を確認します。', code: 'pip install connectonion\nco init\nco wechat doctor' },
      { name: '初回のアクセス許可とリスクを確認する', text: '初回はフルディスクアクセスが必要です。`co wechat key capture` は再署名した WeChat のコピーを実行します。Tencent のサポート対象外です。[Mac で履歴を読む手順](/guides/claude-code-wechat)を確認し、リスクを受け入れる場合のみ進めてください。', code: 'co wechat key capture\nco wechat\nco wechat read 1 --limit 50\nco wechat search invoice' },
      skillsJa,
    ],
    faq: [
      ['Muse WeChat link skill とは？', 'コミュニティが公開している連携用スキルです。Meta の標準機能としては確認できず、動作も未検証です。'],
      ['Muse から実行できない場合は？', '同じ Mac でシェルを使える Claude Code や Codex から実行できます。'],
      ['WeChat で返信できますか？', 'いいえ。送信、返信、削除はできません。'],
    ],
    related: [['WeChat CLI', '/cli/wechat'], ['Muse の連携一覧', '/ja/guides/muse-integrations'], ['Muse と WhatsApp', '/ja/guides/muse-whatsapp']],
    keywords: ['Muse WeChat 連携', 'Muse 微信', 'Muse WeChat link skill'],
    updated, checked: checkedJa,
  },
}
