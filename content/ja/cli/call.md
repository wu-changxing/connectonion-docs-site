---
title: "リモートの AI エージェントでコマンドを実行（co call）| ConnectOnion"
description: "シェルからリモートエージェントのコマンドを 1 つ実行し、結果を表示します。LLM もセッションも使わない、リモートのコマンドラインです。"
heading: "co call"
lead: "シェルからリモートエージェントのコマンドを 1 つ実行し、結果を表示します。LLM もセッションも使わない、リモートのコマンドラインです。"
source: "ef21f3611bd6"
anchors: ["quick-start","how-it-works","gated-by-the-remotes-whitelist","driving-a-remote-browser","options","scripting","identity","when-to-use","see-also"]
---

## クイックスタート

```bash
co call 0x3d40... co status
co call 0x3d40... co browser go_to https://example.com
co call --out shot.png 0x3d40... co browser take_screenshot
co call 0x3d40... uptime
```

`co call` は **`co browser` のリモート版**です。`co browser take_screenshot` がこのマシンで行うことを、`co call <address> co browser take_screenshot` はリモートエージェントで行います。サブコマンドは同じで、先頭にアドレスが 1 つ加わるだけです。

## 仕組み

```text
co call <address> <command...>
        │           │
        │           └── runs on the REMOTE agent, verbatim
        └────────────── the agent's 0x address (or an announced alias)
```

コマンドは、Python の `connect()` クライアントと同じ認証済みの WebSocket で送られます（直接、またはリレー経由）。リモート側では直接実行の経路で動き、生の出力がそのまま返ってきます。内部で行っているのは次の処理です。

```python
connect(address).call("bash", command="<command...>")
```

## リモートのホワイトリストで制限

何を実行してよいかは、リモート側が決めます。`co call` は毎回、**そのエージェントの `.co/host.yaml` の `permissions`** ホワイトリストと照合されます。そのエージェントの LLM が、確認なしでコマンドを自動実行するときに使うのと同じリストです。`co ...` コマンド（`co browser <verb>` を含む）と、読み取り専用のシェルコマンドは標準で許可されています。リストにないものはエラーになります。

```bash
$ co call 0x3d40... rm -rf /
blocked: command not in the permission whitelist. Allow it by adding a rule to .co/host.yaml permissions.
$ echo $?
1
```

許可する範囲を広げるには、**リモート側**のホワイトリスト（`.co/host.yaml`）を編集します。たとえば `"Bash(git status)"` を追加します。

## リモートのブラウザを操作する

ブラウザの操作は `co browser` を通ります。リモート側では、このコマンドが常駐するブラウザの**デーモン**（タブとライフサイクルを自分で管理する別プロセス）とやり取りします。

```bash
co call 0x3d40... co browser go_to https://news.ycombinator.com
co call 0x3d40... co browser click "text=login"
co call --out home.png 0x3d40... co browser take_screenshot
```

スクリーンショットは base64 で返ります。`co call` は結果が画像だと判断するとファイルに保存し、そのパスを表示します。保存先は、`--out PATH` を指定していればそこ、なければ `./screenshot.png` です。

## オプション

オプションはアドレスの**前**に置きます。アドレスより後ろはすべて、そのままリモートのコマンドになります。そのため、コマンド自身のフラグも使えます（`co call 0x.. ls -la` は動きます）。

| オプション | 標準 | 説明 |
| --- | --- | --- |
| --out PATH | ./screenshot.png | 画像の結果（スクリーンショット）を PATH に保存 |
| --timeout SEC | 60 | 結果を待つ秒数 |
| --relay URL | wss://oo.openonion.ai | リレーサーバー |

## スクリプトで使う

標準出力には余分なものが混ざらず、終了コードも標準的なので、パイプや条件分岐に安心して使えます。

```bash
status=$(co call 0x3d40... co status)
co call 0x3d40... co browser get_links_from_page | grep github
co call --out /tmp/s.png 0x3d40... co browser take_screenshot && open /tmp/s.png
```

終了コードは、`0` が成功、`1` が失敗（ツールのエラー、ホワイトリスト外、接続の問題）、`2` が使い方の誤りです。

## ID

`co call` は、ローカルの ID（プロジェクトの `.co`、なければ `~/.co`）でリクエストに署名します。リモートが strict の信頼レベルで動いている場合に必要です。open や careful のエージェントでは鍵は要らず、そのまま使えます。

## 使い分け

- **co call**：実行するコマンドが正確にわかっていて、結果がすぐ欲しいとき（スクリプト、エージェントによる別のエージェントの操作、遠隔操作の手順）。
- **Python の `connect().input(prompt)`**：手順の決まっていない作業をリモートエージェントに渡し、進め方をその LLM に任せるとき。[マルチエージェントのネットワーク](/connect) をご覧ください。

### 関連項目

- [connect() と remote.call()](/connect)：この CLI の土台となる Python API
- [co browser](/tools/browser)：この CLI が手本にしたローカルのブラウザ CLI
- [host()](/host)：すべての呼び出しを制限するホワイトリストの設定
