import type { Guide } from './guides'

const UPDATED = '2026-12-18'

export const CLI_VS_MCP_I18N: Record<'zh' | 'ja' | 'ko', Guide> = {
  zh: {
    slug: 'cli-vs-mcp',
    title: 'ConnectOnion 与 MCP',
    seoTitle: 'CLI vs MCP：智能体如何发现工具 | ConnectOnion',
    description:
      '比较 AI 智能体使用 shell 命令和 MCP 工具的差别。看工具发现如何影响上下文窗口，以及何时从 CLI 调用已有的 MCP server。',
    answer:
      '如果智能体能跑 shell 命令，并且你希望同一套流程可以在终端里重复，就选 CLI。如果客户端必须通过共享协议从 server 发现工具，就选 MCP。两者可以用 `co mcp` 组合。上下文成本取决于客户端在任务开始前加载了哪些工具定义，以及哪些是按需获取的。',
    steps: [
      {
        name: '上下文：预先加载 schema，还是需要时再看 --help',
        text: '如果 MCP 客户端加载每一个工具定义，那么每一轮都要为这些 schema 付出代价，无论智能体用不用它们。Anthropic 的 [Code execution with MCP](https://www.anthropic.com/engineering/code-execution-with-mcp)（2025 年 11 月）写道，多数客户端会 "load all tool definitions upfront directly into context"；[Advanced tool use](https://www.anthropic.com/engineering/advanced-tool-use) 记录了 58 个工具在对话开始前约占 55K token。ConnectOnion 的发现方式是 shell。智能体先运行 `co`，再运行 `co gmail --help`，然后只运行它需要的那一条子命令。帮助文本在进程打印之前不会进入 prompt。Skill 是可选的：只有安装进该智能体自己的目录之后才有帮助。',
        code: 'co\nco gmail --help\nco gmail\n# Connect Gmail first:\n# Next: co auth google',
      },
      {
        name: '用 shell 组合，而不是一份工具清单',
        text: '`co` 命令打印文本。[harness 指南](/guides/what-is-an-agent-cli-harness)把这种输出描述为可以阅读、管道传递和记录的内容，并且你可以运行智能体刚跑过的同一条命令。Claude Code、Codex 和 Cursor 已经有 shell 工具，所以它们不需要一条 MCP server 配置就能访问 Gmail 或浏览器。`co skills link` 只是给 Claude Code 和 Codex 加一个快捷方式，并不是必需的。脚本也可以管道同一份输出：`co gmail inbox --unread` 就是一条普通命令。',
        code: 'pip install connectonion\nco init\nco skills link',
      },
      {
        name: '认证、会话，以及你在本地能看到什么',
        text: '`co auth google` 和 `co auth microsoft` 把凭证保存在你的电脑上。[Gmail 指南](/guides/claude-code-gmail)写明，这次授权不需要创建云项目，token 留在 CLI 选定的 env 文件里。`co browser` 在命令之间保持同一个真实 Chrome 配置，所以你手动完成的登录（包括 2FA）对下一条命令仍然有效。出问题时，你自己运行这条命令，阅读 stdout 和 stderr。`co audit` 按智能体的方式给程序的 `--help` 打分。Python 智能体还会写入 `.co/logs/`。本站记录为预览的写操作，包括非只读的 [`co mcp`](/cli/mcp) 调用和 `co youtube` 上传，会先打印将要执行的动作，并等待 `--yes`（YouTube 则等待该预览的 digest）。',
      },
      {
        name: 'ConnectOnion 可以调用 MCP，MCP 也可以调用 co',
        text: '[`co mcp`](/cli/mcp) 是另一方向的桥。它是实验性的，使用 Codex 的 app-server。`co mcp ls` 列出 Codex 已有的 server，`co mcp tools` 列出某个 server 的工具，`co mcp call` 运行其中一个工具。凭证由 Codex 持有。co 不会再登录一次，也不会为这次调用消耗一轮模型。只读工具会运行并打印 JSON。其他调用会先打印动作，只有加上 `--yes` 才执行。该页面记录的机器上（2026-10-11），`codex_apps` 列出了 537 个工具。已经有 shell 工具的 MCP 客户端可以在其 server 旁边运行 `co`。两者并不互斥。',
        code: 'co mcp ls\nco mcp tools codex_apps\nco mcp call codex_apps gmail.search_emails \'{"query": "newer_than:7d"}\'',
      },
      {
        name: '何时用哪一种',
        text: '按你已经拥有的东西选对应的行。这不是质量排名。\n\n| 你已经有 | 使用 |\n| --- | --- |\n| Claude Code、Codex、Cursor 或脚本，并且希望访问 Gmail、浏览器或聊天，而不加载全部 schema | `co` |\n| 工具列表来自 MCP 的客户端，并且你要的 server 已经接在那里 | 在该客户端里用 MCP |\n| Codex 里已经启用的 connector，并且你想从终端调用一个工具、不消耗模型轮次 | `co mcp` |\n| 既有 shell 也有 MCP server | 从 shell 运行 `co`，把 MCP server 留给讲 MCP 的客户端 |\n\n其他框架页面（[LangChain](/guides/connectonion-vs-langchain)、[CrewAI](/guides/connectonion-vs-crewai)、[PydanticAI](/guides/connectonion-vs-pydantic-ai)、[OpenAI Agents SDK](/guides/connectonion-vs-openai-agents-sdk)）比较的是嵌入 Python 程序的库。它们不能替代本页。',
      },
    ],
    faq: [
      [
        '我应该卸载 MCP 吗？',
        '不需要。当面前的客户端加载 MCP server，并且那就是该产品暴露工具的方式时，继续用 MCP。当智能体有 shell、并且你不想让每个 schema 都进入 prompt 时，用 `co`。`co mcp` 的存在，是为了让 ConnectOnion 命令调用 Codex 已经登录的 MCP server。',
      ],
      [
        '这些 token 数字从哪里来？',
        '55K token 以及 150,000 到 2,000 的数字是 Anthropic 对 MCP 客户端的测量，上文有链接，不是 ConnectOnion 的基准测试。裸 `co` “大约 5 KB”、一次 `--help` “大约一千 token” 是本站对 ConnectOnion CLI 的描述。本页不发布回答质量的对照结果。',
      ],
      [
        'co mcp 会取代 Claude Code 里的 MCP 客户端吗？',
        '不会。co mcp 页面写明，Claude 自己的 connector 要通过一轮 Claude 对话才能访问，`co mcp` 不会调用它们。它调用的是 Codex 通过 `codex app-server` 暴露的 MCP server。',
      ],
      [
        '我可以对 co 命令做管道吗？',
        '可以。输出是 stdout 上的文本，与智能体看到的相同。只读的 `co mcp call` 会原样打印工具的 JSON，管道读到的就是这份内容。',
      ],
      [
        '哪一页是规范页面？',
        '英文规范页是 https://docs.connectonion.com/guides/cli-vs-mcp。本页是它的简体中文译本：https://docs.connectonion.com/zh/guides/cli-vs-mcp。路径 /guides/connectonion-vs-mcp 和 /vs/mcp 会跳转到英文规范页。',
      ],
    ],
    related: [
      ['co mcp', '/cli/mcp'],
      ['什么是 agent CLI harness？', '/guides/what-is-an-agent-cli-harness'],
      ['全部 co 命令', '/cli'],
      ['ConnectOnion 与 LangChain', '/guides/connectonion-vs-langchain'],
      ['English: CLI vs MCP', '/guides/cli-vs-mcp'],
    ],
    keywords: ['ConnectOnion vs MCP', 'CLI vs MCP', 'MCP 上下文窗口', 'MCP token', 'co mcp', 'Claude Code MCP'],
    updated: UPDATED,
    checked:
      'ConnectOnion 的说法对照本站 1.9.8 文档核对。另一方根据其公开文档描述，并在本页给出链接。本页不比较准确率、延迟或成本。',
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
    ],
    faq: [
      ['CLI のほうがトークンを節約できますか？', 'ツールの説明をいつ読み込むかによります。CLI では必要な操作の `--help` がその場でエージェントへの指示になります。MCP で全ツールの定義を毎回渡すと、使わない分もトークンを消費します。必要な定義だけを取得するクライアントでは条件が変わります。[Anthropic の解説](https://www.anthropic.com/engineering/code-execution-with-mcp)と[計測例](https://www.anthropic.com/engineering/advanced-tool-use)は ConnectOnion との比較試験ではありません。'],
      ['社内 CLI のヘルプも点検できますか？', '`co audit` で、エージェントがコマンドの使い方を読み取れるかという観点から `--help` の内容を評価できます。'],
      ['既存の MCP 連携を残したまま使えますか？', 'はい。MCP 対応のクライアントでは接続済みのサーバーを使い、シェルからは `co` を実行できます。ただし `co mcp` が呼び出せるのは Codex 側のツールです。Claude 独自のコネクタは Claude を通して使います。'],
    ],
    related: [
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
        text: '모든 도구 정의를 불러오는 MCP 클라이언트는 에이전트가 쓰든 안 쓰든 매 턴 그 스키마 비용을 냅니다. Anthropic의 [Code execution with MCP](https://www.anthropic.com/engineering/code-execution-with-mcp)(2025년 11월)는 대부분의 클라이언트가 "load all tool definitions upfront directly into context" 한다고 적었고, [Advanced tool use](https://www.anthropic.com/engineering/advanced-tool-use)는 대화가 시작되기 전에 도구 58개가 약 55K 토큰을 썼다고 기록합니다. ConnectOnion의 탐색 방식은 셸입니다. 에이전트는 `co`를 실행한 뒤 `co gmail --help`를 실행하고, 필요한 하위 명령 하나만 실행합니다. 도움말은 그 프로세스가 출력하기 전에는 프롬프트에 들어가지 않습니다. Skill은 선택 사항입니다. 해당 에이전트 폴더에 설치한 뒤에만 도움이 됩니다.',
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
        name: 'ConnectOnion은 MCP를 호출할 수 있고, MCP도 co를 호출할 수 있습니다',
        text: '[`co mcp`](/cli/mcp)는 반대 방향의 다리입니다. 실험 기능이며 Codex의 app-server를 사용합니다. `co mcp ls`는 Codex가 이미 가진 서버를 나열하고, `co mcp tools`는 한 서버의 도구를 나열하며, `co mcp call`은 도구 하나를 실행합니다. 자격 증명은 Codex가 보관합니다. co는 다시 로그인하지 않고, 그 호출에 모델 턴도 쓰지 않습니다. 읽기 전용 도구는 실행되고 JSON을 출력합니다. 그 외에는 동작을 보여 주고 `--yes`가 있을 때만 실행합니다. 해당 페이지에 기록된 머신(2026-10-11)에서 `codex_apps`는 도구 537개를 나열했습니다. 셸 도구가 이미 있는 MCP 클라이언트는 서버 옆에서 `co`를 실행할 수 있습니다. 둘은 배타적이지 않습니다.',
        code: 'co mcp ls\nco mcp tools codex_apps\nco mcp call codex_apps gmail.search_emails \'{"query": "newer_than:7d"}\'',
      },
      {
        name: '언제 무엇을 쓸지',
        text: '이미 가진 것에 맞는 행을 고르세요. 품질 순위가 아닙니다.\n\n| 이미 가진 것 | 사용 |\n| --- | --- |\n| Claude Code, Codex, Cursor 또는 스크립트가 있고, 스키마를 전부 올리지 않고 Gmail, 브라우저, 채팅을 쓰고 싶다 | `co` |\n| 도구 목록이 MCP인 클라이언트이고, 원하는 서버가 이미 거기에 연결되어 있다 | 그 클라이언트 안의 MCP |\n| Codex에 이미 켜 둔 connector가 있고, 터미널에서 모델 턴 없이 도구 하나를 호출하고 싶다 | `co mcp` |\n| 셸과 MCP 서버가 둘 다 있다 | 셸에서 `co`를 실행하고, MCP를 말하는 클라이언트에는 MCP 서버를 남겨 둔다 |\n\n다른 프레임워크 페이지([LangChain](/guides/connectonion-vs-langchain), [CrewAI](/guides/connectonion-vs-crewai), [PydanticAI](/guides/connectonion-vs-pydantic-ai), [OpenAI Agents SDK](/guides/connectonion-vs-openai-agents-sdk))는 Python 프로그램에 넣는 라이브러리를 비교합니다. 이 페이지를 대신하지 않습니다.',
      },
    ],
    faq: [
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
