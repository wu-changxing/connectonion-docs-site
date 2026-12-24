---
title: "co server：自分のサーバーの登録、確認、デプロイ | ConnectOnion"
description: "マシンを登録し、事前チェックで満たしていない要件を特定してから、co deploy --to でデプロイします。"
heading: "co server"
source: "496b405a193f"
anchors: ["why-a-server-rather-than-a-container","co-server-new","co-server-add","co-server-ls","co-server-check","co-server-ssh","forget-vs-destroy","co-server-invoice","what-lives-on-the-server","see-also"]
---

自分で所有し、その*上に*デプロイするサーバーです。毎回作り直しては捨てるコンテナではありません。

```bash
co server new prod                       # have one created for you
co server add prod --ssh you@1.2.3.4     # or register one you already have
co server ls                             # what you can deploy to, and what each costs
co server invoice prod                   # its invoices (monthly billing)
co server check prod                     # preflight
co server ssh prod                        # a shell on it
co deploy --to prod                       # put an agent there
```

## コンテナではなくサーバーを使う理由

ホスト型のコンテナは、デプロイのたびに作り直され、まっさらな状態で始まります（ConnectOnion Cloud も、2026 年 12 月 21 日に終了するまでこの方式でした）。自分のサーバーには、次の利点があります。

- **ID が残ります。** 以前は、再デプロイのたびに新しいエージェントのアドレスが作られていました。そのためエージェントのメールアドレスが変わり、ほかのエージェントから得ていた信頼関係もすべて無効になっていました。
- **履歴が途切れません。** `.co/logs/` と `.co/evals/` は、Control Center が過去について表示する内容そのものです。
- **午前 2 時に手作業で直したものが、翌日も残っています。** イメージが正となる方式では、次のデプロイで失われます。

自分のサーバーでは、デプロイはコードを同期し、systemd のユニットを再起動します。`.co/` には一切触れないので、3 つとも成り立ちます。

## co server new

サーバーを代わりに作ってもらい、ローカルに登録します。IP を入力する必要はありません。料金と課金の方法を示し、確認を求めます。

サーバーの課金の方法はバックエンドが決め、確認画面にはそのとき適用される方法が表示されます。CLI はそれを `/servers/pricing` から読むので、バックエンドが使う方法と違うものを示すことはありません。

- **月払い、前払い**（月額課金に対応した oo-api）：最初の 1 か月分は、サーバーの作成時に課金されます。その後は、各月の始まりにクレジットから課金されます。destroy すると、その月の使わなかった分が返金されます。
- **12 か月分の前払い**（それ以前のバックエンド）：作成時に 1 年分が課金され、確認画面には `$30 / month — $360.00 for 12 months, charged now` と表示されます。

月額課金のバックエンドでは次のようになります。

```
$ co server new prod --machine e2-standard-4 --disk 200

  name          prod
  region        australia-southeast1
  machine       e2-standard-4 — 4 vCPU, 16 GB
  disk          200 GB pd-balanced — 20 GB included, $0.18 / GB / month beyond
  cost          $222.40 / month — first month charged now, then at the start of each month from credits; destroy refunds the unused part
  your balance  $500.00 → $277.60 after the first month

? Create it? (y/N)
```

最初の 1 か月分はサーバーの作成時に課金され、サーバーができると、いつまで支払い済みかが表示されます。その後の各月は、始まるときにクレジットから課金されます。残高は最初の 1 か月分に足りている必要があり、アカウントに未払いがあってもいけません。足りない場合、コマンドは止まり（わかる場合は確認を求める前に）、何も作成も課金もされません。マシンを作れなかった場合は、その月の分が全額返金されます。確認を省けるのは `--yes` だけです。

マシンは標準で**シドニー**に作られ、Ubuntu 24.04 で起動し、リカバリーフレーズから導いた SSH 鍵が入ります。それ以外は何もインストールされていません。最初の `co deploy --to` が、python、venv、systemd、Caddy を設定します。

| フラグ |  |
| --- | --- |
| `--machine e2-medium` | 別のサイズ。一覧と料金はバックエンドから取得する |
| `--disk 200` | より大きなディスク。バックエンドが提供するサイズから選ぶ（20 GB は料金に含まれる） |
| `--region asia-southeast1` | シドニー以外の場所に作る |
| `--yes` | 料金の確認を省く |

知らない `--machine` を指定すると、販売中のものを月額料金付きで一覧にします。そのため `co server new prod --machine list` で一覧を見られます。16 GB の `e2-standard-4` と 32 GB の `e2-highmem-4` は、ブラウザやモデルを動かすエージェント向けです。

割り当てはリージョンごとに別々です。シドニーは、稼働中のサーバーが 4 台になると上限に達します（GCE の外部アドレスの上限で、こちらの制限ではありません）。上限に達したときは、`--region` で別の場所を選べます。

```bash
co server new backup --region asia-southeast1
```

12 か月分前払いのバックエンドでは、`--disk` を無視せずに拒否し、残高の行には課金後の残りを示します。

## co server add

すでに持っているマシンを登録します。渡すのは **ssh の接続先であって、認証情報ではありません**。内部で `ssh` を呼び出すので、ssh エージェントと `~/.ssh/config` がそのまま働きます。

```bash
co server add pi --ssh pi@192.168.1.50
```

その後の処理は、こちらで作ったサーバーとすべて同じコードです。違いは 1 つだけです。手で登録したマシンにはこちらのホスト名がないため、デプロイ時に https は設定されません。

## co server ls

デプロイできる先を、**課金されている**ものと突き合わせて一覧にします。

```
NAME     TARGET           LAST CHECK            BILLING
prod     co@1.2.3.4       ok                    $222.40/mo · paid until 2026-12-12, renews from credits
lab      co@5.6.7.8       never checked         suspended for non-payment — $30.00 unpaid, disk kept
ghost    co@9.9.9.9       not registered here   $30.00/mo · paid until 2026-12-01, renews from credits

1 server(s) you are billed for are not registered on this machine: ghost
  co server add <name> --ssh <target>   to use one from here
  co server destroy <name>              to stop paying for one

lab owes $30.00 and is stopped; it is deleted on 2026-12-01 unless you top up.

Balance $100.00 does not cover the next month of these servers ($282.40).
A month left unpaid stops the server, then deletes it. Top up before 2026-12-01.
```

サーバーごとに、月額料金、支払い済みの期限（次の月の課金日）、未払い額を示します。表の下には、すべてのサーバーの次の 1 か月分を合わせて残高で払えるかどうかが出ます。以前の 12 か月契約で購入したサーバーには、代わりに `prepaid until <date>` と表示されます。

未払いの月がある間は、サーバーを新しく作れません。必要な残高は、新しいサーバーの 1 か月分に、すでに持っている全サーバーの 1 か月分を加えた額です。

残高で払えない月があると、サーバーは停止され（ディスクは残ります）、未払いが続くと削除されます。未払いのあるサーバーについて、`ls` は停止される日と削除される日を示します。バックエンドの `unpaid_since`（最も古い未払いの月の終わり）に、`pricing.unpaid` のスケジュールの日数を加えたものです。再開したサーバーには新しい IP が付きます。`ls` は、アドレスがローカルの項目と一致しないことに気付き、更新するための `co server add` の行を表示します。

`~/.co/servers.yaml` はキャッシュで、正式な記録はバックエンドにあります。バックエンドだけが示せる行は、**課金されているのに、ここに登録されていない**サーバーです。別のノート PC で作ったものや、`co server forget` で外したものなど、料金を払っているのに `co` が本来なら示せないサーバーがわかります。

オフラインや未認証のときは、BILLING の列が省かれ、ローカルの接続先は引き続き表示されます。「問い合わせできなかった」と「何も持っていない」は別の答えなので、混同されることはありません。

## co server check

「自分のマシンでは動かない」の理由がわかるようにする、事前チェックです。Ubuntu 24.04、python 3.11 以降、systemd、十分なディスクを調べ、漠然とした失敗ではなく、満たしていない要件の名前を示します。

## co server ssh

```bash
co server ssh prod                                   # a shell
co server ssh prod 'journalctl -u myagent -f'        # logs
co server ssh prod 'systemctl status myagent'
```

## forget と destroy の違い

あえて 2 つのコマンドに分けています。一方は課金を止め、もう一方は止めないためです。

|  | 内容 | マシン |
| --- | --- | --- |
| `co server forget prod` | ローカルの項目を外す | 動き続け、課金も続く |
| `co server destroy prod` | サーバーを取り壊す | なくなる。その月の使わなかった分が返金される（以前の 12 か月契約では、その年の使わなかった分） |

「remove」という 1 つのコマンドにすると、どちらを実装しても失敗が起きます。支払いを止めたつもりで課金が続くか、設定を整理したつもりで本番環境を削除するかのどちらかです。

`destroy` は、y/N ではなく、**名前を入力し直す**よう求めます。反射的な「y」こそ、2 つ目の失敗の原因になるためです。入力の前に返金される内容を示し、その後に金額とクレジットノートを表示します。

```
$ co server destroy prod
This destroys the machine 'prod' and everything on it.
The disk, the agent's identity, its logs — none of it is recoverable.
The unused part of this month (about $111.20) is refunded to your credits, and the monthly billing stops.

? Type the server name to confirm (prod): prod

Destroying prod …
✓ prod destroyed
$111.20 refunded to your credits for the unused part of this month — credit note SRV-2026-11-000124.
co server invoice prod SRV-2026-11-000124   to see it
```

進行中の月の支払いが一度もされていないサーバー（猶予期間中）には、返金するものがありません。代わりに、動いた日数分が未払いになります。コマンドは、そのサーバーについてまだ支払うべき合計額を示し、その額は次のチャージのときに課金されます。以前の 12 か月契約のサーバーでは、代わりにその年の使わなかった分を金額で返金します：`$150.41 of $360.00 refunded`。

## co server invoice

毎月の課金と、破棄したサーバーの最後の日割り分には、それぞれ請求書があります。

```bash
co server invoice prod                                  # list them
co server invoice prod 1                                # print one, by its row in the list
co server invoice prod SRV-2026-12-000123               # or by its number
co server invoice prod SRV-2026-12-000123 --pdf SRV-2026-12-000123.pdf
co server invoice prod --month 2026-12                  # print the ones issued that month
co server invoice --all --month 2026-12                 # every server's, for one month
co server invoice prod --month 2026-12 --json           # the backend's JSON
```

```
INVOICE SRV-2026-12-000123   PAID
Issued    2026-12-12
Bill to   Fictional Widgets Pty Ltd
Server    prod (e2-standard-4, 200 GB disk)
Period    2026-11-12 to 2026-12-12, 30 days

Description                                                 Months   Per month      Amount
e2-standard-4 server                                             1     $190.00     $190.00
200 GB pd-balanced disk: 180 GB beyond the 20 GB included        1      $32.40      $32.40
                                                                     Total USD     $222.40
```

月は UTC で数え、請求書の発行日で選びます。`--month` のない `--all` は今月を指します。金額と明細はすべてバックエンドのもので、CLI が合計を計算することはありません。`--pdf` は、そのテキストを A4 のページに書き出します。請求書ごとに新しいページから始まり、長い行は折り返します。番号も月も付けない `--pdf` は、サーバーの請求書が 1 通だけならそれを書き出し、複数ある場合は推測せずに拒否します。`--pdf` と `--json` は併用できません。`--all` にはサーバー名を指定できません。

PDF は組み込みの Courier フォントを使い、西ヨーロッパの文字（cp1252 の文字集合）だけを描画します。中国語など、別の文字で書かれた請求先の名前や住所は PDF に入らず、その旨の行が付き、代わりにアカウントのアドレスが表示されます。全文は `co server invoice <name> <number>` で表示できます。12 か月分前払いのままのバックエンドは、サーバーの請求書を発行しません。その場合、コマンドがそう伝えます。

## サーバーに置かれるもの

```
/srv/<agent>/            code, rsynced each deploy
/srv/<agent>/.venv       dependencies
/srv/<agent>/.co/        identity/logs preserved; project config and skills synced
/etc/systemd/system/<agent>.service
/etc/caddy/Caddyfile     the hostname, proxied to the agent
```

プロジェクトの直下にある `.gitignore` に書かれたパスも残ります。`work/` や `state/` のように、プロジェクトの中で実行時に作られるディレクトリに使ってください。

コンテナが担っていた役割は `systemctl` が果たします。`Restart=always` でクラッシュから復旧し、`enable` で起動時に開始し、journald でログを残します。

## 関連項目

- [deploy.md](../network/deploy.md)：3 つのデプロイ方法
- [host.md](../network/host.md)：`host()` の動作
