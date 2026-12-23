---
title: "co init：ローカル環境の設定とプロジェクトの初期化 | ConnectOnion"
description: "ID、ローカルのプロフィール、同梱スキルのリンク、コマンドの索引を準備します。もう一度実行すると、自分の編集を残したまま、足りない設定を補います。"
heading: "ConnectOnion の init コマンド"
source: "0deb21e94754"
anchors: ["quick-start","global-setup-no-path","codex-cli-and-browser-sign-in","rem-setup","telling-codex-and-claude-code-that-co-exists","rerun-to-repair-missing-setup","project-setup-explicit-path","options","migrating-scripts"]
---

`co init` は、ローカルの ID、プロフィール、コーディングエージェントとの統合、REM を準備します。プロジェクトを初期化するには、`co init ./` のようにディレクトリを明示する必要があります。

## クイックスタート

```bash
co init                           # identity, profile, skills, command index and first REM notebook
co init --yes                     # same prompt-free global setup
co init --no-rem                  # skip REM setup
co init ./ --yes                  # configuration in this existing project
co init /path/to/project --yes    # configuration in another existing project
co init ./ --template co-ai       # also add the hosted agent template
```

パスには既存のディレクトリを指定します。標準の `co-ai` テンプレートで新しいディレクトリを作るには、`co create my-agent` を使います。

## グローバルの設定：パスなし

引数なしの `co init` は、`~/.co/keys/` に署名用の ID を作るか、既存のものを使います。続いてマネージドキーの認証を試み、認証情報を `~/.co/keys.env` に保存します。ローカルのプロフィール `~/.co/agent.json` がなければ、それも作ります。既存のプロフィールはそのまま残ります。名前や自己紹介だけを変えるには、`co setup --name my-agent --bio "My work" --no-skills` を使います。

### Codex CLI とブラウザでのサインイン

グローバルの `co init`（`--no-rem` を付けた場合も）は、次の順に Codex を探します。

1. PATH にある `codex`
2. `/Applications/ChatGPT.app/Contents/Resources/codex-cli/bin/codex`
3. `/Applications/Codex.app/Contents/Resources/codex-cli/CodexCLI.app/Contents/MacOS/codex`

`CODEX_CMD` を明示的に指定している場合は、それを優先します。`~/.local/bin/codex` に以前の単独インストールがあれば、そのディレクトリが PATH になくても使います。REM の `codex exec` のターンと `co rem doctor` も、同じ順序で探します。

どれも見つからなければ、init は macOS と Linux 向けの [OpenAI 公式の単独インストーラー](https://github.com/openai/codex#installing-and-running-codex-cli) を使います。`https://chatgpt.com/codex/install.sh` から HTTPS でスクリプトをダウンロードして一時的に保存し、`CODEX_NON_INTERACTIVE=true` と `CODEX_INSTALL_DIR="$HOME/.local/bin"` を付けて `sh` で実行します。[インストーラー](https://github.com/openai/codex/blob/main/scripts/install/install.sh) は、インストールの前にリリースの SHA-256 ダイジェストを確認します。npm、Homebrew、sudo、インストールの確認入力は要りません。手作業で行う場合のコマンドは次のとおりです。

```bash
curl -fsSL https://chatgpt.com/codex/install.sh | CODEX_NON_INTERACTIVE=true sh
```

単独インストールに失敗した場合にだけ、npm があれば `npm install -g @openai/codex` を、次に macOS で Homebrew があれば `brew install --cask codex` を試します。まとめの表示には、再利用したパス、インストールしたバージョンとパス、または失敗の理由とそのまま使える再試行コマンドが出ます。元に戻すための行も表示されます。単独インストーラーは、シェルのプロファイルに `Codex installer` という PATH のブロックを追加することがあります。`codex` だけで起動するには、新しいターミナルを開いてください。ConnectOnion は、定期実行のターンも含め、インストール先の完全なパスをすぐに使えます。

init は `<resolved CLI> login status` を確認し、必要なら `<resolved CLI> login` を実行します。すると、ChatGPT にサインインするためのブラウザが開きます。その試行を最大 45 秒待ち、もう一度状態を確認します。取り消し、失敗、ブラウザでのログインの未完了があっても、init の残りの処理は続きます。REM は `claude auth status --json` を確認し、使える状態の Claude Code があれば代わりに使います。なければ、定期実行が Codex のログイン待ちであることを記録し、ローカルのノートブックの設定を終え、実行すべきログインコマンドと、続けて実行する `co rem start` を表示します。init を繰り返しても、既存のノートブックとその定期実行は保たれます。

単独インストールを元に戻すには、`~/.local/bin/codex`、`~/.local/bin/codex-code-mode-host`、`~/.codex/packages/standalone/`（`CODEX_HOME` を設定している場合は、表示されたパッケージのパス）を削除します。続いて、シェルのプロファイルにある `# >>> Codex installer >>>` から `# <<< Codex installer <<<` までのブロックを削除します。`auth.json`、セッション、そのほかの Codex の設定は残してください。定期実行のジョブは、`CODEX_HOME` と `CODEX_CMD` が設定されていればそれを引き継ぎます。パッケージマネージャーで入れた場合は、`npm uninstall -g @openai/codex` または `brew uninstall --cask codex` を使います。

### REM の設定

グローバルの `co init` は、設定について質問しません。Codex にログインしていなければ、ブラウザを開きます。`~/.co/rem` を準備し、ローカルの Codex / Claude Code のセッションと、認証済みのすべての Google・Microsoft のメールボックスについて、init による同意を記録します。いつものスケジューラー（macOS では launchd による Codex exec、Linux では systemd のユーザータイマー）で定期処理を設定し、最初のノートブックをフォアグラウンドで作ります。費用の見積もりは情報として示すだけで、確認のために止まることはありません。`--yes` を付けた場合や、ターミナルなしで実行した場合も同じ処理をします。メールボックスがなければ、セッションだけで続け、`co auth google` / `co auth microsoft` を表示します。後から連携したメールボックスは、次の定期実行から自動で加わります。明示的に外した情報源は、外れたままです。

最後の出力には、スケジューラーの名前と、設定を元に戻す方法が出ます。`co rem stop` は定期実行を止めます。`co rem sources` は情報源を一覧にし、`co rem sources remove SOURCE` は 1 つを外します。`co auth logout` は OpenOnion の認証情報を削除します。`co auth` には、メールボックスの連携を解除するコマンドがありません。メールボックスへのアクセスは、Google または Microsoft のアカウントで取り消してください。ノートブックを消すには、定期処理を止めてから `~/.co/rem` を削除します。

`--no-rem` は REM を飛ばします。グローバルの init をもう一度実行しても、既存の REM は変わりません。`--background` も同じ REM の手順を使います。ノートブックを作り直すには `co rem init` を使います。対応するスケジューラーがない場合も、init はノートブックを作り、手動の同期を定期実行する方法を説明します。[REM：まずはここから](rem.md#start-here) をご覧ください。

既存のプロジェクトの中で実行しても、今のディレクトリの `.env`、`.co/`、`agent.py` などのプロジェクトのファイルを作ったり変えたりすることは**ありません**。

グローバルに保存済みのプロバイダーの認証情報は、そのまま残ります。`--key` を明示すると、そのプロバイダーのキーをグローバルに保存します。プロセスの環境にあるだけのキーや、プロジェクトから読み込まれたキーは、グローバルにコピーしません。シェルの履歴に秘密情報を残さないようにしてください。非公開のキーファイルを直接編集する方法も使えます。

認証を完了できない場合も、ローカルの ID の設定は使えます。コマンドは、後で `co auth` を実行するよう案内します。ローカルの初期化に成功しても、マネージドモデルやメールが認証済みとは限りません。

### Codex と Claude Code に `co` の存在を知らせる

`co init`、`co init ./`、`co create`、`co setup` はどれも、このマシンのコーディングエージェントのために次の 2 つを行います。対象は、インストール済みのもの（`~/.codex` または `~/.claude` ディレクトリがあるもの）だけです。

- `co skills link` を実行し、ConnectOnion に同梱のスキルが `~/.codex/skills/` と `~/.claude/skills/` に現れるようにします。
- ConnectOnion のコマンドの索引を、`~/.codex/AGENTS.md` と `~/.claude/CLAUDE.md` の `<!-- co:begin <version> -->` と `<!-- co:end -->` の間に書き込みます。索引は CLI から生成され、いくつかのルール（ブラウザやスクリプトの前に `co commands` と `co <cmd> --help` を使う、認証情報を探し回らない）と、最上位のコマンドごとの 1 行からなります。

変更したパスは、すべて表示します。Codex のサンドボックス内の `~/.codex` のように書き込めないディレクトリは、その旨を 1 行表示して飛ばし、init は最後まで進みます。後でサンドボックスの外で `co skills link` と `co skills index` を実行してください。自分で作ったスキルのディレクトリは、プロジェクトの init で `--force` を使った場合も含めて残ります。目印の外に自分で書いた文章には、一切触れません。このブロックを取り除くには `co skills index --remove`、init をやり直さずに更新するには `co skills index` を使います。`host()` や `co ai` で起動したエージェントは、古くなったブロックを自分で更新します。`co doctor` は、ブロックがない場合や古い場合に報告します。[co skills index](/cli/skills#co-skills-index) をご覧ください。

### もう一度実行して、足りない設定を補う

初期化は、署名用の鍵がすでにある場合も含め、毎回これらのファイルを確認します。なくなった `keys.env` をその ID から復元し、足りないローカルのプロフィールを作り、リンク切れになった同梱スキルのシンボリックリンクを直し、前回の実行後にインストールされたコーディングエージェントを接続します。既存の ID、プロフィール、自分のスキルのディレクトリ、生成されたブロックの外にある指示文は保たれます。プロジェクトの初期化の後に、別途 `co skills link` を実行する必要はありません。

グローバルのディレクトリは、標準で `~/.co/` です。プロセスに `AGENT_CONFIG_PATH` を明示すると、その ID、プロフィール、自分のスキルのライブラリがまとめて切り替わります。ブラウザのインストールと公開は、引き続き別のコマンドです。REM は `co rem` の標準と同じ `~/.co/rem` を使い、`AGENT_CONFIG_PATH` の影響を受けません。

## プロジェクトの設定：パスを明示

`co init ./` は、グローバルの ID を使い、選んだディレクトリを初期化します。引数なしの init と同じく、ローカルのプロフィール、スキル、コマンドの索引も設定します。プロジェクト専用の鍵ペアは作らず、REM も初期化しません。

| ファイル | 動作 |
| --- | --- |
| `.env` | 作成するか、足りない認証情報を追加する。既存のプロバイダーやアプリケーションの値は残す |
| `.env` の ID の項目 | グローバルの ID から更新する。`co reset` の後も同じ |
| `CO_INVITE_CODE` | プロジェクトごとに一度だけ作り、以後の実行では残す |
| `.co/host.yaml` | なければプロジェクトの設定を作る |
| `.co/docs/` | 同梱のフレームワークのドキュメントを更新する |
| `.co/admins.txt` | 作成した ID を管理者として記録する |
| `agent.py` などのテンプレートのファイル | `--template` を付けた場合だけ。`--force` がなければ既存のファイルを残す |
| `.gitignore` | Git リポジトリの中で初期化する場合、秘密情報と実行時ファイルの除外を追加する |

個人の Google・Microsoft の OAuth 認証情報と、マシン固有の設定パスは、グローバルのキーからプロジェクトにコピーされません。`.env` と `keys.env` は、どちらもソース管理に含めないでください。

```bash
# Add configuration without generating agent.py
co init ./ --yes

# Add the hosted template
co init ./ --template co-ai --yes

# Generate a custom agent
co init ./ --template custom --description "Monitor a site and alert me"

# Refresh configuration and bundled docs without selecting a code template
co init ./ --yes
```

空でないディレクトリや特別なディレクトリでは、`--yes` を付けない限り確認を求めます。`--yes` は既存のテンプレートのコードを上書きする許可にはならず、それには `--force` が必要です。更新される `.co/docs/` は、生成されたフレームワークのリファレンスです。個人のメモを置く場所としては使わないでください。

## オプション

| オプション | 意味 |
| --- | --- |
| `PATH` | 既存のプロジェクトのディレクトリ（任意）。省略するとグローバルの設定になる |
| `--key` | プロバイダーのキーを明示する。PATH なしならグローバル、PATH ありならプロジェクトの設定に保存 |
| `--yes`、`-y` | プロジェクトの確認を省く |
| `--template`、`-t` | プロジェクトのみ：`co-ai` または `custom`。省略すると設定だけを行う |
| `--description` | プロジェクトのみ：カスタムテンプレートの説明 |
| `--force` | プロジェクトのみ：既存のテンプレートのファイルの置き換えを許可する |

プロジェクト専用のオプションを PATH なしで使うと、ファイルを書く前に失敗し、`co init ./` を使った例を表示します。

## スクリプトを移行する

以前の暗黙のプロジェクト初期化に頼っていたコマンドには、パスを追加する必要があります。

```bash
# Before: co init --yes --template co-ai
co init ./ --yes --template co-ai
```

グローバルの設定用のスクリプトは、`co init --yes` のままで使えます。`co create` は、プロジェクトを作るときに、ローカルのコーディングエージェントについて同じ設定を行うようになりました。実行時には、明示的なプロセスの変数が、選択中の env ファイルより優先されます。そのファイルは、`co --env-file PATH` でプロジェクトのファイルを指定しない限り、グローバルの `~/.co/keys.env` です。キーごとに別のファイルで補うことはありません。`co env` は選択中のファイルの内容を示し、`co env set` はそれを編集します。認証と認証情報の診断については、[CLI リファレンス](/cli) をご覧ください。

プレビュー版 1.9.3rc26 では、初期化をもう一度実行すると、古い ConnectOnion パッケージの中を指す同梱スキルのシンボリックリンクも更新されます。個人のスキルのディレクトリと、インストール済みパッケージの構成の外を指すリンクは残ります。ローカルのプロフィールに足りない項目には、標準の値が入ります。不正なスキルのメタデータは残し、直し方を報告します。4 つの入口はすべて、この準備処理を共有します。
