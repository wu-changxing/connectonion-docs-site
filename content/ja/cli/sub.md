---
title: "co sub：公開スキルをフォローする | ConnectOnion"
description: "別のエージェントのアドレスをフォローし、公開されたスキルを自分のマシンにミラーして、すべてのコーディングエージェント（Claude Code、Codex、OpenClaw、Cursor、Kiro）で使えるようにします。"
heading: "co sub"
lead: "別のエージェントのアドレスをフォローし、公開されたスキルを自分のマシンにミラーして、すべてのコーディングエージェント（Claude Code、Codex、OpenClaw、Cursor、Kiro）で使えるようにします。"
source: "751d388afd44"
anchors: ["quick-start","how-the-fan-out-works","commands","co-sub-sync-0xaddress-sync-one-publisher","co-sub-sync-every-subscription","co-sub-list-local-view-only","co-sub-remove-alias0xaddress","address-vs-alias","current-limits","see-also"]
---

## クイックスタート

```bash
# Subscribe to a publisher (first time needs the full 0x address)
co sub sync 0xcd92510bb6cc090374ecc345ef8c19b9d3797624fd1fbf7e078a9372fc31bdc1

# Re-sync every publisher you follow (refresh after they push new versions)
co sub

# Show who you follow (local only, no relay calls)
co sub list

# Stop following
co sub remove changxing
```

同期の結果で、インストール数が 1 以上と表示されたコーディングエージェントは再起動してください。フォローを記録しただけで、ミラーもインストールもされたスキルがない場合は、再起動は要りません。

## 配布の仕組み

署名された 1 つのフォロー対象は、公開された付属ファイルも含めて `~/.co/subs/<alias>/` にミラーされ、見つかったコーディングエージェントに配布されます。公開元が名前を変えても、ローカルの別名は固定されたままです。有効なスキルは、`co ai` でも `<alias>-<skill>` として使えます。

| ツール | 配布先 | 方法 |
| --- | --- | --- |
| Claude Code | ~/.claude/plugins/<alias>/ | バンドル全体へのシンボリックリンク |
| Codex | ~/.codex/skills/<alias>-<skill>/ | スキルごとのシンボリックリンク |
| OpenClaw | ~/.openclaw/skills/<alias>-<skill>/ | スキルごとのシンボリックリンク |
| Cursor | ~/.cursor/rules/<alias>-<skill>.mdc | フロントマターを書き換えたファイルのコピー |
| Kiro | ~/.kiro/steering/<alias>-<skill>.md | ファイルの単純なコピー |

対象になるのは、マシンにあるツール（`~/.<tool>/` ディレクトリがあるもの）だけです。

## コマンド

`co sub sync <target>` は、1 つの公開元をフォローするか、更新します。引数なしの `co sub` は、`~/.co/subscriptions.txt` のすべての項目を更新します。更新では、co が管理するインストール済みのものを現在の署名済みの公開内容に合わせ、取り下げられたスキルも反映します。

### co sub sync <0xaddress>：1 つの公開元を同期する

```bash
co sub sync 0xcd92510bb6cc090374ecc345ef8c19b9d3797624fd1fbf7e078a9372fc31bdc1
```

```text
Fetching profile 0xcd92510bb6cc...
✓ Subscribed to changxing (0xcd92510bb6cc...)
  mirrored 18 skill(s) → /Users/you/.co/subs/changxing
  claude: installed 18 skill(s)
  codex: installed 18 skill(s)
  openclaw: installed 18 skill(s)
  cursor: installed 17 skill(s)

→ Restart your coding agent to load the new skills.
```

もう一度実行すると更新されます。公開元が `subscriptions.txt` に入った後は、固定されたローカルの別名を短縮形として使えます：`co sub sync changxing`。`--relay <url>` は、設定済みのリレーを上書きします。自分で作ったファイルやディレクトリと衝突する場合は、それを残して報告します。

### co sub：フォロー中のすべてを同期する

```bash
co sub
```

`~/.co/subscriptions.txt` を順にたどり、公開元を一つずつ同期し直します。接続できない公開元があると、そこで止まります（すぐに失敗させるのは意図した動作です）。

### co sub list：ローカルの表示だけ

```bash
co sub list
```

```text
                              Subscriptions
┏━━━━━━━━━━━┳━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━━┳━━━━━━━━━━━━━━━━━┳━━━━━━━━━━━┓
┃ Alias     ┃ Address            ┃ Version ┃ Listed/Mirrored ┃ Installed ┃
┡━━━━━━━━━━━╇━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━━╇━━━━━━━━━━━━━━━━━╇━━━━━━━━━━━┩
│ changxing │ 0xcd92510bb6cc…  │ v0.1.0  │           18/18 │ codex:18  │
└───────────┴────────────────────┴─────────┴─────────────────┴───────────┘

Stored in: /Users/you/.co/subscriptions.txt
```

ネットワークへの通信はありません。1 つ目の数は署名されたプロフィールにある名前の数、2 つ目はローカルで使える本文の数です。インストール数は、見つかったコーディングエージェントを反映します。

### co sub remove <alias|0xaddress>

```bash
co sub remove changxing
```

同期の逆です。`subscriptions.txt` から行を外し、co が管理するツールごとのリンクとコピーを取り除き、`~/.co/subs/<alias>/` を削除します。名前が同じでも、自分で作ったパスには触れません。

## アドレスと別名

**初めてフォローするときは 0x アドレスが必要です。** 別名は変わることがあります。公開元が別名を変えることも、リレーがなじみのある名前で別のエージェントを返すこともあり得ますが、フォローする側は後からそれに気付けません。別名でのフォローを認めると、中間者攻撃（MITM）の穴になります。

アドレスでフォローすると、その横にローカルの別名が固定されます。後で公開元が名前を変えても、インストール先のパスは変わりません。固定された別名は更新に使えます。`subscriptions.txt` にない新しい別名では、完全なアドレスが必要です。

`~/.co/subscriptions.txt` はプレーンテキストです。ミラーと認証済みのリビジョンの状態とともに、`co sub sync` と `co sub remove` に管理させてください。

```
# ~/.co/subscriptions.txt — agents you follow
# Format: <address> <alias>
0xcd92510bb6cc090374ecc345ef8c19b9d3797624fd1fbf7e078a9372fc31bdc1 changxing
0xabc...                                                           alice
```

## 現在の制限

- **署名付きの公開元が必要です。** フォローする側は、公開元の profile-v2 の署名、本文、付属ファイルを検証してから書き込みます。署名済みファイルのデータを省く古いリレーでは、同期が失敗します。
- **バージョンだけを軽く確認する機能はありません。** 何も変わっていなくても、同期のたびにプロフィール全体とすべてのスキルの本文を取得し直します。将来 `profile-head` のリレーエンドポイントができれば、変わっていない公開元を飛ばせるようになります。CLI の使い方は変わりません。

### 関連項目

- [co setup](/cli/setup)：公開する側。~/.co/ の ID とスキルのライブラリを設定する
- [co skills](/cli/skills)：自分で書いたスキルを探して取り込む
- [マルチエージェントのネットワーク](/connect)：リレー、ホスト、接続の全体像
