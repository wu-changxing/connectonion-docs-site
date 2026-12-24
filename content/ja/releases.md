---
title: "ConnectOnion リリースチャンネル：安定版とプレビュー版"
description: "ConnectOnion の安定版、安定化中の版、プレビュー版と、それぞれの正確なインストールコマンドです。"
heading: "リリースチャンネル"
lead: "安定版のインストール方法と、過去のバージョンの一覧です。"
source: "00a29a795092"
anchors: ["connectonion-198","connectonion-199a2","earlier-releases"]
---

おすすめ · 安定版

## ConnectOnion 1.9.8

普段使いの標準バージョンです。通常のアップグレードで、プレビュー版に置き換わることはありません。

`python -m pip install --upgrade connectonion`

[安定版のリリースノートを読む](/releases/1.9.8)

希望者向け · 最新のプレビュー版

## ConnectOnion 1.9.9a2

バージョンを正確に指定すると、まだテスト中の機能を使えます。Python 3.11 以降が必要です。

`python -m pip install --upgrade 'connectonion==1.9.9a2'`

[プレビュー版のノートを読む](/releases/1.9.9a2) [すべてのリリース](/releases/archive)

## 過去のリリース

過去のプレビュー版、リリースの検証記録、バージョンの方針は、アーカイブにすべてあります。

- [全リリースの履歴](https://github.com/openonion/connectonion/releases)
- [1.9.0a10 · REM リーダー](/releases/1.9.0a10)
- [1.9.7 · 1 つ前の安定版](/releases/1.9.7)
- [1.9.0a9 · 最初の REM リーダー](/releases/1.9.0a9)

**リリースチャンネルの仕組み**

バージョンを正確に指定すると、そのプレビュー版だけを使えます。通常の安定版のインストールには影響しません。安定版への昇格は、公開済みパッケージと実際のブラウザでのテストを経て行います。

- **アルファ**：X.Y.ZaN 未完成。希望する開発者向けの作業中の版です。
- **ベータ**：X.Y.ZbN 機能はそろっていて、テストを続けています。
- **リリース候補**：X.Y.ZrcN 残っているのは、リリースを妨げる問題の修正だけです。
- **安定版 / LTS**：X.Y.Z 通常のインストールにおすすめします。

[リリースの方針を読む](/releases/archive)
