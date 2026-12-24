---
title: "co env：查看和修改环境设置（keys.env） | ConnectOnion"
description: "用 co env 查看配置来自哪里（值默认隐藏）、设置或删除配置项，并诊断格式出错的 keys.env 文件。"
heading: "`co env`：查看、设置和修复所选的 env 文件"
source: "23389e762d5d"
anchors: ["what-co-env-shows","set-and-unset-rules","a-broken-file","exit-codes","where-else-the-selected-file-shows-up"]
---

1.8.4 新增。`co env` 处理本次运行所选的 env 文件：默认是全局的 `~/.co/keys.env`，或用 `co --env-file PATH` 指定的文件（见[选择环境](environment.md)）。它自己从不选择文件，也从不改动你 shell 里的变量。

```bash
co env                              # every setting, all values hidden, with its source
co env --json                       # redacted sources as JSON
co env show --reveal                # the same with full values (keep out of shared logs)
co env path                         # the selected file's path, bare, for $(co env path)
co env get OPENAI_API_KEY           # one value, bare, as a command would see it
co env set OPENAI_API_KEY sk-...    # save one setting; creates the file if needed
co env unset OPENAI_API_KEY         # remove one setting
co --env-file ./project.env env     # the same commands on a project file
```

## `co env` 显示什么

```
Env file: ~/.co/keys.env (global)
SETTING             VALUE               SOURCE
OPENONION_API_KEY    [redacted]          file
MODEL               [redacted]          process (overrides file)
GOOGLE_EMAIL        [redacted]          ignored: process provider record
All values are hidden; use show --reveal for full values.
Next: co env set <KEY> <value>
```

- **SOURCE** 说明某项设置是否生效。`process overrides file` 表示你的 shell 导出了同名但值不同的变量，这时以进程里的值为准。`ignored` 表示文件里有某个服务商的记录，但 shell 提供了另一份；记录总是整份使用，从不合并（见 #1444）。
- 所有值默认显示为 `[redacted]`，包括自定义名称、密码和含有凭据的 URL。`show --reveal` 才会明确显示完整的值。
- `co env --json` 和 `co env show --json` 给出隐藏了值的来源信息，包括只存在于进程里的服务商和 ConnectOnion 设置。JSON 不能和 `--reveal` 一起用。
- `get` 会明确打印一个实际生效的值。Google 和 Microsoft 的字段取自服务商命令使用的同一份完整记录。如果进程里的记录缺少某个字段，不会改用文件里另一个账号的值，而是以退出码 1 退出。
- 文件按原样读取，不会加载到进程里。

## `set` 和 `unset` 的规则

`co env set` 以原子方式重写文件，用的是刷新服务商令牌时的同一把锁；它保留每条注释和无关的行，给带空格的值加引号，并在 Unix 上让文件保持仅所有者可读写（`0600`）。已有的键在原位置替换，新的键追加到末尾。

有三类名称会被拒绝，并各自给出应该用的命令：

| 名称 | 原因 | 改用 |
| --- | --- | --- |
| `AGENT_CONFIG_PATH` | 它决定读取哪个全局目录，所以那个目录里的文件不能设置它 | 在 shell 里运行 `export AGENT_CONFIG_PATH=/path/to/.co` |
| `GOOGLE_ACCESS_TOKEN`、`GOOGLE_REFRESH_TOKEN`、`GOOGLE_TOKEN_EXPIRES_AT`、`GOOGLE_SCOPES`、`GOOGLE_EMAIL` | 账号记录是整份写入的；只改一个字段，可能会和其余字段对应不同的账号 | `co auth google` |
| 同样的五个 `MICROSOFT_*` 字段 | 规则相同 | `co auth microsoft` |

对这些记录字段中的任意一个运行 `co env unset`，会删除**整份**记录，并明确告诉你。要从文件里断开一个账号，就用这种方式。

如果你的 shell 导出了刚设置的名称，`set` 仍然会保存，然后告诉你：在 shell 里 `unset` 之前，shell 的值会一直优先。

## 文件出错时

`~/.co/keys.env` 里只要有一行格式不对（粘贴的 key 多了一个引号，或某行没有 `=`），所有 `co` 命令都会以退出码 2 停止：

```
~/.co/keys.env: invalid syntax on line 7. Next: co env
```

`co env` 是唯一还能对这个文件运行的命令。它会再次给出行号（从不显示该行内容，因为可能是密钥），并以退出码 2 退出，直到你在编辑器里改好那一行。`co env set` 拒绝重写自己解析不了的文件，所以出错的那一行不会被悄悄丢掉。

## 退出码

| 退出码 | 含义 | 下一条命令（会打印出来） |
| --- | --- | --- |
| 0 | 完成 | `co env set <KEY> <value>`、`co env get <KEY>`；全局文件还不存在时是 `co init` |
| 1 | `get` 或 `unset` 指定的设置不存在 | `co env set <KEY> <value>` / `co env` |
| 2 | 名称有误、名称受保护、明确指定的文件不存在，或文件无法解析 | 消息里写明的命令：`co env`、`co env set …`、`co auth google`，或 shell 的 `export` |

`co env path` 和 `co env get` 只打印值本身，方便和 `$(...)` 组合使用；只有这两条命令不打印 `Next:` 行。

## 所选文件还会出现在哪里

`co status`、`co doctor` 和 `co keys` 检查的是同一组来源，缺少服务商 key 时会给出 `co env set …` 作为解决办法。`co gmail`、`co gdrive`、`co gcalendar`、`co youtube`、`co outlook` 以及对应的 SDK 客户端，会说明不完整的账号记录来自哪个文件（或来自进程），并在要求你重新授权之前先提示用 `co env` 查看。
