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

const checkedJa = '各コマンドは ConnectOnion のガイドと CLI ヘルプで確認しました。Muse からの実行は未検証です。'
const privacyJa = '個人情報を扱う場合は、社内規程と[個人情報保護委員会の個人情報保護法ガイドライン](https://www.ppc.go.jp/personalinfo/legal/guidelines_tsusoku/)を参照し、利用目的や外部サービスに渡せる範囲を確認してください。'
const warningJa = 'リンクした端末からは、そのアカウントの全チャットが見えます。必ず専用番号を用意し、個人の番号や従業員が普段使う番号は使わないでください。一般向けアプリの自動操作は [WhatsApp Business Messaging Policy](https://business.whatsapp.com/policy) に違反し、Meta が番号を利用停止にするおそれがあります。'
const wechatJa = '`co wechat` は macOS 専用です。自分のチャットの一覧表示・閲覧・検索と連絡先の検索ができます。読み取り専用のため、送信・返信・削除はできません。'
const skillsJa = 'シェルを使えるエージェントなら CLI を直接実行できます。`co skills link` で付属のスキルをリンクできるのは Claude Code と Codex です。Muse の設定は変わりません。'

export const MUSE_GUIDES_JA: Record<string, Guide> = {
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
    ],
    faq: [
      ['LINE 連携にも同じコマンドが使えますか？', 'いいえ。ConnectOnion に LINE 用のコマンドはありません。国内の窓口で LINE を使っている場合、そのやり取りは上記の未読一覧には含まれません。'],
      ['クラウド環境にインストールすれば、手元の WeChat も検索できますか？', 'クラウド側には Mac の履歴がありません。WeChat にログインした Mac 上でコマンドを実行できることが条件です。'],
      ['Muse で使うには MCP サーバーやスキルの設定が必要ですか？', skillsJa],
    ],
    related: [['CLI と MCP の使い分け', '/ja/guides/cli-vs-mcp'], ['WhatsApp の専用番号で受信する', '/ja/guides/muse-whatsapp'], ['Mac で WeChat の履歴を調べる', '/ja/guides/muse-wechat']],
    keywords: ['Muse アプリ連携', 'Muse Gmail 連携', 'Muse Slack 連携', 'CLI 使い方'],
    updated, checked: checkedJa,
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
