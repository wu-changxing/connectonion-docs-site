---
title: "co browser でスクリーンショットを撮る | ConnectOnion"
description: "co browser take_screenshot /tmp/full.png --full-page を実行してページ全体を保存したり、モバイル表示のデバッグ用に表示領域のサイズを設定したりできます。"
heading: "ブラウザのスクリーンショット"
lead: "Web アプリのデバッグに使える、手早いブラウザのスクリーンショット"
source: "c8a64795b503"
anchors: ["quick-start","command-format","examples","basic-screenshots","save-to-specific-path","custom-viewport-sizes","common-viewport-sizes","complete-examples","use-cases","debug-local-development","document-bugs","test-responsive-design","cicd-integration","url-handling","installation","standard-installation","framework-examples","nextjs","fastapi","django","react-dev-server","common-error-messages","tips","quick-debug","organize-screenshots","test-viewports","discover-functions","limitations","summary"]
---

## クイックスタート

2 つのコマンドでスクリーンショットを撮れます。コードは不要です。

```bash
co browser go_to localhost:3000
co browser take_screenshot
```

- すぐに撮影
- 開いたままのブラウザ
- 表示領域のサイズを指定できる
- PNG 形式

## コマンドの形式

co browser <function> [args...]

<function> 必須。`co browser help` に出る関数（go_to、take_screenshot、click など）か、AI エージェントを使う `do`

[args...] 任意。その関数に渡す文字列の引数

最初のコマンドで、1 つのブラウザを受け持つデーモンがバックグラウンドで起動します。その後のコマンドは、`co browser close` を実行するまで同じブラウザを操作します。

## 例

### 基本のスクリーンショット

```bash
# Screenshot local development
co browser go_to localhost:3000
co browser take_screenshot

# With specific port
co browser go_to localhost:8080
co browser take_screenshot

# External site
co browser go_to example.com
co browser take_screenshot
```

### 保存先を指定する

```bash
# Save to temp directory
co browser take_screenshot /tmp/debug.png

# Save with custom name
co browser take_screenshot homepage.png

# Save to subdirectory
co browser take_screenshot screenshots/test.png
```

### 表示領域のサイズを指定する

```bash
# Phone-sized viewport
co browser set_viewport 390 844

# Tablet-sized viewport
co browser set_viewport 768 1024

# Desktop-sized viewport
co browser set_viewport 1920 1080
```

名前の付いたデバイスのプリセットはありません。幅と高さをピクセルで指定してください。

## よく使う表示領域のサイズ

名前の付いたプリセットはありません。`set_viewport width height` に、必要なピクセル数を渡してください。

| コマンド | おおよその対象 | アイコン |
| --- | --- | --- |
| set_viewport 390 844 | iPhone 14/15 |  |
| set_viewport 360 800 | 一般的な Android |  |
| set_viewport 768 1024 | iPad |  |
| set_viewport 1920 1080 | フル HD のデスクトップ |  |

## 完全な例

```bash
co browser set_viewport 390 844
co browser go_to localhost:3000/checkout
co browser take_screenshot /tmp/checkout-mobile.png
```

```bash
co browser set_viewport 1920 1080
co browser go_to localhost:3000/xray
co browser take_screenshot bug-report.png
```

```bash
co browser go_to localhost:3000
co browser set_viewport 390 844 && co browser take_screenshot mobile.png
co browser set_viewport 768 1024 && co browser take_screenshot tablet.png
co browser set_viewport 1920 1080 && co browser take_screenshot desktop.png
```

## 使いどころ

### ローカル開発のデバッグ

開発中に見た目をすばやく確認する

```bash
# Quick check of homepage
co browser go_to localhost:3000
co browser take_screenshot

# Debug specific route
co browser go_to localhost:3000/api/status
co browser take_screenshot
```

### 不具合の記録

問題の証拠を画像で残す

```bash
# Capture error state
co browser go_to localhost:3000/error
co browser take_screenshot bug.png

# Mobile-specific issue
co browser set_viewport 390 844
co browser go_to localhost:3000/mobile-bug
co browser take_screenshot mobile-issue.png
```

### レスポンシブデザインのテスト

さまざまな表示領域のサイズでレイアウトを確認する

```
co browser go_to localhost:3000
co browser set_viewport 390 844 && co browser take_screenshot view-mobile.png
co browser set_viewport 768 1024 && co browser take_screenshot view-tablet.png
co browser set_viewport 1920 1080 && co browser take_screenshot view-desktop.png
```

### CI/CD への組み込み

見た目のテストを自動化する

```bash
# In GitHub Actions
co browser go_to $DEPLOY_URL
co browser take_screenshot artifacts/deployed.png
co browser close
```

## URL の扱い

コマンドは URL を適切に補います。

- localhost→http://localhost
- localhost:3000→http://localhost:3000
- example.com→https://example.com
- http://example.com→http://example.com（変更なし）

## インストール

### 標準のインストール

ブラウザ自動化には、Patchright（検出回避のパッチを当てた Playwright のフォーク）を使っています。

```bash
pip install patchright
patchright install chrome
```

ブラウザが見つからない場合は、Chromium がユーザー単位で自動インストールされます。管理者権限は不要です（v1.2.1 以降）。

## フレームワーク別の例

### Next.js

```bash
co browser go_to localhost:3000
co browser take_screenshot
co browser go_to localhost:3000/_error
co browser take_screenshot error.png
```

### FastAPI

```bash
co browser go_to localhost:8000
co browser take_screenshot
co browser go_to localhost:8000/docs
co browser take_screenshot api-docs.png
```

### Django

```bash
co browser go_to localhost:8000
co browser take_screenshot
co browser go_to localhost:8000/admin
co browser take_screenshot admin.png
```

### React の開発サーバー

```bash
co browser go_to localhost:3000
co browser take_screenshot
co browser set_viewport 390 844 && co browser take_screenshot mobile.png
```

## よくあるエラーメッセージ

- **❌ unknown command: frobnicate**：関数名が見つかりません。co browser help を実行して、使える関数を確認してください
- **❌ Browser tools not installed**：次を実行してください：pip install patchright && patchright install chrome
- **❌ Cannot reach http://localhost:3000**：サーバーは動いていますか？
- **❌ Cannot save to /root/test.png (permission denied)**：ファイルの権限を確認してください

## ヒント

### 手早いデバッグ

`co browser go_to localhost:3000 && co browser take_screenshot` だけで、すぐに結果を確認できます

### スクリーンショットを整理する

`/tmp/bugs/issue-123.png` のように、内容がわかる絶対パスを使います。相対パスは、デーモン自身の作業ディレクトリを基準に解決されます

### 表示領域を変えて試す

撮影の前に `set_viewport width height` を使います。名前の付いたデバイスのプリセットはありません

### 関数を調べる

`co browser help` を実行すると、呼び出せる関数とその引数がすべて表示されます

## 制限事項

- ブラウザのウィンドウはデーモンごとに 1 つです。設定の違うブラウザを起動するには、先に閉じてください
- 相対パスは、シェルのカレントディレクトリではなく、デーモンの作業ディレクトリを基準に解決されます
- デフォルトではブラウザのウィンドウが表示されます（表示しない場合は `--headless` を付けます）
- スクリーンショットは PNG で保存されます

込み入った操作は、`co browser "..."` で AI エージェントに任せるか、`BrowserAutomation` ツールを直接使ってエージェントを作ってください。

## まとめ

`co browser` を使うと、開いたままのブラウザをシェルからスクリプトで操作できます。手順が決まっているなら関数を直接呼び出し、そうでなければ `do "..."` で AI エージェントに任せます。開発中のデバッグに最適です。
