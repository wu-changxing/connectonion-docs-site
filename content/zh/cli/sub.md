---
title: "co sub：订阅其他智能体的技能 | ConnectOnion"
description: "关注另一个智能体的地址，把它发布的技能同步到你的电脑，供系统里的每个编程智能体使用（Claude Code、Codex、OpenClaw、Cursor、Kiro）。"
heading: "co sub"
lead: "关注另一个智能体的地址，把它发布的技能同步到你的电脑，供系统里的每个编程智能体使用（Claude Code、Codex、OpenClaw、Cursor、Kiro）。"
source: "751d388afd44"
anchors: ["quick-start","how-the-fan-out-works","commands","co-sub-sync-0xaddress-sync-one-publisher","co-sub-sync-every-subscription","co-sub-list-local-view-only","co-sub-remove-alias0xaddress","address-vs-alias","current-limits","see-also"]
---

## 快速开始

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

如果同步结果显示某个编程智能体的安装数量大于零，请重启它。只记录了订阅、没有同步或安装任何技能时，不需要重启。

## 分发的原理

每个经过签名的订阅，连同一起发布的配套文件，都会同步到 `~/.co/subs/<alias>/`，再分发给检测到的编程智能体。即使发布者改了自己的别名，本地别名也固定不变。启用的技能在 `co ai` 里也能用，名称是 `<alias>-<skill>`。

| 工具 | 目标位置 | 方式 |
| --- | --- | --- |
| Claude Code | ~/.claude/plugins/<alias>/ | 指向整个技能包的符号链接 |
| Codex | ~/.codex/skills/<alias>-<skill>/ | 每个技能一个符号链接 |
| OpenClaw | ~/.openclaw/skills/<alias>-<skill>/ | 每个技能一个符号链接 |
| Cursor | ~/.cursor/rules/<alias>-<skill>.mdc | 复制文件，并改写 frontmatter |
| Kiro | ~/.kiro/steering/<alias>-<skill>.md | 直接复制文件 |

只会处理你电脑上存在的工具（有 `~/.<tool>/` 目录）。

## 命令

`co sub sync <target>` 关注或刷新一个发布者。单独运行 `co sub`，会刷新 `~/.co/subscriptions.txt` 里的每一项。刷新时，会让由它安装的内容与当前经过签名的发布保持一致，包括已经撤下的技能。

### co sub sync <0xaddress>：同步一个发布者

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

再次运行就是刷新。发布者进入 `subscriptions.txt` 之后，可以用固定的本地别名代替地址：`co sub sync changxing`。`--relay <url>` 会覆盖配置里的中继。如果和你自己的文件或目录冲突，会保留你的内容并报告。

### co sub：同步全部订阅

```bash
co sub
```

依次读取 `~/.co/subscriptions.txt`，重新同步每个发布者。如果其中一个连不上，命令就在那里停止（遇错即停是有意的设计）。

### co sub list：只看本地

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

不发起网络请求。第一个数字是签名资料里的技能名称数，第二个是本地已有正文的数量。安装数量反映的是检测到的编程智能体。

### co sub remove <alias|0xaddress>

```bash
co sub remove changxing
```

与同步相反：从 `subscriptions.txt` 去掉那一行，移除由它为各个工具创建的链接和副本，并删除 `~/.co/subs/<alias>/`。名称相同但属于你自己的路径不会改动。

## 地址与别名

**第一次订阅必须使用 0x 地址**。别名是可以变的：发布者可以改掉自己的别名，中继也可能用一个熟悉的名字给出错误的智能体，而订阅者事后无从分辨。允许按别名订阅，就等于留下一个中间人攻击的漏洞。

用地址订阅之后，本地别名就固定在地址旁边。发布者以后改名，不会改变你的安装路径。固定的别名可以用来刷新；如果新别名不在 `subscriptions.txt` 里，就必须使用完整地址。

`~/.co/subscriptions.txt` 是纯文本。请让 `co sub sync` 和 `co sub remove` 来维护它，以及同步的内容和经过验证的版本状态：

```
# ~/.co/subscriptions.txt — agents you follow
# Format: <address> <alias>
0xcd92510bb6cc090374ecc345ef8c19b9d3797624fd1fbf7e078a9372fc31bdc1 changxing
0xabc...                                                           alice
```

## 目前的限制

- **发布者必须签名**：订阅方在写入之前，会验证发布者的 profile-v2 签名、正文和配套文件。旧版中继如果缺少经过签名的文件字节，同步就会失败。
- **没有按需的版本检查**：即使什么都没变，每次同步也会重新拉取完整的资料和每个技能的正文。以后中继会有 `profile-head` 端点，可以跳过没有变化的发布者；CLI 的用法不会变。

### 另请参阅

- [co setup](/cli/setup)：发布者一侧，设置 ~/.co/ 的身份和技能库
- [co skills](/cli/skills)：发现和导入你自己写的技能
- [多智能体联网](/connect)：中继、host 和 connect 的整体关系
