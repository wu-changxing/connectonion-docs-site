---
title: "SMS CLI：Android のメッセージを読む（co sms）| ConnectOnion"
description: "Android スマートフォンをペアリングし、SMS をコマンドラインから読めます。メッセージは自分のコンピュータで復号され、自分でも AI エージェントでも使えます。"
heading: "SMS CLI（`co sms`）"
source: "ae4b0b1cff7f"
---

`co sms` は、OpenOnion Messages とペアリングし、ローカルで復号した SMS を読み、取り消し可能なスマートフォンの認証情報を管理します。

```bash
co sms pair                         # signed QR + human code comparison
co sms inbox -n 20 --pending        # unacknowledged messages
co sms inbox --json                 # machine-readable, no terminal styling
co sms devices                      # security inventory
co sms devices revoke <device-id>   # revoke one phone
```

`co sms pair` は、現在のプロジェクトの Ed25519 の ID で、有効期間の短いチャレンジに署名します。Android で QR コードを読み取り、両方の画面の 6 桁の数字を見比べてから確定してください。スマートフォンが受け取るのは、アップロード専用の認証情報です。エージェントの秘密鍵とリカバリーフレーズがプロジェクトの外に出ることはありません。

ペアリングで `--json` を付けると、`--no-wait` も有効になります。端末の鍵を信頼するかどうかは人が判断することで、スクリプトでは安全に決められないためです。Python のペアリング API は、呼び出し側に同等の認証済みの承認手段がある場合にだけ使ってください。

受信トレイの出力は、現在のプロセスの中で復号されます。暗号文が本物であっても、SMS の本文と送信者の項目は信頼できない入力として扱われます。JSON モードでは `trusted: false` を保ち、ターミナルモードではメッセージの内容を表示する前に制御文字を取り除きます。

Python の API、エンドツーエンド暗号化の範囲、受信確認、削除、セキュリティ上の制限については、[SMS 受信トレイのツール](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/sms.md) をご覧ください。
