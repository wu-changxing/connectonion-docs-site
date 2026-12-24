---
title: "自動補完プロバイダー：Python ターミナル UI | ConnectOnion"
description: "Input と CommandPalette の自動補完にデータを供給するプロバイダーです。ConnectOnion での使い方を、Python の例と設定方法とあわせて説明します。"
heading: "自動補完のプロバイダー"
lead: "Input と CommandPalette の自動補完にデータを供給するプロバイダー"
source: "12576c9f962a"
anchors: ["quick-start","staticprovider","simple-display-value","with-descriptions","with-icons","fileprovider","custom-provider","provider-protocol","built-in-providers","fileprovider-2","staticprovider-2","related"]
---

## クイックスタート

```python
from connectonion.tui import Input, FileProvider, StaticProvider

# File autocomplete
text = Input(triggers={"@": FileProvider()}).run()

# Command autocomplete
commands = StaticProvider([
    ("/today", "/today", "Daily briefing"),
    ("/inbox", "/inbox", "Show emails"),
])
text = Input(triggers={"/": commands}).run()
```

## StaticProvider

固定の項目リストを使うプロバイダーです。

### シンプルな形（表示名、値）

```python
from connectonion.tui import StaticProvider

provider = StaticProvider([
    ("/today", "/today"),
    ("/inbox", "/inbox"),
])
```

### 説明付き

```python
provider = StaticProvider([
    ("/today", "/today", "Daily email briefing"),
    ("/inbox", "/inbox", "Show recent emails"),
])
```

### アイコン付き

```python
provider = StaticProvider([
    ("/today", "/today", "Daily briefing", "📅"),
    ("/inbox", "/inbox", "Show emails", "📥"),
])
```

## FileProvider

ファイルシステムを自動補完するプロバイダーです。

```python
from connectonion.tui import FileProvider

# Default: current directory
provider = FileProvider()

# Custom root
provider = FileProvider(root="src/")

# Results include:
# - Folders with 📁 icon
# - Files with type-specific icons
# - Fuzzy matched against query
```

## 独自のプロバイダー

Provider プロトコルを実装します。

```python
from connectonion.tui import DropdownItem

class MyProvider:
    def search(self, query: str) -> list[DropdownItem]:
        # Return matching items
        return [
            DropdownItem(display="Result", value="result"),
        ]
```

## Provider プロトコル

```python
class Provider(Protocol):
    def search(self, query: str) -> list[DropdownItem]:
        ...
```

`DropdownItem` またはタプル `(display, value, score, positions)` のリストを返します。

## 組み込みのプロバイダー

### FileProvider

種類ごとのアイコン付きでファイルシステムを閲覧する

### StaticProvider

必要に応じてメタデータを付けられる、固定の選択肢のリスト

## 関連項目

**Input**

トリガー文字で自動補完が働くテキスト入力

**Dropdown**

結果を表示するドロップダウンコンポーネント
