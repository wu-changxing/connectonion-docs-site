---
title: "你的 CLI 适合 AI 智能体用吗？（co audit） | ConnectOnion"
description: "co audit 运行任意 CLI 的 --help 页面和每条子命令，并从智能体的角度打分：有输出、不卡住、不写文件、有用法、有示例、参数都写进文档。1.8.9 预览版。"
heading: "`co audit`：一个 CLI 适合给智能体用吗？"
source: "a3f638cfd3d4"
anchors: ["rules-the-same-for-every-program","look-the-standard-co-holds-itself-to-1997","model-review-review","in-ci"]
---

智能体操作命令行工具时，能依靠的只有工具打印出来的内容。`co audit` 对任何 CLI（`co` 或别人的）只问一个问题：智能体只看这个程序的帮助，能不能找到完成任务的命令、安全地运行它，并且知道它会改动什么？

命令名照平时输入的样子写：

```bash
co audit co                  # all of co (about a minute)
co audit co gmail            # one co group
co audit co onenote          # OneNote help, including numbered pages and read
co audit yt-dlp              # any program on PATH
co audit gh pr --review      # then a model judges each page that passed
co audit co --json
```

它从不读源代码。它运行 `<command> --help`（或 `-h`），打开页面列出的每条子命令，再一层层往下，多个页面同时进行；每次运行都在空的 HOME 和工作目录里，不提供输入，也不带环境里的 API key 或令牌。然后只根据打印的内容给每个页面打分。退出码 0 表示适合；退出码 1 会列出每个问题和修改办法，并用表格给出每条规则的得分：

对于用 `pip --user` 安装的 Python CLI，它在隔离 HOME 的同时会保留原来的 Python 用户包路径。否则入口程序可能还没打印帮助就因为导入不了自己的包而失败，审查会误以为这条命令无法访问。

```
gh: 228 pages
  prints         227/228
  hangs          228/228
  writes           1/228
  usage          228/228
  example        127/228
  ...
✗ not yet fit for an agent harness: 329 problems
```

## 规则（对所有程序都一样）

| 规则 | 什么情况下不通过 |
| --- | --- |
| `prints` | `--help`（或 `-h`）没有打印内容并以退出码 0 退出 |
| `hangs` | 20 秒内没有返回，例如在等待输入 |
| `writes` | 读帮助时创建了文件（结果里会写出文件名） |
| `usage` | 没有用法行 |
| `example` | 没有示例 |
| `self_example` | 没有一个示例运行的是这条命令本身 |
| `flags` | 示例用了某个参数，但它所运行的命令的页面没有写这个参数 |
| `private` | 示例里有真实的主目录路径或完整的 0x 地址 |
| `params` | 某个选项或参数没有说明 |
| `look` | 按照人在终端里的方式再运行一次，页面的文字不一样，或在管道里带有颜色；对 `co` 来说，页面在终端里没有颜色也算 |

`look` 会把每个检查过的页面再运行一次，设置 `FORCE_COLOR=1`、`TERM=xterm-256color` 和 100 列宽，在平台支持的情况下 stdout 和 stderr 各用一个伪终端（第一次运行是 `NO_COLOR=1`、`TERM=dumb`、200 列宽，输出到管道），所以审查大约要花两倍时间。两个输出流都用终端，因为人用的时候就是这样：以前 stderr 是管道，每条 `co` 命令在真实终端里开头会打印两三次的 `[env] …/keys.env`，审查从来没有看到（#2008）。比较文字时会忽略颜色、空白和边框字符，也不管顺序，因为表格收窄到 100 列时，长的值会折到说明旁边；但被截断成 `connec…` 的值算不同的词。页面在终端里没有颜色，只有 `co` 会因此不通过：很多好的 CLI 有意打印纯文本帮助，这并不妨碍智能体使用。

## 外观（`co` 给自己定的标准，#1997）

每条 `co` 命令都通过 `connectonion/cli/style.py` 打印：

- **配色**：命令（示例、Next 行）用加粗青色，数量加粗，路径暗色，警告黄色，错误加粗红色，分节标题加粗并加下划线。写成一整个字符串的页面要经过 `style.markup()`。
- **Next 行**：结果以 `Next: <command>` 结尾，由 `style.next_line` 绘制。只有命令本身上色，后面括号里的说明不上色。
- **只按角色上色**：每个 console 都用 `highlight=False` 创建（`style.console()` 就是）。Rich 默认的高亮器会给看起来像数字、日期或路径的内容上色，结果 `co 1.9.0a5` 里只有 `1.9` 是青色，一个日期被分成三段；一个词要么是一种颜色，要么没有颜色。
- **标题用文字**：面板标题和分节标题里不用 emoji（`📊 Account Status` 改成了 `Account` 这一节）。
- **第一行属于命令自己**：启动时不打印任何内容，开头也没有重复打印的行。
- **状态页布局**：先是一行标题，然后分节，每项一行；细节要加 `--verbose` 才显示。
- **进度**：`style.progress()` 在知道总数时显示带 i/N 的进度条，否则显示转圈动画和已用时间；不在终端里时什么都不画。
- **该朴素时就朴素**：设置了 `NO_COLOR`，或在管道、日志、launchd 里，或用了 `--json` 时，没有转义码；无论哪种方式，文字都一样。

除了帮助页面，`co audit co` 还会用两种方式运行 `audit.STATUS` 里的只读状态命令（`co status`、`co doctor`、`co commands`、`co rem status`、`co auth status`、`co whatsapp check`）。如果其中的 `Next:` 行不是按 `style.next_line` 的方式绘制，或者某条状态命令完全没有 `Next:` 行，就不通过。

对任何 `co` 页面或状态命令在终端里的运行，下面几种情况 `look` 也不通过：

- 前五行里同一行出现两次（`[env]` 之类的启动噪音）；
- 状态命令的输出里，一个词被分段上色：同一个以空白分隔的词里有两段字母或数字用了不同样式，这是自动高亮的痕迹（帮助页面不受此限：Typer 有意给 `--options` 和 `<metavars>` 上色，路径里面也是）；
- 面板标题里有 emoji。

子命令从真实 CLI 打印的布局里读取：Typer/Rich 面板（除 Options 和 Arguments 以外的任何标题）、`Commands:` 这种分节（uv、click、kubectl）、带 `name:` 行的 `CORE COMMANDS`（gh），以及 argparse 的 `{build,serve}`。如果列出的某个词打开的页面和上一级页面一字不差，就不算命令。

## 模型审阅（`--review`）

只有通过全部规则的页面才会送去审阅。一个纯文本模型会判断规则判断不了的五件事：第一行对新手来说清不清楚；页面有没有说明命令会读取或改动什么；示例是否真实；是否简单；以及当命令处理列表里的某一项时，用户能不能用简短的方式指代它，而不必复制很长的服务商 ID 或完整标题。不需要从列表里选择的命令，最后一项直接通过。它会给出一份具体的改写。要对比多次运行，请用 `--model` 固定模型。

## 在 CI 里

`tests/unit/test_cli_help_contract.py` 在每个 PR 上用同一套引擎检查 `co`，有任何问题都会阻止合并，`look` 也包括在内。它还加了我们自己的三条约定：固定的“会改动什么”用词、一行 `Back:`，以及 `co commands` 里的每条命令都能从 `co --help` 找到。`help-gate` 工作流会对 PR 改过的页面运行 `co audit co --since base.json --review`，只报告不阻止，因为模型的结论每次运行会有差异。模型无法运行时（没有额度、服务商出错），任务摘要会写 "review unavailable"，检查带有警告，这样缺少结论不会被当成通过。

`co rem` 保留自己审阅过的页面（#1656），这些页面正在重写（#1667）；`co audit co` 会报告它们缺少示例。它们和其他页面一样要过 `look`，只有测试里 `LOOK_PENDING` 列出的除外；这份名单只会变短，等重写（#1996）合并后就会清空。

OneNote 在 `tests/unit/test_onenote.py` 里还有一条终端操作流程的行为测试：`co onenote ls` → `co onenote pages 2` → `co onenote read 1`。测试会检查两个编号都对应到当时显示的 ID，即使两个页面标题相同。帮助审阅能指出缺少简短的指代方式，但无法验证显示的编号是否对应正确的条目。
