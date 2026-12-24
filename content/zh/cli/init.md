---
title: "co init：完成本地设置或初始化项目 | ConnectOnion"
description: "初始化身份、本地资料、内置技能链接和命令索引。重新运行全局或项目设置，可以补上缺失的部分，并保留你的修改。"
heading: "co init 命令"
source: "0deb21e94754"
anchors: ["quick-start","global-setup-no-path","codex-cli-and-browser-sign-in","rem-setup","telling-codex-and-claude-code-that-co-exists","rerun-to-repair-missing-setup","project-setup-explicit-path","options","migrating-scripts"]
---

`co init` 准备本地身份、资料、编程智能体的接入和 REM。初始化项目必须明确给出目录，例如 `co init ./`。

## 快速开始

```bash
co init                           # identity, profile, skills, command index and first REM notebook
co init --yes                     # same prompt-free global setup
co init --no-rem                  # skip REM setup
co init ./ --yes                  # configuration in this existing project
co init /path/to/project --yes    # configuration in another existing project
co init ./ --template co-ai       # also add the hosted agent template
```

路径必须是已经存在的目录。要用默认的 `co-ai` 模板新建目录，请用 `co create my-agent`。

## 全局设置：不带路径

单独运行 `co init`，会在 `~/.co/keys/` 里创建或沿用签名身份，并尝试完成托管 key 的登录，把凭据保存到 `~/.co/keys.env`。如果没有本地资料文件 `~/.co/agent.json`，它也会创建。已有的资料会保留；只想修改其中几项时，用 `co setup --name my-agent --bio "My work" --no-skills`。

### Codex CLI 与浏览器登录

全局的 `co init`（包括 `--no-rem`）按这个顺序查找 Codex：

1. PATH 里的 `codex`；
2. `/Applications/ChatGPT.app/Contents/Resources/codex-cli/bin/codex`；
3. `/Applications/Codex.app/Contents/Resources/codex-cli/CodexCLI.app/Contents/MacOS/codex`。

如果明确设置了 `CODEX_CMD`，会保留这个设置。以前独立安装在 `~/.local/bin/codex` 的版本，即使这个目录不在 PATH 里也会沿用。REM 的 `codex exec` 和 `co rem doctor` 用的也是这套查找方式。

如果都找不到，init 会在 macOS 和 Linux 上使用 [OpenAI 官方的独立安装脚本](https://github.com/openai/codex#installing-and-running-codex-cli)。它通过 HTTPS 从 `https://chatgpt.com/codex/install.sh` 下载脚本，临时保存，然后用 `sh` 运行，并设置 `CODEX_NON_INTERACTIVE=true` 和 `CODEX_INSTALL_DIR="$HOME/.local/bin"`。[安装脚本](https://github.com/openai/codex/blob/main/scripts/install/install.sh)会在安装前核对发布文件的 SHA-256 摘要。不需要 npm、Homebrew 或 sudo，也不会弹出安装提问。等价的手动命令是：

```bash
curl -fsSL https://chatgpt.com/codex/install.sh | CODEX_NON_INTERACTIVE=true sh
```

只有独立安装失败时，init 才会在有 npm 的情况下尝试 `npm install -g @openai/codex`，然后在有 Homebrew 的 macOS 上尝试 `brew install --cask codex`。最后的摘要会报告沿用的路径、安装的版本和路径，或失败原因以及准确的重试命令，还会打印一行撤销方法。独立安装脚本可能会在你的 shell 配置文件里加一段 `Codex installer` 的 PATH 设置；打开新的终端后就能直接使用 `codex`。ConnectOnion 可以立即使用完整的安装路径，定时运行时也一样。

init 会检查 `<resolved CLI> login status`。需要登录时，它运行 `<resolved CLI> login`，打开浏览器让你登录 ChatGPT。这次尝试最多等 45 秒，然后再检查一次状态。取消、失败或没有完成浏览器登录，都不影响 init 的其余步骤继续进行。REM 会检查 `claude auth status --json`，如果 Claude Code 已经就绪就用它代替；否则会记录定时任务正在等待 Codex 登录，完成本地笔记本的设置，并打印准确的登录命令，后面跟着 `co rem start`。重复运行 init 时，已有的笔记本和定时任务会保留。

要撤销独立安装，请删除 `~/.local/bin/codex`、`~/.local/bin/codex-code-mode-host` 和 `~/.codex/packages/standalone/`（如果设置了 `CODEX_HOME`，则是打印出来的包路径），然后删掉 shell 配置文件里 `# >>> Codex installer >>>` 与 `# <<< Codex installer <<<` 之间的内容。`auth.json`、会话和其他 Codex 设置请保留。如果设置了 `CODEX_HOME` 和 `CODEX_CMD`，定时任务会沿用它们。通过包管理器安装的，用 `npm uninstall -g @openai/codex` 或 `brew uninstall --cask codex` 卸载。

### 设置 REM

全局的 `co init` 不会问任何设置问题；如果还没有登录 Codex，会打开浏览器。它准备好 `~/.co/rem`，为本地的 Codex 和 Claude Code 会话以及每个已登录的 Google 和 Microsoft 邮箱记录一份初始授权，用常规的调度方式安装定期更新（在 macOS 上通过 launchd 运行 Codex exec，在 Linux 上用 systemd 用户定时器），并在前台建立第一本笔记。费用估算只供参考，不会停下来等你确认。加上 `--yes` 或在没有终端的环境里运行，做的事情完全一样。没有邮箱时，它会只用会话继续，并打印 `co auth google` / `co auth microsoft`。之后连接的邮箱会自动加入下一轮定时更新；明确移除过的来源不会再加回来。

最后的输出会写明所用的调度方式，并说明怎样撤销设置：`co rem stop` 关闭定时更新；`co rem sources` 列出来源，`co rem sources remove SOURCE` 移除其中一个；`co auth logout` 删除 OpenOnion 凭据。`co auth` 里没有断开邮箱的命令；请在你的 Google 或 Microsoft 账号里撤销邮箱访问权。停止定期更新后，删除 `~/.co/rem` 就能去掉笔记本。

`--no-rem` 会跳过 REM；重新运行全局 init 不会改动已有的 REM；`--background` 走的是同一个 REM 步骤。要重新建立笔记本，请用 `co rem init`。没有受支持的调度方式时，init 仍然会建立笔记本，并说明怎样安排手动同步。见 [REM：从这里开始](rem.md#start-here)。

它**不会**创建或修改当前目录的 `.env`、`.co/`、`agent.py` 或其他项目文件，即使是在已有的项目里运行。

已有的全局服务商凭据会保留。明确给出的 `--key` 会把那个服务商的 key 保存到全局；只是存在于进程环境里、或从某个项目加载的 key，不会复制到全局存储。请避免把密钥写进 shell 历史记录；直接编辑私有的 keys 文件也可以。

如果登录无法完成，本地身份仍然可以使用，命令会提示你之后运行 `co auth`。本地初始化成功，不代表托管模型或邮件已经登录。

### 让 Codex 和 Claude Code 知道有 `co`

`co init`、`co init ./`、`co create` 和 `co setup` 都会为这台电脑上的编程智能体做两件事，只针对已经安装的（存在 `~/.codex` 或 `~/.claude` 目录）：

- 运行 `co skills link`，让 ConnectOnion 的内置技能出现在 `~/.codex/skills/` 和 `~/.claude/skills/` 里；
- 把 ConnectOnion 的命令索引写入 `~/.codex/AGENTS.md` 和 `~/.claude/CLAUDE.md`，放在 `<!-- co:begin <version> -->` 和 `<!-- co:end -->` 之间。索引由 CLI 生成：几条规则（使用浏览器或写脚本之前，先用 `co commands` 和 `co <cmd> --help`；不要到处找凭据），以及每条顶层命令一行。

它会打印改动过的每个路径。写不了的目录，例如 Codex 沙箱里的 `~/.codex`，会跳过并用一行说明，init 仍会完成；之后请在沙箱外运行 `co skills link` 和 `co skills index`。你自己的技能目录会保留，项目 init 使用 `--force` 时也一样。标记之外你自己写的文字从不改动。要去掉这一段：`co skills index --remove`；要刷新它而不重新运行 init：`co skills index`。用 `host()` 或 `co ai` 启动的智能体会自己刷新过期的内容，`co doctor` 会报告缺失或过期的情况。见 [co skills index](/cli/skills#co-skills-index)。

### 重新运行来补上缺失的设置

每次运行都会检查这些文件，已有签名密钥时也一样。它会根据这个身份恢复缺失的 `keys.env`，创建缺失的本地资料，修复失效的内置技能符号链接，并接入上次运行之后新安装的编程智能体。已有的身份、资料、你自己的技能目录，以及生成内容以外的说明文字都会保留。项目初始化之后，不需要再单独运行 `co skills link`。

全局目录默认是 `~/.co/`；在进程里明确设置 `AGENT_CONFIG_PATH`，会同时决定使用哪里的身份、资料和用户技能库。安装浏览器和发布仍然是单独的命令。REM 使用 `~/.co/rem`，和 `co rem` 的默认值相同，不受 `AGENT_CONFIG_PATH` 影响。

## 项目设置：明确给出路径

`co init ./` 使用全局身份，并初始化所选目录。它也会完成和单独运行 init 一样的本地资料、技能和命令索引设置。它不会另外生成项目专用的密钥对，也不会初始化 REM。

| 文件 | 行为 |
| --- | --- |
| `.env` | 创建文件或追加缺少的凭据；保留已有的服务商和应用配置值 |
| `.env` 里的身份条目 | 根据全局身份刷新，`co reset` 之后也一样 |
| `CO_INVITE_CODE` | 每个项目只创建一次，之后运行时保留 |
| `.co/host.yaml` | 没有时创建项目配置 |
| `.co/docs/` | 刷新内置的框架文档 |
| `.co/admins.txt` | 把创建时使用的身份记录为管理员 |
| `agent.py` 等模板文件 | 只有用 `--template` 时才写入；除非加 `--force`，否则保留已有文件 |
| `.gitignore` | 在 Git 仓库里初始化时，加入密钥和运行时文件的排除规则 |

个人的 Google 和 Microsoft OAuth 凭据，以及和具体机器有关的配置路径，不会从全局 keys 复制到项目里。`.env` 和 `keys.env` 都不要提交到版本控制。

```bash
# Add configuration without generating agent.py
co init ./ --yes

# Add the hosted template
co init ./ --template co-ai --yes

# Generate a custom agent
co init ./ --template custom --description "Monitor a site and alert me"

# Refresh configuration and bundled docs without selecting a code template
co init ./ --yes
```

除非给出 `--yes`，非空目录和特殊目录都会要求确认。`--yes` 不代表允许覆盖已有的模板代码，`--force` 才是。刷新后的 `.co/docs/` 是生成的框架参考资料，不要把个人笔记放在里面。

## 选项

| 选项 | 含义 |
| --- | --- |
| `PATH` | 可选，已有的项目目录；不写就是全局设置 |
| `--key` | 明确给出的服务商 key：没有 PATH 时保存到全局，有 PATH 时写入项目配置 |
| `--yes`、`-y` | 跳过项目的确认提示 |
| `--template`、`-t` | 仅用于项目：`co-ai` 或 `custom`；不写就只做配置 |
| `--description` | 仅用于项目：自定义模板的描述 |
| `--force` | 仅用于项目：允许替换已有的模板文件 |

只用于项目的选项如果没有配 PATH，会在写入任何文件之前失败，并给出使用 `co init ./` 的示例。

## 迁移脚本

以前依赖隐式初始化项目的命令，必须加上路径：

```bash
# Before: co init --yes --template co-ai
co init ./ --yes --template co-ai
```

做全局设置的脚本可以继续用 `co init --yes`。现在 `co create` 新建项目时，也会完成同样的本地编程智能体设置。运行时，明确设置的进程变量优先于所选的 env 文件；这个文件默认是全局的 `~/.co/keys.env`，除非用 `co --env-file PATH` 指定项目文件。两个文件之间不会逐个 key 地互相补充。`co env` 显示所选文件里有什么，`co env set` 用来编辑。登录和凭据诊断见 [CLI 参考](/cli)。

在 1.9.3rc26 预览版里，重新运行初始化还会刷新指向旧版 ConnectOnion 安装包的内置技能符号链接。个人技能目录和指向安装包布局以外的链接会保留。本地资料里缺少的字段会填入默认值；无效的技能元数据会保留，并提示怎样修复。四个入口共用这套准备工作。
