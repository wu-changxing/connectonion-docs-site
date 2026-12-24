---
title: "选择全局或项目环境配置（co --env-file） | ConnectOnion"
description: "用 co --env-file 选择全局 keys.env 或指定的项目文件。了解进程变量如何覆盖设置，以及服务商凭据为什么按整个账号读取。"
heading: "选择环境（1.8.4 的实现）"
source: "b98931fd1947"
anchors: ["seeing-and-editing-the-selected-file","auth-refresh-and-identity","migration-from-183","recovery"]
---

不管当前在哪个目录，ConnectOnion 管理的所有 dotenv 设置都默认来自 `~/.co/keys.env`。如果进程继承了 `AGENT_CONFIG_PATH`，就会改用另一个全局目录和其中的 `keys.env`。dotenv 文件不能改变这个路径。`co init` 初始化的是全局配置和身份。它不接受 `--env-file`，会以退出码 2 退出；做全局初始化时请不要加这个参数。

运行 `co` 可以看到简短的命令指引和配置示例，运行 `co --help` 可以看到完整的命令清单。`co init ./` 会明确地初始化一个项目。

要使用项目文件，请明确写出来，并把选项放在命令**之前**：

```sh
co gmail inbox
co --env-file /path/to/project/.env gmail inbox
co --env-file /path/to/project/.env auth google
co --env-file /path/to/project/.env auth microsoft
co --env-file /path/to/project/.env status
```

选中的文件会取代全局 env 文件，不会逐个 key 回退到全局设置。明确选中的文件如果缺失、无法读取或格式有误，会在命令运行之前以退出码 2 退出。唯一的例外是 `co env`：不管选中什么文件它都能运行，这样才能指出缺少的文件或出错的那一行。相对路径以运行命令时的工作目录为准。用绝对路径，在任何目录下选中的都是同一个文件。

## 查看和编辑选中的文件

`co env` 会显示选中的文件里有什么、哪些值被 shell 覆盖，以及哪条服务商记录因为进程提供了另一条而被忽略。`co env set KEY VALUE` 和 `co env unset KEY` 会就地编辑这个文件，使用和服务商令牌刷新相同的锁。服务商账号的字段，`set` 会拒绝修改，`unset` 会整条记录一起删除，所以一条记录绝不会被改成混着两个账号的样子。见 [`co env`](env.md)。

```sh
co env                                  # global ~/.co/keys.env
co --env-file /path/to/project/.env env # the project file, same selector rule
co env set OPENAI_API_KEY sk-...
```

托管的智能体会多一层：`host()`（也就是 `python agent.py` 运行的内容）还会读取项目自己的 `.env`，优先级低于进程环境，高于 `~/.co/keys.env`。`co create` 就是把智能体的 `CO_INVITE_CODE` 写在那里。`co` 命令本身仍然绝不会自动读取当前目录下的 `.env`。见 [host()](../network/host.md)。

继承的进程变量优先于文件设置。对 Google 和 Microsoft 来说，只要提供了访问令牌、刷新令牌、过期时间、权限范围或邮箱中的任何一个变量，就会选用**整条进程记录**。缺少的字段就是缺少，绝不会从别的来源借用。CLI 启动时会先等文件选定，再加载设置，所以全局文件格式有误，不会妨碍使用明确选中的有效文件。普通的 SDK import 仍然会立即加载全局设置。客户端在创建时就绑定了自己的记录，之后再改环境，必须重新创建客户端。

## 授权、刷新与身份

Google 的 Gmail、云端硬盘、日历和 YouTube 客户端共用同一条 Google 记录。Outlook 和 Microsoft 日历共用 Microsoft 记录。现有的名称不变：`<PROVIDER>_ACCESS_TOKEN`、`REFRESH_TOKEN`、`TOKEN_EXPIRES_AT`、`SCOPES`、`EMAIL`。不会另外创建第二个全局存储。

授权同意后，会把一条完整的记录保存到选中的文件。刷新时如果服务商没有返回邮箱、权限范围和刷新令牌，就保留原来的。从进程继承的凭据，刷新结果只留在内存里，不会覆盖存有另一个账号的文件。想让刷新结果长期保存，请使用选择文件的方式。

刷新文件里的令牌时，会在网络请求和原子保存的整个过程中持有一把有时限的跨进程锁。等待中的进程如果发现，同一个已验证邮箱或未变的刷新授权已经有了更新的有效令牌，就直接沿用。账号发生变化时，会在写入之前失败。如果一条旧记录的邮箱和刷新令牌都对不上，请用新的客户端重试，因为解析程序无法证明它还是同一个账号。写入时会保留无关的设置，在 Unix 上使用仅所有者可访问的文件权限。

不会凭空编造权限范围。缺少权限范围信息时，由服务商的实际操作来决定有没有权限；诊断信息里会把它报告为元数据不完整。刷新成功时，可能会取回服务商的实际权限范围。最终以 API 为准，被拒绝的操作会以非零状态退出。

默认的签名身份也是全局的。明确使用 `--env-file` 时，如果选中的文件旁边有 `.co`，就用里面的身份，否则用全局身份。SDK 里明确写 `project_identity(co_dir=...)` 的用法仍然支持。已有的项目密钥和文件都会保留。`co create` 和明确的项目初始化仍然可用。

## 从 1.8.3 迁移

PR #1381/#1382 实现了统一的**项目优先**加载。1.8.4 的改动有意取代了这个策略。`--env-file` 是 CLI 唯一的选择参数。1.8.4 之前没有 `co env` 命令；1.8.4 新增的这条命令，用来显示和编辑参数选中的文件，它自己绝不会去选择文件。

导入 `connectonion` 的应用，现在只加载全局设置。要保留应用自己的项目环境，请在导入 ConnectOnion 之前，由你的应用明确加载它的文件，或通过启动器提供进程变量。这些值此后就是由调用方负责的进程配置。

在 CLI 自动化里，凡是确实要用项目账号的地方，请把 `co gmail ...` 改成 `co --env-file /absolute/.env gmail ...`。同一个账号的所有字段都要放在那个文件里。不要从别的记录里复制权限范围或邮箱，让一条不完整的记录看起来像是已连接。旧的项目文件不会自动改写或删除。

部署也使用选中的 env。默认的全局配置在导出时，会排除个人的 Google/Microsoft 凭据和操作者身份字段；明确写 `--env-file` 则指定要导出的应用文件。绝不会导出整个操作系统环境。`host.yaml` 里的 env 路径不再隐式选择项目文件；请在部署命令里明确选择。

## 故障恢复

| 故障 | 退出码 | 下一条命令 |
| --- | --- | --- |
| 选中的文件缺失、无法读取或格式有误 | 2 | 用同样的选择参数运行 `co env`：它会指出出错的那一行；文件缺失时，`co env set` 会创建它 |
| 服务商没有配置，或授权已被明确撤销 | 1 | 用同样的选择参数运行 `co auth google` 或 `co auth microsoft` |
| OpenOnion 中转 key 缺失或被拒绝 | 1 | `co auth` |
| 网络或服务商故障、刷新响应无效、账号同时被更改 | 1 | `co status`，然后重试原来要做的读取 |
| Google/Graph 确实拒绝了权限 | 1 | 失败的操作所打印的服务商授权命令 |

`co env`、`co status`、`co doctor` 和 `co keys` 检查的都是同一组选中的来源。默认的诊断信息显示来源和状态，绝不显示令牌的值。不要让带 `--reveal` 的输出进入共享日志。服务商命令找不到令牌，或记录不完整时，会写明自己读取的来源，并先指向 `co env`，再给出 `Next: co auth …` 那一行。本文档描述的是实现分支，不是已发布的 1.8.4。

环境概览默认隐藏所有的值；`co env --json` 为脚本提供同样经过遮盖的来源信息。`co env get` 遵循按整条记录选择服务商的规则，不会用别的来源补上缺少的账号字段。
