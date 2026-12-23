---
title: "co server：登记、检查并部署到你自己的服务器 | ConnectOnion"
description: "登记一台机器，部署前先检查它并指出哪项要求没有满足，再用 co deploy --to 部署上去。"
heading: "co server"
source: "496b405a193f"
anchors: ["why-a-server-rather-than-a-container","co-server-new","co-server-add","co-server-ls","co-server-check","co-server-ssh","forget-vs-destroy","co-server-invoice","what-lives-on-the-server","see-also"]
---

一台归你所有、让你把部署放*上去*的服务器，而不是每次都重新构建、用完就扔的容器。

```bash
co server new prod                       # have one created for you
co server add prod --ssh you@1.2.3.4     # or register one you already have
co server ls                             # what you can deploy to, and what each costs
co server invoice prod                   # its invoices (monthly billing)
co server check prod                     # preflight
co server ssh prod                        # a shell on it
co deploy --to prod                       # put an agent there
```

## 为什么用服务器而不是容器

托管容器每次部署都会重新构建、从头启动（ConnectOnion Cloud 就是这样运作的，直到 2026 年 12 月 21 日停用）。自己的服务器能给你：

- **一直不变的身份**。以前重新部署会生成新的智能体地址，智能体的邮箱随之改变，其他智能体与它建立的信任关系也全部作废。
- **连续的历史**。Control Center 展示过去的情况，靠的就是 `.co/logs/` 和 `.co/evals/`。
- **凌晨两点手动做的修复，明天还在**。如果以镜像为准，下次部署就会把它丢掉。

在你自己的服务器上，部署只同步代码并重启一个 systemd 单元。`.co/` 从不改动，所以这三点都成立。

## co server new

替你创建一台服务器，并在本地登记，所以你从来不用输入 IP。它会先显示价格和收费方式，然后询问你。

服务器怎样收费由后端决定，提示里写的就是当前适用的那一种。CLI 从 `/servers/pricing` 读取，绝不会显示一种收费方式，而后端实际用另一种：

- **按月预付**（支持按月计费的 oo-api）：创建服务器时收取第一个月；之后每个月开始时从你的额度里扣除；销毁服务器时，退还当月没有用完的部分。
- **一次预付 12 个月**（更早的后端）：创建时收取一年的费用，提示会写 `$30 / month — $360.00 for 12 months, charged now`。

在按月计费的后端上：

```
$ co server new prod --machine e2-standard-4 --disk 200

  name          prod
  region        australia-southeast1
  machine       e2-standard-4 — 4 vCPU, 16 GB
  disk          200 GB pd-balanced — 20 GB included, $0.18 / GB / month beyond
  cost          $222.40 / month — first month charged now, then at the start of each month from credits; destroy refunds the unused part
  your balance  $500.00 → $277.60 after the first month

? Create it? (y/N)
```

第一个月在创建服务器时收取；服务器建好之后，会打印已付到哪一天。之后每个月开始时从你的额度里扣除。你的余额必须够付第一个月，而且账号不能有任何欠款；不够时命令会停止（能提前判断时，在询问之前就停），什么都不会创建，也不会收费。如果机器创建失败，这个月的费用会全额退还。只有 `--yes` 能跳过询问，没有别的办法。

机器默认创建在**悉尼**，系统是 Ubuntu 24.04，带有从你的恢复短语派生出的 SSH 密钥，除此之外什么都没装。第一次 `co deploy --to` 会设置 python、venv、systemd 和 Caddy。

| 参数 |  |
| --- | --- |
| `--machine e2-medium` | 换一种规格；可选规格和价格来自后端 |
| `--disk 200` | 更大的磁盘，从后端提供的大小里选（已含 20 GB） |
| `--region asia-southeast1` | 创建在悉尼以外的地方 |
| `--yes` | 跳过价格确认 |

给出不存在的 `--machine`，会列出在售的规格和月价，所以用 `co server new prod --machine list` 就能查看。16 GB 的 `e2-standard-4` 和 32 GB 的 `e2-highmem-4` 适合要运行浏览器或模型的智能体。

每个地区都有自己的配额，悉尼的配额在 4 台运行中的服务器之后就用完了（这是 GCE 外部地址的上限，不是我们设的）。遇到上限时，`--region` 也是解决办法：

```bash
co server new backup --region asia-southeast1
```

在一次预付 12 个月的后端上，`--disk` 会被拒绝，而不是被忽略；余额那一行显示扣费之后还剩多少。

## co server add

登记一台你已有的机器。它需要的是 **ssh 目标，而不是凭据**：我们直接调用 `ssh`，所以由你的 ssh agent 和 `~/.ssh/config` 来完成连接。

```bash
co server add pi --ssh pi@192.168.1.50
```

之后的流程和我们创建的服务器用的是同一套代码。唯一的区别是：手动登记的机器没有我们提供的主机名，所以部署不会为它设置 https。

## co server ls

列出你可以部署到哪些服务器，并和你正在**付费**的服务器核对。

```
NAME     TARGET           LAST CHECK            BILLING
prod     co@1.2.3.4       ok                    $222.40/mo · paid until 2026-12-12, renews from credits
lab      co@5.6.7.8       never checked         suspended for non-payment — $30.00 unpaid, disk kept
ghost    co@9.9.9.9       not registered here   $30.00/mo · paid until 2026-12-01, renews from credits

1 server(s) you are billed for are not registered on this machine: ghost
  co server add <name> --ssh <target>   to use one from here
  co server destroy <name>              to stop paying for one

lab owes $30.00 and is stopped; it is deleted on 2026-12-01 unless you top up.

Balance $100.00 does not cover the next month of these servers ($282.40).
A month left unpaid stops the server, then deletes it. Top up before 2026-12-01.
```

每台服务器会显示：月价、已付到哪一天（下个月的费用在那天收取），以及欠款。表格下面会写明，你的余额够不够支付所有服务器下个月的费用。按旧的 12 个月方式购买的服务器，则显示 `prepaid until <date>`。

只要有任何一个月没有付清，就不能再创建服务器；所需的余额是新服务器一个月的费用，再加上你已有的每台服务器各一个月的费用。

如果余额不够支付某个月，服务器会被暂停（关机，磁盘保留）；一直不付就会被删除。对于有欠款的服务器，`ls` 会打印停机日期和删除日期：由后端的 `unpaid_since`（最早一个未付月份的结束时间）加上 `pricing.unpaid` 时间表里的天数得出。恢复运行的服务器会换一个新 IP；`ls` 会发现地址和本地记录不一致，并打印用来更新的 `co server add` 命令。

`~/.co/servers.yaml` 只是缓存，后端才是账本。有一种行只有后端能给出：**正在付费，但没有在这里登记**。这是你正在付钱、而 `co` 否则永远不会显示的服务器：在另一台笔记本上创建的，或用 `co server forget` 去掉的。

离线或没有登录时，不显示 BILLING 这一列，但仍会列出本地的目标。“我们没法查询”和“你一台都没有”是两个不同的答案，绝不会混为一谈。

## co server check

部署前的检查，让“在我的机器上不行”始终能找到原因。它检查 Ubuntu 24.04、python 3.11+、systemd 和足够的磁盘空间，并指出没有满足的是哪一项，而不是笼统地报告失败。

## co server ssh

```bash
co server ssh prod                                   # a shell
co server ssh prod 'journalctl -u myagent -f'        # logs
co server ssh prod 'systemctl status myagent'
```

## forget 与 destroy

有意分成两条命令，因为一条会停止计费，另一条不会。

|  | 作用 | 机器 |
| --- | --- | --- |
| `co server forget prod` | 去掉本地记录 | 继续运行，继续计费 |
| `co server destroy prod` | 拆除服务器 | 没有了；退还本月没有用完的部分（旧的 12 个月方式：退还这一年没有用完的部分） |

如果只有一个“移除”命令，不管它实现的是哪一种，都会造成其中一种错误：你以为不再付费，其实还在扣；或者你只是想清理配置，却删掉了生产环境。

`destroy` 会要求你**重新输入名称**，而不是回答 y/N，因为第二种错误正是随手按下 "y" 造成的。它在你输入之前写明会退多少，之后再打印金额和贷记单：

```
$ co server destroy prod
This destroys the machine 'prod' and everything on it.
The disk, the agent's identity, its logs — none of it is recoverable.
The unused part of this month (about $111.20) is refunded to your credits, and the monthly billing stops.

? Type the server name to confirm (prod): prod

Destroying prod …
✓ prod destroyed
$111.20 refunded to your credits for the unused part of this month — credit note SRV-2026-11-000124.
co server invoice prod SRV-2026-11-000124   to see it
```

如果当月的费用从未支付（还在宽限期里），就没有可退的：已经运行的天数会记为欠款，命令会写明你还欠这台服务器多少，这笔钱会在下次充值时收取。旧的 12 个月方式的服务器，则退还这一年没有用完的部分，并写明金额：`$150.41 of $360.00 refunded`。

## co server invoice

每笔月费，以及被销毁的服务器最后不足一个月的部分，都有账单。

```bash
co server invoice prod                                  # list them
co server invoice prod 1                                # print one, by its row in the list
co server invoice prod SRV-2026-12-000123               # or by its number
co server invoice prod SRV-2026-12-000123 --pdf SRV-2026-12-000123.pdf
co server invoice prod --month 2026-12                  # print the ones issued that month
co server invoice --all --month 2026-12                 # every server's, for one month
co server invoice prod --month 2026-12 --json           # the backend's JSON
```

```
INVOICE SRV-2026-12-000123   PAID
Issued    2026-12-12
Bill to   Fictional Widgets Pty Ltd
Server    prod (e2-standard-4, 200 GB disk)
Period    2026-11-12 to 2026-12-12, 30 days

Description                                                 Months   Per month      Amount
e2-standard-4 server                                             1     $190.00     $190.00
200 GB pd-balanced disk: 180 GB beyond the 20 GB included        1      $32.40      $32.40
                                                                     Total USD     $222.40
```

月份按 UTC 计算，以账单开具日期来选取。`--all` 不加 `--month` 时表示本月。每个金额和每一行都来自后端，CLI 不做任何加总。`--pdf` 把这些文字写到 A4 页面上，每张账单从新的一页开始，过长的行会折行。`--pdf` 不带编号或月份时，会写出这台服务器唯一的那张账单；如果不止一张，它会拒绝猜测。`--pdf` 和 `--json` 不能同时使用，`--all` 不接受服务器名称。

PDF 使用内置的 Courier 字体，只能显示西欧文字（cp1252 字符集）。如果账单抬头的名称或地址使用其他文字，例如中文，PDF 里不会显示它，会有一行说明，并改为显示账号地址；`co server invoice <name> <number>` 会打印完整的文字。仍然一次收取 12 个月的后端不开具服务器账单，命令会说明这一点。

## 服务器上有什么

```
/srv/<agent>/            code, rsynced each deploy
/srv/<agent>/.venv       dependencies
/srv/<agent>/.co/        identity/logs preserved; project config and skills synced
/etc/systemd/system/<agent>.service
/etc/caddy/Caddyfile     the hostname, proxied to the agent
```

项目根目录的 `.gitignore` 里列出的路径也会保留。项目里运行时生成的目录，例如 `work/` 或 `state/`，可以这样处理。

容器原本负责的事由 `systemctl` 完成：`Restart=always` 负责崩溃后恢复，`enable` 负责开机启动，日志交给 journald。

## 另请参阅

- [deploy.md](../network/deploy.md)：三种部署方式
- [host.md](../network/host.md)：`host()` 做了什么
