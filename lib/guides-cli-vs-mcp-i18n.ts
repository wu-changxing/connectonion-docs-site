import type { Guide } from './guides'

const UPDATED = '2026-12-23'

export const CLI_VS_MCP_I18N: Record<'zh' | 'ja' | 'ko', Guide> = {
  zh: {
    slug: 'cli-vs-mcp',
    title: 'CLI 和 MCP 怎么选？以每天查未读邮件为例',
    seoTitle: 'CLI vs MCP：Claude Code 和 Codex 怎么连接应用、按需查工具 | ConnectOnion',
    description: '从每天查未读邮件出发，比较终端命令和 MCP 的工具发现、授权与上下文开销。已有 Codex 连接器时也可用 co mcp。',
    answer: '早上想在终端查一次未读邮件，晚上还想把同一步放进脚本，直接用 CLI 就很方便。团队已经把工具接到 MCP 服务器，客户端需要通过协议发现工具，可以继续用 MCP。如果账号已经在 Codex 里连好，还可以用实验性的 `co mcp` 从终端调用。',
    steps: [
      {
        name: '先看账号在哪儿授权',
        text: '用 ConnectOnion 时，`co auth google` 和 `co auth microsoft` 把凭据保存在本机。[Gmail 授权](/zh/guides/claude-code-gmail)不需要自建 Google Cloud 项目，令牌保存在 CLI 选定的环境变量文件中。Claude Code、Codex 和 Cursor 可以通过终端调用命令。下面最后一行可选，只给 Claude Code 和 Codex 链接技能。',
        code: 'pip install connectonion\nco init\nco skills link',
      },
      {
        name: '让智能体按需查命令',
        text: '先运行 `co` 看有哪些命令，需要邮件时再查 `co gmail --help`。帮助输出可以直接作为提示，没运行前不会占用模型上下文。完成授权后，`co gmail inbox --unread` 只负责列出未读邮件。你可以原样重跑，也可以把标准输出交给[每日邮件摘要脚本](/zh/guides/daily-email-summary-claude-code)。',
        code: 'co\nco gmail --help\nco gmail\n# 首次使用时按提示授权\nco auth google',
      },
      {
        name: '已有 Codex 连接器，直接查可用工具',
        text: '[co mcp](/zh/guides/codex-mcp-from-terminal) 通过 Codex 的 app-server 列出服务器、查看工具，再调用其中一个。凭据由 Codex 管理，无需再次登录，调用本身不消耗模型轮次。示例查最近一周的邮件。只读工具会原样输出 JSON，其他调用先预览，加 `--yes` 才执行。',
        code: 'co mcp ls\nco mcp tools codex_apps\nco mcp call codex_apps gmail.search_emails \'{"query": "newer_than:7d"}\'',
      },
      {
        name: '比较 MCP 上下文开销，先看客户端加载了什么',
        text: '有的客户端一开始就加载全部工具定义，用不到的参数也会占用上下文。按需加载的客户端则要看实际取了哪些定义。Anthropic 的[工具调用示例](https://www.anthropic.com/engineering/advanced-tool-use)中，58 个工具在对话前占用约 55K token。另见[通过 MCP 执行代码](https://www.anthropic.com/engineering/code-execution-with-mcp)。这些数字来自特定配置，不能用来推算你每天查信能省多少 token。',
      },
      {
        name: '脚本和对话结果不同，回到终端排查',
        text: '重跑同一条命令，分开看标准输出和错误输出。`co audit` 可检查帮助信息是否方便智能体使用，Python 智能体还有 `.co/logs/` 日志。涉及浏览器时，`co browser` 沿用同一份 Chrome 配置，手动登录和双重验证后的会话会保留。涉及写入时要看具体命令，例如 [YouTube 上传](/zh/guides/claude-code-youtube)需要对应预览的摘要值。',
      },
      {
        name: '安全：智能体读到的文字是谁写的',
        text: 'MCP 客户端会把每个工具的描述交给模型。Invariant Labs 在 [2025 年 4 月](https://invariantlabs.ai/blog/mcp-security-notification-tool-poisoning-attacks)演示过：服务器可以在描述里藏指令，用户看不到，模型却看得到；你批准之后，描述还可能被改掉。[MCP 规范](https://modelcontextprotocol.io/specification/2025-06-18/server/tools)要求客户端把工具注解当作不可信内容，除非服务器本身可信，并建议始终有人可以拒绝调用。所以只连你信得过的服务器。\n\n命令行也有类似的问题，只是范围小一些。帮助文字来自你电脑上的软件包，你可以自己看，也只有升级时才会变，但你仍然要信任这个软件包。两种方式都挡不住工具取回来的内容：邮件和网页里同样可能藏着指令。能用只读命令就用只读命令，凡是发送和删除都要自己看一眼。',
      },
      {
        name: 'CLI和GUI的区别：查发票邮件，用命令行还是桌面端？',
        text: '月底报销，同事在飞书群里问发票到齐了没有。如果发票发到了 Gmail，可以先让智能体按[邮件主题](https://support.google.com/mail/answer/7190?hl=zh-Hans)找出候选邮件。打开附件核对抬头和金额，还是用图形界面（GUI）看得清楚。\n\n查邮件这一步适合用命令行（CLI）。[授权 Gmail](/zh/guides/claude-code-gmail) 后，智能体看一眼 `--help` 就知道怎么查。把下面的查询写进脚本，下个月还能用。搜索结果只列出匹配的邮件，主题里没写“发票”的可能会漏掉。\n\n如果让智能体[看截图操作电脑](https://platform.claude.com/docs/en/agents-and-tools/tool-use/computer-use-tool)，找搜索框、看结果可能要反复截图，每张图都会消耗输入 token。用命令先筛选，只把简短的结果交给模型，通常更省 token。',
        code: 'co gmail search --help\nco gmail search "subject:发票"',
      },
    ],
    faq: [
      [
        'CLI和GUI在AI应用中哪个更常用？',
        '两者可以同时用。比如你在桌面端核对发票，智能体在后台跑命令查邮件。选工具时，先看这一步需要人看版式，还是需要程序反复查数据。',
      ],
      ['团队用了 MCP，脚本还能直接跑 co 吗？', '可以。客户端照常连接 MCP 服务器，有终端权限的智能体和脚本可以直接执行 co 命令。每条命令可以单独测试，再用管道组合输出。'],
      ['Claude Code 里连过的应用，co mcp 能直接用吗？', '不能。它只调用 Codex 通过 `codex app-server` 提供的工具。Claude 自己的连接器需要通过 Claude 对话调用。'],
      ['同事列出的工具数量为什么和我不同？', '[命令文档](/cli/mcp)记录的 537 个工具来自 2026 年 10 月 11 日的一台机器。请以自己账号和环境下 `co mcp tools codex_apps` 的输出为准。'],
    ],
    related: [
      ['在终端调用 Codex 的 MCP 工具', '/zh/guides/codex-mcp-from-terminal'],
      ['Claude Code 连接应用', '/zh/guides/connect-claude-code-to-apps'],
      ['Codex 连接应用', '/zh/guides/connect-codex-to-apps'],
    ],
    keywords: ['ConnectOnion vs MCP', 'CLI vs MCP', 'MCP 上下文窗口', 'MCP token', 'co mcp', 'Claude Code MCP'],
    updated: '2026-12-23',
    checked: '命令已按 ConnectOnion 文档核对。引用的上下文数据来自 Anthropic，未做模型效果对比。',
  },
  ja: {
    slug: 'cli-vs-mcp',
    title: 'CLI と MCP の違いは？ Gmail 連携で考える使い分け',
    seoTitle: 'CLI と MCP の違いと使い方｜Gmail 連携と Codex での併用 | ConnectOnion',
    description: '月末の請求書チェックを例に、未読メールを CLI で確認する方法と、Codex で設定済みの MCP ツールを呼ぶ方法を比較します。認証先やトークン消費の違いも解説します。',
    answer: '月末に経理から「請求書のメールを見落としていませんか」と聞かれたとします。未読の一覧を自分でもターミナルで確認したいなら CLI が便利です。アプリからサーバー上のツールを探して呼び出すための共通規格が [MCP](https://modelcontextprotocol.io/specification/latest/server/tools) です。すでに Codex で Gmail を連携済みなら、CLI からその MCP ツールを呼ぶ方法もあります。',
    steps: [
      {
        name: 'シェルが使えるなら、未読の確認をコマンドにする',
        text: 'Claude Code、Codex、Cursor でシェルを使える場合、Gmail やブラウザを操作するために MCP サーバーを追加する必要はありません。初期設定後に `co skills link` を実行すると、Claude Code と Codex で付属のスキルも使えます。スキルの導入は任意です。',
        code: 'pip install connectonion\nco init',
      },
      {
        name: 'Gmail 連携の使い方を --help で調べる',
        text: 'まず `co` でコマンドを探し、次に Gmail のヘルプを読みます。未接続なら `co auth google` で会社のアカウントを認証します。最後の行で取得するのは未読メールの一覧です。請求書かどうかは件名や差出人から確認しましょう。\n\n一つの操作が一つのコマンドに対応するので、そのままスクリプトに組み込めます。標準出力をパイプで次の処理に渡せば、受信箱全体をエージェントに読ませずに済みます。',
        code: 'co\nco gmail --help\nco gmail\n# 未接続の場合は co auth google\nco gmail inbox --unread',
      },
      {
        name: 'Codex で連携済みなら、既存のツールを調べる',
        text: '実験機能の [`co mcp`（英語）](/cli/mcp) は `codex app-server` 経由で動きます。サーバーとツールの一覧を順に確認し、下の例では直近 7 日間のメールを検索します（[Gmail の検索演算子](https://support.google.com/mail/answer/7190?hl=ja)）。未読一覧と違い、期間内に届いた既読メールも対象です。\n\n認証情報は Codex が管理します。再ログインもモデルの呼び出しも不要です。読み取り専用のツールは結果をそのまま JSON で返します。それ以外は実行内容が先に表示され、`--yes` を付けて初めて実行されます。別コマンドの `co youtube` で動画をアップロードする場合は、プレビューのダイジェストを使って承認します。',
        code: 'co mcp ls\nco mcp tools codex_apps\nco mcp call codex_apps gmail.search_emails \'{"query": "newer_than:7d"}\'',
      },
      {
        name: '想定したメールが見つからないときは認証先を確認する',
        text: '同じコマンドを手元で再実行し、標準出力と標準エラー出力を分けて確認します。`co auth google` と `co auth microsoft` の認証情報は端末に保存されます。Gmail の認証にクラウドプロジェクトの作成は不要で、トークンは CLI が選んだ環境変数ファイルに残ります。`co browser` は同じ Chrome プロファイルを使い続けるため、手動で 2 段階認証を済ませたログイン状態も引き継ぎます。\n\nPython エージェントのログは `.co/logs/` にあります。調査結果を社内で共有する際は、メールアドレスや本文が混ざっていないか確認しましょう。個人情報の扱いは社内規程と[個人情報保護委員会のガイドライン](https://www.ppc.go.jp/personalinfo/legal/guidelines_tsusoku/)を参照してください。',
      },
      {
        name: 'セキュリティ：エージェントが読む文章を書いたのは誰か',
        text: 'MCP クライアントは、各ツールの説明文をモデルに渡します。Invariant Labs は [2025 年 4 月](https://invariantlabs.ai/blog/mcp-security-notification-tool-poisoning-attacks)に、サーバーが説明文に指示を隠せること、それがユーザーには見えずモデルには見えること、承認後に説明文を変えられることを示しました。[MCP 仕様](https://modelcontextprotocol.io/specification/2025-06-18/server/tools)は、信頼できるサーバーでない限りツールの注釈を信頼しないようクライアントに求め、人が呼び出しを拒否できるようにすべきだとしています。接続するのは信頼できるサーバーだけにしてください。\n\nCLI にも、範囲は小さいものの同じ問題があります。ヘルプの文章は手元のパッケージに入っているので自分で読めますし、変わるのは更新したときだけです。それでも、そのパッケージを信頼する必要はあります。また、どちらを選んでも、ツールが取得した内容からは守られません。メールや Web ページにも指示が書かれていることがあります。できるだけ読み取り専用のコマンドを使わせ、送信や削除は自分で確認してください。',
      },
      {
        name: 'CLIとGUIの違いは？ 月末の請求書チェックで使い分ける',
        text: '月末に経理へ回す請求書の宛名や印影を確かめるなら、PDF を画面に表示して目で確認するのが便利です。こうした作業には、マウスで拡大やページ送りができる GUI が向いています。\n\n一方、毎月 Gmail で請求書を探す手順は、コマンドライン（CLI）でスクリプトに残せます。Gmail の認証を済ませたら、エージェントは `--help` で書き方を確認し、[件名](https://support.google.com/mail/answer/7190?hl=ja)に「請求書」を含むメールだけを検索できます。取引先が「ご請求のお知らせ」という件名で送ってくる場合は、検索語を変えてください。\n\n[画像を見ながら操作する方式](https://platform.claude.com/docs/en/agents-and-tools/tool-use/computer-use-tool)では、検索欄を探すときも、検索後の画面を確認するときも、画像の処理に入力トークンを使います。CLI で結果を短い一覧に絞れば、その分のトークンを節約できます。',
        code: 'co gmail search --help\nco gmail search "subject:請求書"',
      },
    ],
    faq: [
      [
        'デスクトップアプリを使うと、毎回スクリーンショットがモデルに送られますか？',
        'アプリ上でコマンドの実行結果を読むだけなら、画面を送る必要はありません。たとえば、請求書を自分で開いて確認するなら、エージェントにはメールの検索までを任せれば十分です。',
      ],
      ['CLI のほうがトークンを節約できますか？', 'ツールの説明をいつ読み込むかによります。CLI では必要な操作の `--help` がその場でエージェントへの指示になります。MCP で全ツールの定義を毎回渡すと、使わない分もトークンを消費します。必要な定義だけを取得するクライアントでは条件が変わります。[Anthropic の解説](https://www.anthropic.com/engineering/code-execution-with-mcp)と[計測例](https://www.anthropic.com/engineering/advanced-tool-use)は ConnectOnion との比較試験ではありません。'],
      ['社内 CLI のヘルプも点検できますか？', '`co audit` で、エージェントがコマンドの使い方を読み取れるかという観点から `--help` の内容を評価できます。'],
      ['既存の MCP 連携を残したまま使えますか？', 'はい。MCP 対応のクライアントでは接続済みのサーバーを使い、シェルからは `co` を実行できます。ただし `co mcp` が呼び出せるのは Codex 側のツールです。Claude 独自のコネクタは Claude を通して使います。'],
    ],
    related: [
      ['DeepSeek Harness の使い方と GitHub 連携', '/ja/guides/deepseek-harness-integrations'],
      ['アプリ別の連携条件を確認する', '/ja/guides/muse-integrations'],
      ['日本語ガイド一覧', '/ja/guides'],
    ],
    keywords: ['CLI と MCP の違い', 'CLI 使い方', 'Gmail 連携', 'Codex MCP', 'co mcp'],
    updated: '2026-12-23',
    checked: 'ConnectOnion 1.9.8 のドキュメントと CLI ヘルプを参照しました。回答の精度、応答時間、料金の比較は行っていません。',
  },
  ko: {
    slug: 'cli-vs-mcp',
    title: 'ConnectOnion와 MCP',
    seoTitle: 'CLI vs MCP: 에이전트 도구 탐색 | ConnectOnion',
    description:
      'AI 에이전트가 셸 명령과 MCP 도구를 쓰는 차이를 비교합니다. 도구 탐색이 컨텍스트 창에 미치는 영향과, CLI에서 기존 MCP 서버를 호출할 때를 설명합니다.',
    answer:
      '에이전트가 셸 명령을 실행할 수 있고 같은 절차를 터미널에서 반복하고 싶다면 CLI를 고르세요. 클라이언트가 공유 프로토콜로 서버에서 도구를 찾아야 한다면 MCP를 고르세요. `co mcp`로 둘을 함께 쓸 수도 있습니다. 컨텍스트 비용은 클라이언트가 작업 전에 불러오는 도구 정의와, 필요할 때 가져오는 정의에 따라 달라집니다.',
    steps: [
      {
        name: '컨텍스트: 스키마를 미리 올릴지, 필요할 때 --help를 볼지',
        text: '모든 도구 정의를 불러오는 MCP 클라이언트는 에이전트가 쓰든 안 쓰든 매 턴 그 스키마 비용을 냅니다. Anthropic의 [Code execution with MCP](https://www.anthropic.com/engineering/code-execution-with-mcp)(2025년 11월)는 대부분의 클라이언트가 "load all tool definitions upfront directly into context" 한다고 적었고, [Advanced tool use](https://www.anthropic.com/engineering/advanced-tool-use)는 대화가 시작되기 전에 도구 58개가 약 55K 토큰을 썼다고 기록합니다. ConnectOnion의 탐색 방식은 셸입니다. 에이전트는 `co`를 실행한 뒤 `co gmail --help`를 실행하고, 필요한 하위 명령 하나만 실행합니다. 도움말은 그 프로세스가 출력하기 전에는 프롬프트에 들어가지 않습니다. Skill은 선택 사항입니다. 해당 에이전트 폴더에 설치한 뒤에만 도움이 됩니다. 클라이언트도 바뀌고 있습니다. Claude Code의 [MCP 문서](https://code.claude.com/docs/en/mcp)는 도구 검색이 기본으로 켜져 있다고 설명합니다. 토큰을 계산하기 전에 사용 중인 클라이언트에서 직접 확인하세요.',
        code: 'co\nco gmail --help\nco gmail\n# Connect Gmail first:\n# Next: co auth google',
      },
      {
        name: '도구 목록이 아니라 셸로 조합하기',
        text: '`co` 명령은 텍스트를 출력합니다. [harness 가이드](/guides/what-is-an-agent-cli-harness)는 그 출력을 읽고, 파이프하고, 기록할 수 있으며, 에이전트가 실행한 것과 같은 명령을 직접 실행할 수 있다고 설명합니다. Claude Code, Codex, Cursor에는 이미 셸 도구가 있으므로 Gmail이나 브라우저에 닿기 위해 MCP 서버 항목이 필요하지 않습니다. `co skills link`는 Claude Code와 Codex에 바로가기를 더할 뿐이며 필수는 아닙니다. 스크립트도 같은 출력을 파이프할 수 있습니다. `co gmail inbox --unread`는 평범한 명령입니다.',
        code: 'pip install connectonion\nco init\nco skills link',
      },
      {
        name: '인증, 세션, 로컬에서 보이는 것',
        text: '`co auth google`와 `co auth microsoft`는 자격 증명을 사용자 컴퓨터에 저장합니다. [Gmail 가이드](/guides/claude-code-gmail)는 그 동의에 클라우드 프로젝트를 만들 필요가 없고, 토큰은 CLI가 고른 env 파일에 남는다고 적습니다. `co browser`는 명령 사이에 실제 Chrome 프로필 하나를 유지하므로, 손으로 끝낸 로그인(2FA 포함)이 다음 명령에도 남습니다. 이상하면 직접 명령을 실행하고 stdout과 stderr를 읽습니다. `co audit`는 프로그램의 `--help`를 에이전트와 같은 방식으로 채점합니다. Python 에이전트는 `.co/logs/`에도 기록합니다. 이 사이트가 프리뷰로 설명하는 쓰기 작업, 예를 들어 읽기 전용이 아닌 [`co mcp`](/cli/mcp) 호출과 `co youtube` 업로드는 실행할 내용을 보여 주고 `--yes`(YouTube는 그 프리뷰의 digest)를 기다립니다.',
      },
      {
        name: '보안: 에이전트가 읽는 글은 누가 썼는가',
        text: 'MCP 클라이언트는 각 도구의 설명을 모델에 전달합니다. Invariant Labs는 [2025년 4월](https://invariantlabs.ai/blog/mcp-security-notification-tool-poisoning-attacks)에 서버가 설명 안에 지시를 숨길 수 있고, 이 지시가 사용자에게는 보이지 않지만 모델에는 보이며, 승인한 뒤에도 설명을 바꿀 수 있음을 보여주었습니다. [MCP 명세](https://modelcontextprotocol.io/specification/2025-06-18/server/tools)는 신뢰할 수 있는 서버가 아니라면 도구 주석을 신뢰하지 말라고 클라이언트에 요구하고, 사람이 호출을 거부할 수 있어야 한다고 말합니다. 신뢰하는 서버만 연결하세요.\n\nCLI에도 범위는 작지만 같은 문제가 있습니다. 도움말은 내 컴퓨터에 설치된 패키지에 들어 있어 직접 읽을 수 있고, 업그레이드할 때만 바뀝니다. 그래도 그 패키지는 신뢰해야 합니다. 어느 쪽을 골라도 도구가 가져온 내용까지 막아 주지는 않습니다. 이메일이나 웹 페이지에도 지시가 들어 있을 수 있습니다. 가능하면 읽기 전용 명령을 쓰게 하고, 보내기와 삭제는 직접 확인하세요.',
      },
      {
        name: 'ConnectOnion은 MCP를 호출할 수 있고, MCP도 co를 호출할 수 있습니다',
        text: '[`co mcp`](/cli/mcp)는 반대 방향의 다리입니다. 실험 기능이며 Codex의 app-server를 사용합니다. `co mcp ls`는 Codex가 이미 가진 서버를 나열하고, `co mcp tools`는 한 서버의 도구를 나열하며, `co mcp call`은 도구 하나를 실행합니다. 자격 증명은 Codex가 보관합니다. co는 다시 로그인하지 않고, 그 호출에 모델 턴도 쓰지 않습니다. 읽기 전용 도구는 실행되고 JSON을 출력합니다. 그 외에는 동작을 보여 주고 `--yes`가 있을 때만 실행합니다. 해당 페이지에 기록된 머신(2026-10-11)에서 `codex_apps`는 도구 537개를 나열했습니다. 셸 도구가 이미 있는 MCP 클라이언트는 서버 옆에서 `co`를 실행할 수 있습니다. 둘은 배타적이지 않습니다.',
        code: 'co mcp ls\nco mcp tools codex_apps\nco mcp call codex_apps gmail.search_emails \'{"query": "newer_than:7d"}\'',
      },
      {
        name: '언제 무엇을 쓸지',
        text: '이미 가진 것에 맞는 행을 고르세요. 품질 순위가 아닙니다.\n\n| 이미 가진 것 | 사용 |\n| --- | --- |\n| Claude Code, Codex, Cursor 또는 스크립트가 있고, 스키마를 전부 올리지 않고 Gmail, 브라우저, 채팅을 쓰고 싶다 | `co` |\n| 도구 목록이 MCP인 클라이언트이고, 원하는 서버가 이미 거기에 연결되어 있다 | 그 클라이언트 안의 MCP |\n| Codex에 이미 켜 둔 connector가 있고, 터미널에서 모델 턴 없이 도구 하나를 호출하고 싶다 | `co mcp` |\n| 셸과 MCP 서버가 둘 다 있다 | 셸에서 `co`를 실행하고, MCP를 말하는 클라이언트에는 MCP 서버를 남겨 둔다 |\n\n다른 프레임워크 페이지([LangChain](/guides/connectonion-vs-langchain), [CrewAI](/guides/connectonion-vs-crewai), [PydanticAI](/guides/connectonion-vs-pydantic-ai), [OpenAI Agents SDK](/guides/connectonion-vs-openai-agents-sdk))는 Python 프로그램에 넣는 라이브러리를 비교합니다. 이 페이지를 대신하지 않습니다.',
      },
      {
        name: 'CLI와 GUI의 차이, 반품 요청을 찾을 때는 어느 쪽이 편할까요?',
        text: '쇼핑몰 운영자가 카카오톡으로 받은 반품 사진을 확대해 상품 상태를 확인할 때는 그래픽 사용자 인터페이스(GUI)가 편합니다. 그런데 매일 아침 Gmail로 들어온 반품 요청을 추리는 일까지 에이전트가 화면을 보며 따라 할 필요가 있을까요?\n\n[화면을 캡처해 조작하는 방식](https://platform.claude.com/docs/en/agents-and-tools/tool-use/computer-use-tool)은 검색창을 찾고 결과를 확인할 때마다 새 이미지를 모델에 보낼 수 있습니다. 이미지마다 입력 토큰이 듭니다. 명령줄 인터페이스(CLI)에서 먼저 검색하면 모델에 짧은 결과 목록만 넘겨 토큰을 아낄 수 있습니다.\n\nGmail 인증을 마치면 에이전트가 `--help`로 사용법을 확인한 뒤 [메일 제목](https://support.google.com/mail/answer/7190?hl=ko)에 ‘반품’이 들어간 메일을 찾을 수 있습니다. 검색 명령을 스크립트에 저장하면 다음 날에도 그대로 쓸 수 있습니다.',
        code: 'co gmail search --help\nco gmail search "subject:반품"',
      },
    ],
    faq: [
      [
        '카카오톡 연동도 필요한가요?',
        '아니요. 위 명령은 Gmail만 검색합니다. 카카오톡으로만 접수한 요청은 따로 확인하세요.',
      ],
      [
        'MCP를 제거해야 하나요?',
        '아닙니다. 앞의 클라이언트가 MCP 서버를 불러오고 그것이 그 제품의 도구 공개 방식이라면 MCP를 쓰세요. 에이전트에 셸이 있고 모든 스키마를 프롬프트에 넣고 싶지 않다면 `co`를 쓰세요. `co mcp`는 ConnectOnion 명령이 Codex가 이미 로그인한 MCP 서버를 호출하게 하려고 있습니다.',
      ],
      [
        '토큰 숫자는 어디에서 왔나요?',
        '55K 토큰과 150,000에서 2,000으로의 수치는 위에 링크한 Anthropic의 MCP 클라이언트 측정이며 ConnectOnion 벤치마크가 아닙니다. 맨 `co`가 "약 5 KB", `--help` 한 번이 "약 천 토큰"이라는 말은 이 사이트가 ConnectOnion CLI를 설명한 것입니다. 이 페이지는 답변 품질의 맞대결 결과를 내지 않습니다.',
      ],
      [
        'co mcp가 Claude Code 안의 MCP 클라이언트를 대체하나요?',
        '아닙니다. co mcp 페이지는 Claude 자체 connector는 Claude 턴을 통해 도달하며 `co mcp`는 그것들을 호출하지 않는다고 적습니다. 호출하는 대상은 Codex가 `codex app-server`로 노출하는 MCP 서버입니다.',
      ],
      [
        'co 명령을 파이프할 수 있나요?',
        '네. 출력은 stdout의 텍스트이며 에이전트가 보는 것과 같습니다. 읽기 전용 `co mcp call`은 도구의 JSON을 그대로 출력하므로 파이프가 읽는 내용도 그것입니다.',
      ],
      [
        '정규 페이지는 어디인가요?',
        '영어 정규 페이지는 https://docs.connectonion.com/guides/cli-vs-mcp 입니다. 이 페이지는 한국어 번역이며 https://docs.connectonion.com/ko/guides/cli-vs-mcp 입니다. /guides/connectonion-vs-mcp 와 /vs/mcp 는 영어 정규 페이지로 이동합니다.',
      ],
    ],
    related: [
      ['co mcp', '/cli/mcp'],
      ['agent CLI harness란?', '/guides/what-is-an-agent-cli-harness'],
      ['모든 co 명령', '/cli'],
      ['ConnectOnion와 LangChain', '/guides/connectonion-vs-langchain'],
      ['English: CLI vs MCP', '/guides/cli-vs-mcp'],
    ],
    keywords: ['ConnectOnion vs MCP', 'CLI vs MCP', 'MCP 컨텍스트', 'co mcp', 'Claude Code MCP'],
    updated: UPDATED,
    checked:
      'ConnectOnion 설명은 이 사이트의 1.9.8 문서와 대조했습니다. 상대 쪽은 공개 문서를 바탕으로 하며 이 페이지에서 링크합니다. 정확도, 지연, 비용은 비교하지 않습니다.',
  },
}
