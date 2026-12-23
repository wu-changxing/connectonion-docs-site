---
title: "OneDrive・SharePoint CLI（co onedrive）| ConnectOnion"
description: "リンクで共有された OneDrive や SharePoint のフォルダにあるファイルを、一覧、ダウンロード、アップロードします。1.9.9 のプレビュー版で使えます。"
heading: "OneDrive・SharePoint CLI（`co onedrive`）"
source: "51da4a78aba4"
anchors: ["who-can-do-what","what-it-changes","for-agents"]
---

ほかの人からリンクで共有された、OneDrive や SharePoint のフォルダ内のファイルを扱います。相手から届いた `https://<tenant>-my.sharepoint.com/:f:/g/personal/...` や `https://1drv.ms/...` のリンクを使います。

```bash
co auth microsoft                                             # once
co onedrive ls  <share-link>                                  # what the folder holds
co onedrive get <share-link> report.pdf --to ~/Downloads      # download one file
co onedrive put signed-letter.pdf --to <share-link>           # upload into the folder
co onedrive put v2.pdf --to <share-link> --replace            # replace a file of the same name
```

## 誰が何をできるか

できることは、リンクと Microsoft のサインインの両方で決まります。

- 誰でも**編集**できるリンクなら、`co teams` が使えない個人アカウント（outlook.com）でも `put` ができます。
- **表示**だけのリンクでは、`ls` と `get` ができます。`put` は HTTP 403 で止まり、このリンクではそのアカウントからファイルを追加できないと表示します。
- **特定のユーザー**に共有されたリンクは、そのうちの誰かとしてサインインしているときだけ使えます。それ以外の場合、Microsoft は 404 を返します。エラーには、リンクを確認するか、共有先のアカウントでサインインするよう表示されます。

通常の `co auth microsoft` のサインインでは、OneDrive と SharePoint へのアクセスを求めます。`co auth microsoft --core` では求めないので、`co onedrive` を使うときに再度サインインが必要になります。

## 変更されるもの

- `ls` は読み取るだけです。
- `get` はローカルに新しいファイルを 1 つ書き込みます。既存のファイルは上書きしません。
- `put` は共有フォルダにファイルを 1 つ追加します。同じ名前のファイルがすでにある場合、`--replace` を付けない限り何もアップロードしません。4 MB を超えるファイルは、アップロードセッションを使って 5 MiB ずつ送ります。

`put` を取り消すには、OneDrive か SharePoint でファイルを削除してください。`co onedrive` に削除の機能はありません。

## エージェントから使う

```python
from connectonion import Agent, OneDrive
agent = Agent("files", tools=[OneDrive()])
```

このツールには `list_shared(link)`、`download_shared(link, name, to)`、`upload_to_shared(path, link, replace=False)` があります。
