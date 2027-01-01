---
title: "ブラウザ自動操作 CLI：AI エージェント用（co browser）| ConnectOnion"
description: "AI エージェントに、ログイン済みの実際のブラウザを 1 つ渡します。2 段階認証も含めて手動で一度ログインすれば、関数の直接実行も、引用符で囲んだタスクの依頼もできます。標準で使うのはシステムの Chrome で、無料です。"
heading: "ブラウザ自動操作 CLI（`co browser`）"
source: "0a07c91d0005"
anchors: ["quick-start-60-seconds","choosing-the-browser-engine","the-wtf-browser-in-applications-macos","why-use-this","how-it-works","how-a-command-is-dispatched","discovering-functions","common-functions","screenshots","scripting","sharing-the-browser-with-other-agents","headless-vs-gui","natural-language-agent","installation","sessions-amp-profile","importing-logins-from-chrome","error-messages","troubleshooting","see-also"]
---

シェルから実際のブラウザを 1 つ操作します。ブラウザの関数を直接呼び出すことも、タスクを AI エージェントに任せることもできます。

検索結果やページの Markdown だけが必要なら、ブラウザを開かずに [AI エージェント向け Web 検索 CLI](/cli/search) を使います。

## クイックスタート（60 秒）

```bash
co browser go_to news.ycombinator.com    # opens a browser, navigates
co browser get_current_url               # → https://news.ycombinator.com/
co browser take_screenshot /tmp/shot.png # saves a PNG, prints the path
co browser close                         # done
```

ブラウザは**コマンドとコマンドの間も**開いたままです。`co browser ...` を実行するたびに、*同じ*ウィンドウを操作します。開いたページ、Cookie、ログイン済みのセッションは、`close` するまで残ります。

## ブラウザエンジンを選ぶ

ConnectOnion 1.8 は、ブラウザのデーモンが起動するときに、エンジンを一度だけ決めます。

```bash
co browser go_to example.com                  # default: Patchright + system Chrome, $0
co browser --engine system go_to example.com  # the same thing, said explicitly
co browser --engine wtf go_to example.com     # paid WTF Browser, and only when asked
```

課金されるのは、自分で有料エンジンを選んだときだけです。Onionwright がインストールされ、残高のあるマシンでも、普通のコマンドが課金対象のセッションを始めることはありません。

有料のエンジンには、Onionwright 0.0.16 以降が必要です（Windows に対応した最初のバージョンです）。実際の非公開の wheel は、明示的にインストールまたはアップグレードします。

```bash
co browser install-onion
```

このコマンドは、現在の ConnectOnion のログインを使います。ConnectOnion が固定している Ed25519 公開鍵でリリース情報を検証し、その署名付きマニフェストで wheel のチェックサムを確かめてから、初めてこの Python の pip を呼び出します。ブラウザのデーモンも有料セッションも起動しません。クライアントのダウンロードとインストールは $0 です。実際の wheel は、公開されている PyPI の仮のパッケージではなく、OpenOnion の認証付きの配布用エンドポイントから取得します。

| モード | 動作 |
| --- | --- |
| `auto` | 標準のモードで、エンジンを指定しないコマンドはすべてこれを使います。Onionwright の読み込み、有料の認証情報の読み取り、oo-api の呼び出し、ファイルのダウンロードを行わずに、システムの Chrome に決まります。費用：$0。 |
| `system` | 同じ結果を、明示的に指定します。 |
| `wtf` | 対応する Onion のファイルと、十分な残高が必要です。事前チェックに失敗すると、種別付きのエラーを返します。黙ってシステムの Chrome に切り替わることはありません。以前の書き方の `onion` も引き続き使え、意味は同じです。 |

デーモンは、起動したときのエンジンに固定されます。エンジンを明示した場合は、`close` も含めて、その後のコマンドにも同じフラグを付けてください。エンジンを指定せずに新しく始めると、またシステムの Chrome になります。これはセッションの選択で、読み取りと書き込みで自動的に切り替わるものではありません。有料用の別の画面もありません。

ファイルの確認とダウンロードでは課金されません。有料セッションは、必要なファイルがすべて手元にそろってから始まり、15 分ごとに $0.025 を前払いします。更新は、署名付きの期限より前に行われます。更新に失敗すると、その Onion のプロセスは `paid_until` で止まります。セッションの途中でシステムの Chrome に変わることはありません。

デーモンは、選んだエンジンに固定されています。モードを変える前に閉じてください。

```bash
co browser close
co browser --engine wtf go_to example.com
co browser --engine wtf get_text
co browser --engine wtf close
co browser go_to example.com  # a fresh default session is free again
```

`co browser close` は、すべてのセッションのタブを閉じます。セッションが終わったか、起動できなかったために有料ブラウザが動いていないときは、システムの Chrome を求めるコマンドを実行すると、何も閉じずにデーモンが切り替わります。

```bash
co browser --engine system -t mytab go_to example.com
```

ほかのセッションのタブは残り、次のコマンドでシステムの Chrome に戻ってきます。有料ブラウザが動いている間は、固定されたままです。

システムの Chrome と Onion Browser は、別々の永続プロファイルを使います。Cookie やフィンガープリントの状態が、両者の間で黙ってコピーされることはありません。`co browser status` は、要求したエンジンと決まったエンジン、種別付きの理由、有料の場合は正確なファイルを表示します。ローカルの状態表示には、Chromium のユーザーデータのディレクトリ、ディスク上のプロファイルのフォルダ、取得できる場合はブラウザの PID も出ます。そのディレクトリの中の正確なプロファイル（たとえば `Default`）を確かめるには、そのブラウザで `chrome://version` を開き、**プロフィール パス**を確認してください。

### /Applications の WTF Browser（macOS）

`co` は、自分用の WTF Browser をダウンロードして動かします。ダブルクリックで開く `/Applications/WTF Browser.app` は、それとは別のコピーです。`co` は、こちらが自分の動かすビルドより古くならないようにします。`--engine wtf` で起動するたびに両者を比べ（バージョンとリリースチャンネル。小さなファイル 2 つです）、一致していれば何もしません。

| /Applications にあるもの | `co` の動作 |
| --- | --- |
| 何もない | 起動したばかりのビルドをインストールする |
| OpenOnion のブラウザで、古いバージョンか別のチャンネル | `WTF Browser <version> <date time>.app` としてゴミ箱に移し、起動したばかりのビルドをインストールする |
| 同じビルド | 何もしない |
| OpenOnion のブラウザで、同じチャンネルの、`co` が動かすものより新しいバージョン | そのままにする。この Mac の、より新しいバージョンに固定された別の `co` が置いたもので、古いビルドは拒否されるため |
| アプリが開いている | そのままにし、閉じた後の起動時に置き換える |
| 同じ名前だが、OpenOnion のものではないアプリ | そのままにする |
| `/Applications` に書き込めない | そのままにする |

コピーは約 350 MB で、ブラウザが起動した後に並行して行います。起動が遅れることも、コピーの失敗で起動が失敗することもありません。WTF Browser を起動してすぐに終わるスクリプトは、コピーの完了を待ちます。行った内容は、起動したプロセスの標準エラーに表示されます。今の状態は `co browser status` で確認できます。

```text
WTF Browser app: /Applications has 154.0.8037.100, the build co runs
WTF Browser app: /Applications has 151.0.7922.222, co runs 154.0.8037.100 — it is open, so co leaves it
WTF Browser app: /Applications has 155.0.8100.12, newer than the 154.0.8037.100 co runs, so co leaves it
WTF Browser app: none in /Applications — co installs the build it runs the next time it starts the WTF browser
```

この動作に設定項目はありません。無料のシステムの Chrome を使う場合、`/Applications` に触れることはありません。

## これを使う理由

CLI からブラウザを使う方法は 2 つあり、コマンドごとに選べます。

- **関数を直接呼び出す**：`co browser go_to x.com`。動作が決定的で、すぐに実行され、LLM の費用はかかりません。ブラウザの実行費用は、選んだエンジンによります。スクリプトや、手順がはっきりわかっている作業に向いています。
- **自然言語で頼む**：`co browser "find the cheapest flight"`。手順は AI エージェントが考えます。細かく書きたくないときに向いています。

どちらも**同じ稼働中のブラウザ**を操作するので、組み合わせられます。単純な部分はスクリプトで済ませ、難しい部分をエージェントに任せてください。

```bash
co browser go_to myapp.com/login
co browser "log me in and open the billing page"   # agent takes over the same window
co browser take_screenshot /tmp/billing.png           # back to a direct call
```

## 仕組み

最初の `co browser` コマンドは、ブラウザを 1 つ持つ小さなバックグラウンドの**デーモン**を起動します。その後のコマンドはすべて、ローカルのソケットでデーモンに接続し、同じブラウザを操作します。デーモンの寿命は、ブラウザとまったく同じです。

```
co browser go_to x.com   ──► starts daemon ──► opens browser ─┐
co browser click "Login" ──────────────────► same browser    │  state persists
co browser screenshot    ──────────────────► same browser    │
co browser close         ──► browser closes ──► daemon exits ─┘
```

デーモンを直接管理する必要はありません。**最初のコマンドが起動し**、`close`（またはウィンドウを閉じること）で止まります。「起動」だけの手順はありません。

### コマンドの振り分け

最初の単語を、ブラウザの関数名と照合します。

| 入力 | 動作 |
| --- | --- |
| `co browser go_to x.com` | `go_to` は関数**なので**、直接実行する |
| `co browser "..."` | 引用符で囲んだタスク 1 つを AI エージェントに渡す |
| `co browser frobnicate` | 一致するものがないので `unknown command: frobnicate`（終了コード 1） |

> 自然言語の指示は引用符で囲んでください（`co browser "click the blue button"`）。関数名と同じ単語（`click` など）をそのまま書くと、言葉ではなく直接の呼び出しとして扱われます。

## 関数を探す

CLI は、自分の機能を自分で説明します。`help` を実行すると、呼び出せるすべての関数を、引数と 1 行の概要付きで一覧にします（ブラウザは起動しません）。

```bash
co browser help
```

```
Functions:
  go_to(url) — Navigate to a URL.
  take_screenshot(path=None, full_page=False) — Take a screenshot of the current page...
  click(description) — Click on an element using natural language description.
  get_links_from_page(domain_filter='') — Extract all unique links from the current page...
  ...
```

呼び出す前に正確な関数名と引数を知るには、人にとっても AI エージェントにとっても、これが最も早い方法です。

## よく使う関数

`co browser help` に出る関数は、すべて呼び出せます。特によく使うのは次のものです。

```bash
co browser go_to <url>                     # navigate
co browser get_current_url                 # print the current URL
co browser get_text                        # print visible page text
co browser take_screenshot /tmp/shot.png [--full-page]
co browser click "<description or selector>"
co browser type_text_by_selector <css> "<text>"
co browser fill_text_by_selector <css> --stdin < secret.txt  # replace controlled input; secret stays out of argv
co browser get_focused_element             # bounded JSON; password values are redacted
co browser keyboard_press Meta+a           # refused unless focus is editable
co browser get_links_from_page             # one link per line
co browser scroll                          # scroll the main content
co browser close                           # close browser, stop daemon
```

引数は普通の文字列です。`--full-page` や `--index=2` のようなフラグは、関数のパラメーターに対応します。`--index 2` や `--full-page true` は、`=` を使う形と同じ意味です。`fill_text_by_selector`、`type_text_by_selector`、`keyboard_type` では、最後に `--stdin` を付けると、リダイレクトした標準入力からテキストを読みます。パスワードや 1 回限りのコードが、プロセスの引数に現れることはありません。フレームワークが制御する入力欄の内容を置き換えるときは `fill_text_by_selector` を、セレクターの位置に追記するときは `type_text_by_selector` を使ってください。

`keyboard_type` と `type_text_by_selector` は、テキストを 1 回のイベントで貼り付けます。1,400 文字の投稿も、1 文字あたり約 0.1 秒かけることなく、一度に入ります（#2901）。ログインフォームのように入力の間合いが重要な欄では、`--human` を付けると、人のタイミングで 1 キーずつ入力します。SSH 経由の Windows でのヘッドレス Chrome のように貼り付けが効かない場合は、OS のクリップボードを必要としない CDP の `Input.insertText` で、テキスト全体を挿入します。どの方法だったかは、結果の `Entered by paste.`、`Entered by CDP insertText…`、`Entered key by key.` でわかります。どちらも受け付けない欄には、1 キーずつ入力します。英数字は 1 キーずつ、中国語、日本語、韓国語の連続部分は貼り付けで入れ、欄のテキストがまったく変わらなかったときだけ IME の変換入力に切り替えます。空のリッチテキストエディター（Feishu、Lark、Slate）は、最初の貼り付けで幅ゼロの仮の文字を置き換えます。そのため、「全体の長さだけ増えたか」では正しく判定できません。1.8.9b19 以降は、テキストが二重に入力されることはなく、1 回だけ入ります（#1877）。一部だけ入った貼り付けを入力し直すことはないので、Enter を押す前に、必ずスクリーンショットで確認してください。

フォーカスのあるテキストをキーボードショートカットで置き換える前に、対象を確かめます。

```bash
co browser get_focused_element
co browser keyboard_press Meta+a       # macOS
co browser keyboard_press Control+a    # Windows/Linux
co browser keyboard_press Backspace
```

`get_focused_element` は、開いた shadow root の中までフォーカスを追い、対象が編集できるかどうかを報告します。値のプレビューには長さの上限があり、パスワードの値は必ず伏せます。`keyboard_press` は、編集できる input、textarea、contenteditable 要素の外にフォーカスがあるとき、全選択、Backspace、Delete を拒否します。ページ全体に対するショートカットを意図して使う場合は、`--allow-non-editable` を付けて、危険を承知していることを明示してください。

フォーカスの確認が及ぶのは、最上位の文書と、開いた shadow root だけです。フォーカスが iframe の中にある場合、結果は iframe 自体を示し、編集できないものとして扱います。閉じた shadow root は調べられません。こうした場合は、安全な側に倒して拒否します。セレクターで欄を指定するか、フレームと、意図したページ全体の操作であることを確かめたうえでだけ、明示的な上書きを使ってください。

> **ブラウザが読むファイルには、絶対パスを使ってください。** `upload_file_by_selector` と `run_page_script` は、相対パスを、各コマンドを実行したディレクトリではなく、*デーモン*の作業ディレクトリ（最初に起動した場所）を基準に解決します。スクリーンショットは例外です。画像は送り返され、自分のコマンドが保存するので、パスは実行した場所が基準になります。

## スクリーンショット

`take_screenshot` は PNG を書き込み、画像データではなく**保存先**を表示します。

```bash
$ co browser take_screenshot /tmp/shot.png
Screenshot saved to: /tmp/shot.png
```

相対パスは、コマンドを実行したディレクトリを基準に解決します。パスを省略すると、そのディレクトリの `.tmp/screenshots/` に、自動で名前を付けて保存します。

```bash
$ co browser take_screenshot
Screenshot saved to: /Users/you/project/.tmp/screenshots/screenshot-3f9a1c2b7d4e.png
```

`--full-page` を付けると、表示領域だけでなく、スクロールできる高さ全体を撮影します。

> **なぜ画像ではなくパスなのか。** 元の `take_screenshot()` 関数は base64 の data URL を返します。引用符で囲んだタスクの間、AI エージェントが「見ている」のはこれです。CLI からの直接の呼び出しでは、意図的に**ファイルのパス**を表示します。`co browser take_screenshot` で、ターミナルが base64 で埋まることはありません。実際の画像が必要なときは、保存されたファイルを開くか、パイプで渡してください。

## スクリプトで使う

出力は余分なもののない標準出力に、エラーは標準エラーに出ます。終了コードは次のとおりです。`0` は成功。`1` は操作の失敗（セレクターに一致するものがない、スクリプトがない、存在しないページ番号、コマンドが 120 秒の期限を過ぎた）。`2` は使い方の誤り（関数の引数が違う、または `go_to` のアドレスが Web の URL でない）。`3` は操作する対象がない（ブラウザがまだ開いていない、または `-t` のタブが不明）。`4` は別のエージェントがタブを使っている。`5` は、引用符で囲んだタスクのモデルを動かすアカウントや認証情報がない（`co auth`）。`6` は、動いているデーモンが別のエンジンに固定されている。そのため、ほかの Unix ツールと同じように組み合わせられます。

```bash
# Capture a value
url=$(co browser get_current_url)

# Pipe list output (one item per line)
co browser get_links_from_page | grep github | wc -l

# Fail-fast in a script
co browser go_to "$DEPLOY_URL" && co browser take_screenshot /tmp/deployed.png
```

## ほかのエージェントとブラウザを共有する

1 台のマシンに 1 つのブラウザ、そしてたいてい複数のエージェントがいます。名前付きのタブを使い、どれくらいの時間必要かを伝えることで、互いの邪魔をせずに済みます。

```bash
co browser tab open scrape --who alice --for "scrape pricing" --needs 10m
co browser -t scrape go_to example.com/pricing    # -t on EVERY command
co browser -t scrape get_text
co browser tab close scrape                        # release when done
```

`--needs` には `30s`、`10m`、`2h` のように指定します。これはロックではなく、ほかのエージェントがあなたのタブに触れる前に読む見積もりです。

```bash
co browser tab ls
```

```
Tabs (2):
   [scrape] https://example.com/pricing  who=alice  purpose='scrape pricing'  open 3m
      last: get_text · 12s ago
      owner expects to finish by 14:20 (7m left) — leave it alone until then
   [stale] https://...  who=bob  purpose='check stock'  open 2h
      owner expected to finish by 12:30 (1h ago) — free for another agent to close
```

**その時間内は、触れないでください。** 代わりに自分のタブを開きます。**時間を過ぎたら、タブは自由に使えます。** 閉じておくのが親切です。見積もりを過ぎてもタブが開いたままなら、そのエージェントは作業中ではなく、異常終了しています。

`--needs` なしで開いたタブは、約 2 分間操作がないと空きとみなされます。遅いページや人を待っているときには、これでは正しくありません。時間を指定してください。

名前付きのタブは、並行処理の単位でもあります。デーモンは asyncio のブラウザランタイムを 1 つ持ちます。`scrape` に対する 2 つの操作は順番に並び、`scrape` と `inbox` は同時に動けます。どちらかの操作がページに触れる前に、レジストリのロックがタブの取り合いを決着させます。そのため、並行して動いても、2 つのエージェントが知らないうちに 1 つのタブを共有することはありません。

`CO_WHO` を設定すると、コマンドに自分の名前が付きます。

```bash
export CO_WHO=alice
```

## ヘッドレスと画面表示

標準では、ブラウザは**画面に表示されます**（実際の Chrome のウィンドウが見えます）。スクリプトや CI では `--headless` を付けます。

```bash
co browser --headless go_to example.com    # no window
co browser go_to example.com               # visible window (default)
```

モードは、デーモンが起動するときに決まります（デーモンを必要とする最初のコマンドです。何も動いていないときの `get_current_url` のような読み取りは、起動せずに終了コード 3 で答えます）。すでにウィンドウを表示しているデーモンに `--headless` を渡すと、無視はせず、標準エラーに注意を表示します。モードを切り替えるには、先に `co browser close` を実行し、使いたいモードで起動し直してください。

## 自然言語のエージェント

引用符で囲んだタスクは、AI ブラウザエージェントの全機能を稼働中のブラウザで動かし、最終的な回答を表示します。

```bash
co browser "search for wireless headphones and list the top 3 prices"
```

この方法ではマネージドキーを使います。認証のメッセージが出たら、`co auth` を一度実行してください。

## インストール

**不要です（1.2.1 以降）。** Patchright ライブラリは connectonion に付属しています。ブラウザがなければ、ページを操作する最初のコマンドが自動でインストールします。ダウンロードは 1 回だけで、ターミナルに表示され、ユーザーごとのディレクトリに入ります（管理者権限は不要です）。デスクトップ版の Google Chrome が標準の場所にインストールされていれば、それを見つけて使い、何もダウンロードしません。

手動で行う場合（古いバージョン、ネットワークから切り離されたマシン、自動インストールに失敗したとき）：

```bash
python -m patchright install chromium   # per-user, never needs admin
python -m patchright install chrome     # branded Chrome: best stealth, system installer
```

## セッションとプロファイル

- 非同期のブラウザランタイムは、マシンごとに 1 つです。`~/.co/browser_profile/` の永続プロファイルを使うので、再起動してもログインが残ります。
- デーモンの接続先：Linux では `/tmp/co-<user>/browser.sock`、macOS では `<per-user temp dir>/co-<user>/browser.sock` の Unix ソケットです。セッションの変数で場所が動くことはないので、どの方法でログインしても同じです。Windows では、ユーザーごとの名前付きパイプを使います（ネイティブ対応、1.2.1 以降。WSL は不要です）。`$CO_BROWSER_SOCK` で変更できます。古いバージョンが `$XDG_RUNTIME_DIR/co/`、`/run/user/<uid>/co/`、`$TMPDIR/co-<user>/` で起動したデーモンも、閉じるまでは見つけられます。
- クライアントの処理には上限があります。リクエストは 1 MiB まで、読み取りと応答の期限は 120 秒、コマンド自体の期限も 120 秒です（過ぎると取り消され、タブが空きます）。受け入れる接続は 32 本です。それを超えたコマンドには、デーモンが接続数の上限に達していると伝えます。ただし `status`、`close`、`tab ls`、`tab close` には専用の接続が 8 本あります。Windows では、ブロッキングの通信用ワーカーが 8 つです。クライアントが切断すると、そのコマンドも取り消されます。応答後の生存確認は、接続を閉じてから行い、Chrome に 3 秒の猶予を与えます。返事がなくても、ブラウザが落ちたとは判断しません。
- クライアントが待つ時間は、`status` と `tab ls` では 30 秒です。それ以外のコマンドでは、デーモン自身の期限（120 秒、またはそれより長い `--timeout` に 15 を足した秒数）に、応答が届くまでの 10 秒を加えた時間です。読み取り（`get_current_url`、`list_pages`、`cookies`、`save_state` など）は、待っている間 10 秒ごとに `status` を確認します。固まったデーモンが相手なら、`status` があきらめるのと同じ時点であきらめます。動いているデーモンで遅いコマンドの後ろに並んでいる場合は、待ち続けます。何も返さないデーモン（停止、または固まったもの）は、応答なしと報告します。`co browser close` は、それを強制的に止め、残ったソケット、`.pid`、`.lock` を取り除きます。
- デーモンが動いていないとき、読み取り（`get_current_url`、`list_pages`、`cookies`、`save_state`、`tab ls`、`tab close`、`status`）は、開いているブラウザがないと答え、何も起動しません。そのため、後から実行する `--headless` のコマンドでも、ウィンドウのモードを決められます。
- Windows では、`co browser close` は、動いているデーモンが終了してから戻ります。すぐに次のコマンドを実行しても、安全に新しいデーモンを起動できます。
- 自動処理を切り離して動かすには、`$CO_BROWSER_PROFILE_DIR` に専用の絶対パスのディレクトリを、`$CO_BROWSER_SOCK` に専用のソケットを設定します。本来の `$HOME` は変えないでください。変えると、OS に依存するブラウザの動作や認証情報が壊れることがあります。有料の Onion エンジンもこの設定に従います。プロファイルは、アプリ自身のプロファイル（macOS では `~/Library/Application Support/WTF Browser/profile`）ではなく、`$CO_BROWSER_PROFILE_DIR/onion` に置かれます（無料エンジンがディレクトリ自体で開くシステムの Chrome とは、Chromium のビルドが違うので、別のフォルダにしています）。
- 監視プロセスは、すでに動いているローカルのデーモンの正の PID を `$CO_BROWSER_DAEMON_PID` に設定できます。記録した所有者がいない、入れ替わった、利用できない、のどれかなら、コマンドは失敗します。デーモンの起動も、ブラウザのインストールもしません。エンジンの確認、再接続、読み取りの生存確認も、同じ固定に従います。close が、入れ替わった所有者を追いかけて強制終了することはありません。この環境変数は、監視対象のジョブの中だけで使い、専用の接続先とプロファイルを使ってください。PID は寿命を制約するもので、認証でも、有料セッションの ID でもありません。Host の非公開の対象を明示した場合は、このローカルの固定を無視します。設定しなければ、最初のコマンドで起動する通常の動作は、これまでどおりです。固定した通常のコマンドは、有料クライアントの自動インストールも省略します。明示的な `install-onion` コマンドは、これまでどおりインストールの要求として扱います。

## Chrome のログインを取り込む

新しいブラウザのプロファイルは、どのサイトにもログインしていない状態で始まります。新しいブラウザからのログインは、一部のサイトが不審とみなす行動そのものです。`co browser import` は、すでに Google Chrome にあるセッションを、co browser のプロファイルに引き継ぎます。

```bash
co browser import --profile "Profile 1" --domain linkedin.com --dry-run   # sites and counts, nothing written
co browser import --profile "Profile 1" --domain linkedin.com             # asks once, then imports
co browser --engine wtf go_to https://www.linkedin.com/feed/              # check it landed signed in
```

- `--profile` には、Chrome のフォルダ名（`Default`、`Profile 1`）か、Chrome に表示されるプロファイル名（`openonion`）を指定します。標準は `Default` です。
- `--domain` は、1 つのサイトとそのサブドメインに絞ります。繰り返せば追加できます。付けないと、プロファイルのすべてのサイトを取り込みます。
- `--engine` は取り込み先を選びます。付けないと、`co browser config` で指定したエンジンに取り込みます。その指定もなければ、有料の WTF Browser が対象です。何もない状態で始まるのが、このプロファイルだからです。実際の取り込みではブラウザのセッションが始まり、WTF Browser のセッションには課金されます。
- `--dry-run` は、サイトと Cookie の数だけを一覧にします。キーチェーンもブラウザも使いません。
- `--yes` は、1 回の確認を省略します。ターミナルがない場合は必須です。
- 取り込み先のブラウザがすでにログインしているサイトには手を付けず、"already signed in in the target" と報告し、見つけたログイン用の Cookie の名前を示します。そのため、取り込みによって、取り込み先で使っているアカウントが切り替わることはありません。ログインしているとは、何かの Cookie があることではなく、ログイン用の Cookie があることを指します。github.com では `user_session`、linkedin.com では `li_at`、google.com では `SID`/`__Secure-1PSID`、x.com では `auth_token`、facebook.com では `c_user`、airbnb.com では `_aat` です。その他のサイトでは、セッションらしい名前（session/auth/token/sid）を持つ Secure かつ HttpOnly の Cookie で、Chrome のプロファイルにもあるものを指します。以前の訪問で残った匿名の Cookie は数えません。その場合は取り込みを進め、置き換えた数を報告します。`--replace` は、本当のログインがあっても取り込みます。名前、ドメイン、パスが同じ Cookie は上書きされ、ほかは残ります。

仕組みは次のとおりです。コマンドは、Chrome の Cookie データベースの非公開のコピーを読みます（Chrome は動作中にファイルをロックします。元のプロファイルを変更することはありません）。次に、macOS のキーチェーンにある "Chrome Safe Storage" の鍵を使い、Chrome と同じ方法で復号します。そして、取り込み先のブラウザ自身の Cookie API（Playwright の `add_cookies`）で、サイトごとに書き込みます。そのため、取り込み先は、模擬のキーチェーンも含めて、自分の方法で Cookie を暗号化して保存します。Cookie の値を表示することはありません。レポートには、飛ばした Cookie の名前と理由がすべて載ります。期限切れ、パーティション分割（特定の埋め込み元サイトに属するもの）、復号できない、取り込み先のブラウザに拒否された、のいずれかです。

この最初のバージョンの制限：

- **macOS と Google Chrome だけです。** ほかのブラウザとプラットフォームには、まだ対応していません。
- **Cookie だけです。** ローカルストレージ、保存済みのパスワード、履歴、拡張機能は取り込みません。保存済みのパスワードを読むことはありません。
- **キーチェーンの確認画面。** macOS が、`security` に "Chrome Safe Storage" の読み取りを許可するか尋ねることがあります。これは Chrome が Cookie の暗号化に使う鍵です。「許可」を選んでください。拒否すると、何も取り込まれません。
- **デバイスに結び付いたセッション。** セッションをデバイスに結び付けるサイト（Google、一部の銀行）では、もう一度ログインを求められることがあります。`co browser --engine wtf go_to https://<site>` で確かめてください。
- Playwright はホスト限定の Cookie を作れません。そのため、Chrome が特定の 1 ホスト用に持っていた Cookie は、そのホストのドメイン Cookie として設定されます。`__Host-` の Cookie は、同じ理由で拒否されることがあり、その場合はそう報告します。

## エラーメッセージ

プロキシが認証を拒否したか、Chromium が目的の文書の代わりにネットワークエラーを返した場合、`go_to` は `BrowserNavigationError` とともに終了コード `1` を返します。コードは、407 か明示的な認証エラーを確認した場合は `NAVIGATION_PROXY_AUTH_FAILED`、それ以外の Chromium のネットワーク障害では `NAVIGATION_NETWORK_ERROR` です（認証要求の拒否が、ドライバーからこの形で伝わる場合も含みます）。これらのメッセージには、認証情報を含む可能性のある URL とドライバーのログを載せません。普通の空のページや HTTP 404 の文書は、これまでどおり読め、通信の失敗とはみなしません。

そもそも読み込めないアドレスは、何かが始まる前に終了コード `2` で拒否します。`http`、`https`、`file`、`data`、`about`、`chrome` 以外のスキームや、ホスト名ではない文字列です。

```bash
$ co browser go_to htp://example.com
go_to 'htp://example.com': htp: is not a web address this browser opens
Next: co browser go_to https://example.com   (http, https, file, data, about and chrome addresses)
```

エラーは**標準エラー**に表示され、0 以外の終了コードで終わります（操作の失敗は `1`。ほかは「スクリプトで使う」を参照してください）。どのエラーも次の手順を示すので、CLI を操作している AI エージェントが自分で修正するときに役立ちます。

**知らない関数**

```bash
$ co browser frobnicate
unknown command: frobnicate
Run 'co browser help' to list functions, or 'co browser "<instruction>"' for natural language.
```

最初の単語が、ブラウザのどの関数にも一致しませんでした。`co browser help` で一覧を確認するか、タスク全体を引用符で囲んでください（`co browser "<instruction>"`）。

**引数の誤り**

```bash
$ co browser go_to
go_to: missing a required argument: 'url'
usage: co browser go_to(url, purpose='', who='', hours=0.0)
```

関数はありますが、引数が合わないので、実行せずに終了コード `2`（使い方の誤り）で終わります。`usage:` の行に正確な書式が表示されます。足りない引数を渡してください（`co browser go_to example.com`）。値の型が違う場合（`wait abc`）も、同じ種類のエラーです。

**時間切れ**

```bash
$ co browser cookies --all
cookies did not finish within 120s — it was waiting on Chrome's cookie store — on macOS it waits on a Keychain prompt until someone answers it (look behind other windows).
It was cancelled; tab 'main' is free again.
Next: retry once that answers, or start over (logins are kept): co browser close
```

どのコマンドにも、120 秒以内か、それより長い `--timeout` に 15 を足した秒数以内に応答があります。止まったデーモンが応答しなければ、クライアントはその 10 秒後にあきらめます。ドライバーのタイムアウトも同じように表示されます（`go_to timed out: Timeout 30000ms exceeded.`）。例外の名前や呼び出しのログではなく、次の手順が付きます。

**認証が必要**（引用符で囲んだブラウザのタスクだけ）

```bash
$ co browser "find the price"
Browser agent requires authentication. Run: co auth
```

自然言語のエージェントはマネージドキーを使います。`co auth` を一度実行してください。関数を直接呼び出す場合は不要です。

**Patchright がインストールされていない**

```bash
Browser tools not installed. Run: pip install patchright && patchright install chrome
```

## トラブルシューティング

```bash
# Nothing happens / stuck browser → close and start fresh
co browser close

# See what the agent/daemon is doing
cat ~/.co/browser.log

# Authentication needed (only for a quoted browser task)
co auth
```

## 関連項目

- [`co auth`](/cli/auth)：ブラウザのタスクを実行するエージェント用のマネージドキー
- [ブラウザツールのライブラリ](/useful-tools/browser-tools)：自分のエージェントで使う `BrowserAutomation`
- [テンプレート](/tutorials/templates)：この CLI を操作するエージェント付きのプロジェクトを作る
