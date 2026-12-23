---
title: "Python エージェントのログとセッション記録 | ConnectOnion"
description: "Agent の log と quiet オプションを設定し、.co/logs のプレーンテキストのログと、.co/evals の実行ごとのセッション記録を確認する方法を説明します。"
heading: "ログ"
lead: "デバッグと分析のために、動作を自動で記録します。"
source: "195fe8cace56"
anchors: ["quick-start","logging-modes","log-locations","plain-text-format-cologs","session-yaml-format-coevals","use-cases","view-logs","watch-plain-text-logs-in-real-time","search-for-errors","see-all-tool-calls","list-sessions","environment-variable","git-ignore","parameters"]
---

## クイックスタート

python

```python
# Default: logs to .co/logs/{name}.log + .co/evals/{input_slug}.yaml
agent = Agent("assistant")

# Quiet mode: no console output, but sessions still recorded
agent = Agent("assistant", quiet=True)

# Disable all logging
agent = Agent("assistant", log=False)

# Custom log file path
agent = Agent("assistant", log="debug.log")
```

## ログのモード

| quiet | log | コンソール | プレーンテキスト | セッション | 用途 |
| --- | --- | --- | --- | --- | --- |
| False | True/None | あり | あり | あり | 開発（デフォルト） |
| True | True/None | なし | なし | あり | 評価・テスト |
| False | False | あり | なし | なし | ベンチマーク |
| False | "path" | あり | 指定先 | あり | ログのパスを指定 |

## ログの保存場所

# シェル

```bash
.co/
├── logs/
│   └── assistant.log        # Plain text logs
└── evals/
    ├── what_should_i_do.yaml       # Session YAML (one per unique first input)
    └── what_should_i_do/
        └── run_1.yaml               # Per-run metadata + full messages
```

## プレーンテキスト形式（.co/logs/）

python

```log
============================================================
Session started: 2024-12-02 10:32:14
============================================================

[10:32:14] INPUT: Generate a Python function...
[10:32:14] -> LLM Request (co/gemini-3.7-flash) • 2 msgs • 3 tools
[10:32:15] <- LLM Response (1.1s) • 1 tools • 1.2k tokens • $0.0012
[10:32:15] -> Tool: generate_code({"language": "python"})
[10:32:15] <- Result (0.05s): def hello(): print("Hi")...
[10:32:16] [OK] Complete (2.3s)
```

## セッションの YAML 形式（.co/evals/）

セッションは、再生と評価のために YAML で保存されます。

yaml

```yaml
name: assistant
timestamp: 2024-12-02 10:32:14

turns:
  - input: "Generate a Python function"
    model: "co/gemini-3.7-flash"
    duration_ms: 2300
    tokens: 1234
    cost: 0.0012
    tools_called: [generate_code]
    result: "Here's a Python function..."
    messages: '[{"role":"system",...}]'
```

続きから再開したセッションでは、各ターンの `tools_called`、トークン数、コストは、そのターンに対応する `user_input` のトレースの境界から数え始めます。メッセージ履歴は再生できるよう累積されたままなので、以前の作業は文脈として残り、二重に数えられたり計上されたりすることはありません。

### 使いどころ

- セッションの再生：保存したセッションから文脈を復元する
- 回帰テスト：期待した結果と実際の結果を比べる
- 開発中の比較：プロンプトの編集で何が変わったかを確認する

## ログを見る

### プレーンテキストのログをリアルタイムで見る

```bash
tail -f .co/logs/assistant.log
```

### エラーを検索する

```bash
grep ERROR .co/logs/assistant.log
```

### すべてのツール呼び出しを見る

```bash
grep "Tool:" .co/logs/assistant.log
```

### セッションを一覧にする

```bash
ls -la .co/evals/
```

## 環境変数

環境変数でログファイルを上書きできます（優先順位は最も高い）。

```bash
CONNECTONION_LOG=debug.log python agent.py
```

## git の除外設定

`.gitignore` に追加します。

python

```gitignore
.co/logs/
.co/evals/
*.log
```

## パラメーター

`quiet`（bool）：コンソールへの出力を抑えます。セッションは記録されます。デフォルト：`False`

`log`（bool|str|Path）：ファイルへのログを制御します

- `None`/`True`：デフォルトの `.co/logs/{name}.log`
- `False`：すべてのログを無効にする
- `"path/to/file.log"`：ログのパスを指定する
