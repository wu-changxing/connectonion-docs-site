---
title: "群晖 NAS 命令行工具：不开 SSH 也能管理文件 | ConnectOnion"
description: "用群晖 CLI（co syno）通过 HTTPS 或 QuickConnect 搜索、下载、上传文件，创建限时分享链接。无需开启 SSH，也不用在 NAS 上安装套件。"
heading: "群晖 NAS CLI（`co syno`）"
source: "cebea9b193f1"
anchors: ["quickconnect-connection","connection-and-monitoring","command-inventory","listings-and-search","transfers-and-ordinary-directories","copy-move-and-pending-operations","sharing","output-and-exits"]
---

先用能打开 File Station 的 DSM 账号登录，再运行 `co syno ls --json` 查看有权访问的共享文件夹。

- [群晖 MCP 服务器和 CLI 怎么选？](/guides/synology-mcp)
- [群晖不开 SSH，怎么用命令行搜索和传输文件？](/guides/synology-without-ssh)
- [群晖 QuickConnect 命令行登录与连接排查](/guides/synology-quickconnect-cli)
- [Codex 连接群晖 NAS：找出样稿，上传前先预演](/guides/codex-synology)
- [Claude Code 连接群晖 NAS](/guides/claude-code-synology)

ConnectOnion 1.8.4 提供二十条日常 NAS 命令：连接配置、只读检查、普通文件操作和分享链接。文件操作和分享已经通过回归测试，并在一台真实 NAS 上走过重点流程。密码、已过期的链接和撤销后的表现，也在浏览器里检查过。这不代表已经覆盖各种硬件型号，也不代表测试过跨越午夜的情况。证据和仍然存在的限制见[版本说明](../releases/1.8.4.md)。

```bash
co syno login --name home --url https://nas.example:5001 --username alice
co syno status --json
co syno ls /home/docs --json
co syno search invoice --in /home/docs --type file --json
co syno download /home/docs/invoice.pdf --to ./Downloads/
```

这个示例里的目标目录必须已经存在。路径是 NAS 共享文件夹的路径，例如 `/home/docs`，绝不是某个隐含的远程工作目录。`/` 列出的是你能访问的共享文件夹，不是 DSM 的系统根目录。

## QuickConnect 连接

`co syno login` 的第一个提示可以填 QuickConnect ID 或 HTTPS 网址。要在命令里直接写明，请用 `co syno login --quickconnect YOUR_ID --username YOUR_USER`。如果直连地址都没有响应，查找过程会请求群晖的临时 HTTPS 中继，并在命令的超时时间内验证对应区域的 DSM 端点。单凭公开的 QuickConnect 网页，并不算 DSM API 端点。始终会验证证书；查找过程绝不会发送你的 NAS 密码。

## 连接与监控

可选的适配器用 `pip install 'connectonion[synology]'` 安装。HTTPS File Station 只需要主程序包。登录时，会先确认已通过身份验证、能访问 File Station，再保存连接配置。替换配置失败时，仍然选用上次保存的那份。第一份配置会成为默认；再添加新的，不会自动切换。

TLS 验证始终开启。如果使用私有 CA，请提供 `--ca-cert FILE`。`--quickconnect ID` 会在有限的时间内查找并探测可用的 HTTPS 地址；证书不匹配时，不会退回到不安全的方式。验证过的局域网端点，在换了网络之后可能会失效；这时请用一个能访问、经过验证的网址重新登录。

密码只会在真正的终端里提示输入。`--password-stdin` 读取一行密码，绝不会同时当作 OTP 输入。需要 OTP 时，只在交互式登录里提示，绝不会保存。JSON 模式和非交互式命令无法完成首次 OTP 登录。

连接配置放在所选全局配置目录的 `synology/` 子目录里（通常是 `~/.co/synology`），里面是设置和不透明的凭据引用。机密信息默认存进操作系统的密钥环。可以用 `--credential-store file` 明确改为使用私有文件，这只支持 POSIX，不支持 Windows。登出会保留设置，清除本地的登录信息，并报告远程会话是否已确认失效。

旧 `keys.env` 里的 `SYNOLOGY_*` 值不会悄悄导入。要迁移，请重新做一次经过验证的登录。不会把会话或密码写回那个文件。迁移也不会删除或改写现有的文件。

可选的监控在登录时配置，不会在 NAS 上启用任何服务。`--monitoring FILE` 接受一个 JSON 文件，里面只能有不含机密的 `snmp` 和/或 `ssh` 设置：

```json
{
  "snmp": {
    "host": "nas.example", "port": 161, "username": "nas-reader",
    "auth_protocol": "SHA256", "priv_protocol": "AES128", "context": ""
  },
  "ssh": {
    "host": "nas.example", "port": 22, "username": "nas-reader",
    "key_file": "~/.ssh/nas-reader", "known_hosts": "~/.ssh/known_hosts"
  }
}
```

SNMP 的认证密钥和加密密钥会提示输入，也可以用 `--snmp-secrets-file FILE` 从明确指定的私有 JSON 文件读取。那个文件只包含 `snmp_auth` 和 `snmp_priv` 两个非空字段，并且和不含机密的监控配置分开存放。机密信息绝不会出现在命令行参数里。替换一份连接配置时，需要重新提供它的监控配置；它不会借用之前那台 NAS 或那个账号的适配器凭据。

SSH 使用指定的密钥和 known-host 文件，拒绝未知的主机密钥，并且只运行文档里写明的两条 `synoservice --list` 命令。它不会登记主机密钥，不会启用 SSH/SNMP，不会退回到密码登录，也不会调用服务控制功能。

| 检查 | 字段来源与限制 |
| --- | --- |
| `status` | 已验证的 File Station 身份和访问权限，加上每一项已配置的监控。缺少的来源会一直显示为不可用；覆盖不完整时以退出码 1 退出。 |
| `network status` | HTTPS 端点、TLS 和耗时描述的是客户端。SNMPv3 IF-MIB 描述 NAS 的网络接口；IP-MIB 补充可用的 IPv4 地址。这个适配器明确不支持 IPv6。 |
| `storage status` | SNMPv3 的 RAID 行、状态和容量计数。单位沿用提供方的单位；使用率由对应的计数算出。各行不会相加，也不会标成推断出来的存储空间或存储池结构。 |
| `storage disks` | SNMPv3 的硬盘标识、使用状态、温度和可用的健康指标。使用状态正常，不代表缺少的健康信息也正常。完整的健康 OID 需要 DSM 7.1 或更新版本。 |
| `service list` | 通过 SSH 实际列出服务，另有一份正在运行的列表。命令或授权不可用时会报错，不会用一串 API 名称来代替。 |

结果包含 `checked_at`。目前所有检查都是实时的，所以加不加 `--refresh`，做的事都一样。还没有任何 NAS 型号或 DSM 版本通过这项任务的实机验收。File Station API 会协商所需的版本；实现以文档写明的 DSM 6.0+ File Station 行为为目标，额外的硬盘健康 OID 则需要 DSM 7.1+。见[数据来源与接入决定](https://github.com/openonion/connectonion/blob/main/docs/design-decisions/070-synology-inspections-and-durable-operations.md)。

## 命令清单

每条末级命令都有由解析器生成的 `--help`、一个示例，以及通用选项 `--nas NAME`、`--json`、`--non-interactive` 和 `--timeout SECONDS`。通用选项可以放在命令组之前，也可以放在末级命令之后。重复写了互相冲突的值，会算作用法错误。默认的网络等待时间上限是 60 秒，最大可设为 3600。交互式输入花的时间，不计入等待提供方的时间。

| `co syno` 后面的命令 | 参数和选项 |
| --- | --- |
| `login` | `--name`、`--url` 或 `--quickconnect`、`--username`、`--password-stdin`、`--ca-cert`、`--credential-store`、`--monitoring`、`--snmp-secrets-file` |
| `logout` | 保留连接设置，清除登录信息 |
| `nas list` | 列出已保存的连接配置和默认配置 |
| `nas use NAME` | 选择默认使用的已保存配置 |
| `status` | `--refresh`，或 `--operation ID`，可另加 `--wait` |
| `network status` | `--refresh` |
| `storage status` | `--refresh` |
| `storage disks` | `--refresh` |
| `service list` | `--running`、`--refresh` |
| `ls [PATH]` | `--limit`、`--cursor`、`--sort name\|modified\|size`、`--order asc\|desc` |
| `info PATH` | 完整的 NAS 路径 |
| `search QUERY --in PATH` | `--glob`、`--type file\|directory\|all`、`--limit`、`--cursor` |
| `download PATH` | `--to`、`--recursive`、`--overwrite` 或 `--skip-existing`、`--dry-run`、供迁移使用的 `--listing` |
| `upload LOCAL REMOTE_DIR` | `--recursive`、`--overwrite` 或 `--skip-existing`、`--dry-run` |
| `mkdir PATH` | `--parents`、`--dry-run` |
| `copy SOURCE DEST` | `--recursive`、`--overwrite`、`--dry-run` |
| `move SOURCE DEST` | `--overwrite`、`--dry-run` |
| `share create PATH` | `--expires YYYY-MM-DD` 或 `--no-expiry`、`--password` 或 `--password-stdin`、`--yes`、`--dry-run`、供迁移使用的 `--listing` |
| `share list` | `--limit`、`--cursor`、`--show-url` |
| `share revoke ID` | `--yes`、`--dry-run` |

`--last` 和 `-n` 是 `--limit` 的别名，默认值 20，范围 1–1000。`get`、`put`、`shares` 和 `share PATH` 作为迁移用的别名保留，选项和正式命令相同。新的帮助示例和恢复命令都使用正式名称。

## 列表与搜索

`ls` 请求 DSM 按名称升序排列，取代了以前按修改时间的顺序。DSM 可能会把目录排在文件前面，分页会保持这个顺序。目录的 `size: null`，空文件的 `size: 0`。给机器读的输出会保留完整路径。实时的目录页和链接页在两次请求之间可能会变，它们不是固定不变的快照。

游标绑定了连接配置的身份，以及最初的路径、查询、类型、排序方式、顺序和数量上限。继续翻页时，请用同样的参数加上 `--cursor TOKEN`，或直接使用输出里给的下一条命令。来自其他配置的游标、改动过的查询、损坏的记录，或超过 15 分钟的上下文，都会被拒绝。替换连接配置会让它以前的上下文失效。

搜索必须写 `--in`，会递归搜索名称，不搜索文件内容。使用通配模式必须明确写 `--glob`；普通查询按包含的文字匹配。客户端会等搜索完成，最多取回 10,000 条结果，并先请求服务器清理搜索任务，再发布本地快照。超时、失败和中断时也会尝试清理。NAS 断开连接时可能无法确认是否清理完成；这种情况不会报告成“成功，但结果为空”。

使用旧的行号时，始终要写上对应列表打印出来的完整 `--listing ID`。旧版那种会变动的“最近一次列表”缓存会被忽略。交互模式下也是如此，这是有意比“默认确认最近一行”更严格。建议使用完整路径：

```bash
co syno get 3 --listing LISTING_ID --to ./Downloads/
co syno download /home/docs/report.pdf --to ./Downloads/
```

## 传输与普通目录

默认不覆盖。请明确选择 `--overwrite` 或 `--skip-existing`，两者不能同时使用。类型冲突一律失败。目标目录已存在时，必须明确选择如何合并。递归上传和下载会保留源目录本身和空目录；绝不会用 DSM 返回的 ZIP 来还原目录。

如果本地目标是已有的目录，就在里面使用源文件的名称。如果本地路径不是目录，就当作完整的文件名，它的父目录必须存在。以斜杠结尾的目录不存在时会报错。上传要求 NAS 上的目标目录已经存在。`mkdir --parents` 只在已有的共享文件夹里创建普通目录，绝不会新建 DSM 共享文件夹。

事前检查会拒绝本地符号链接，以及解析后越出范围或通过虚拟挂载越出范围的远程路径。在 POSIX 上，下载会用不跟随链接的描述符锁定各级父目录。Windows 会检查现有的路径链，但不提供和 POSIX 上级目录描述符同等的竞态保护。File Station 没有比较并交换的传输操作；如果同时有人在远程修改文件系统，竞态仍然存在。

下载时会先写入私有的临时文件，核对现有的字节长度信息，再以原子方式放到目标位置。输出的 SHA-256 描述的是下载到的字节，不是编造的服务器哈希。失败时会保留本地已有的文件。上传会报告 DSM 的确认和本地大小。响应不明确时，绝不会自动重试；请先检查远程状态。

递归操作的输出会列出已完成、已跳过、失败和尚未开始的项目。部分完成的传输不是原子操作。`--dry-run` 会用已保存的会话做有限的事前检查，为了加载这个会话，可能会读取凭据存储。它不会刷新登录、弹出提示、保存状态、创建缓存、写入文件或提交改动。试运行既不是预留，也不保证有权限。对受密码保护的分享做预览时，不会验证密码。

## 复制、移动与未完成的操作

目标是已有的目录时，会使用源文件的名称；否则，写的路径就是确切的目标。不支持把内容合并进已有的目录树。复制目录必须加上 `--recursive`；移动会包含目录里的内容。把目录复制或移动到自己的下级，以及类型冲突，都会被拒绝。

目标名称相同时，使用 DSM 的 CopyMove 任务。换成新名称时，可能需要一个由本次操作管理的暂存目录，以及重命名和放置的步骤。这会把源文件暂时移到输出里写明的暂存路径；它不是跨文件夹的原子重命名。清理时，只会删除本次操作留下的空暂存目录。

每个改动步骤在提交之前都会先记录。已知的任务 ID 在 CLI 重启后仍然保留；状态不明的提交不会重放。如果超时但已有任务 ID，会报告 `operation_pending` 和一个 `operation_id`：

```bash
co syno status --operation OPERATION_ID --wait --json
```

status 只会查看当前的任务。如果分步流程还需要下一个写步骤，它会报告 `continuation_required`，并给出用来继续的那条原始 copy/move 命令。重复运行那条命令，会继续已记录的流程，而不是重新提交之前的任务。如果没有收到任务 ID，`submission_unknown` 表示需要去检查远程状态。NAS 重启后，任务历史可能会消失；这并不能证明操作失败。回执不会自动过期。

`--wait` 必须和 `--operation` 一起使用；`--operation` 和 `--refresh` 不能同时使用。

## 分享

```bash
co syno share create /home/docs/report.pdf --expires 2026-09-30 --yes
co syno share list --json
co syno share list --show-url --json
co syno share revoke LINK_ID --yes
```

交互式创建会先询问日期或是否明确选择永不过期，再要求确认。无人值守的创建必须写明过期选项，并加上 `--yes`。日期按 NAS 当地的日历日期计算；如果 NAS 的时区未知，结果里不会编造一个。密码用 `--password` 提示输入，或用 `--password-stdin` 从一行里读取。协商出的 v3 接口最多接受 16 个字符；不会截断，也不会悄悄降低强度。

创建之后，会从 DSM 读回新链接，核对它的标识、密码保护标志和过期日期，然后才返回网址，并附上 `settings_verified: true`。过期信息里如果有 DSM 返回的时间，也会一并给出。如果设置不一致，CLI 会尝试只撤销这个新识别出来的链接，并报告失败。如果读回或撤销的结果不确定，重试之前必须先检查 `co syno share list`；它绝不会悄悄再创建一个链接。这项设置检查，不能代替在分享页面上实际测试访问。

列表里会隐藏任何人拿到就能访问的网址，除非加上 `--show-url`；它会列出 ID、路径、过期时间、保护和提供方状态。撤销需要确认或 `--yes`，绝不会删除源文件。这套核心命令里没有公开的删除文件或控制服务的命令。

## 输出与退出码

每条末级命令都支持同一种 schema-1 JSON 结构，包含 `provider`、`nas`、`command`、`ok`、`status`、`complete`、`data`、`error`，以及加好引号的 `next_command`。`--json` 绝不会弹出提示，也不会打印 ANSI 代码。给人看的结果是 stdout 上便于阅读的 JSON；唯一的一条恢复提示输出到 stderr。给人看的输出不是供脚本使用的 API。

| 退出码 | 含义 |
| --- | --- |
| 0 | 操作已完成，或成功返回空列表 |
| 1 | 操作失败、覆盖或传输不完整、工作未完成或状态不明，或拒绝了确认 |
| 2 | 用法或输入错误，或在无人值守模式下使用了只能交互的选项 |
| 130 | 已中断；重复写操作之前请先检查远程状态 |

除了退出码，也请阅读结果。缺少登录、来源不受支持、游标过期、冲突、搜索不完整和写入结果不确定，各有不同的错误代码。结果为空时，绝不会建议你去下载不存在的第一行。

如果想做可选的命令验收，请用候选版本的 Python 运行 `scripts/acceptance/synology_release.py`，并明确写上 `--nas`、`--parent` 和 `--allow-fixture-writes`。只有在需要合成的分享链接时，才加上 `--allow-test-share`。脚本会创建一个唯一的测试目录，检查命令结果和传输的字节，然后删除自己的文件和链接。它会保留所有者的登录。报告里可能含有本地的测试路径，分享之前请先检查。这次改动不包含任何真实设备的报告。
