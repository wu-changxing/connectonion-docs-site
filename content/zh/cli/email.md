---
title: "co email 命令参考：智能体邮箱收发邮件 | ConnectOnion"
description: "账号邮箱的命令、明确的发送预算、状态查询与恢复，以及地址管理。"
heading: "OpenOnion 邮件"
source: "fb5963c2bfa2"
anchors: ["everyday-mail","attachments","browser-connection","monthly-free-sends-then-payg","addresses-and-allowance","transfer-one-address","validation"]
---

`co email` 和 [OO Mail](https://mail.openonion.ai) 使用同一个账号、同一个邮箱和同一套服务器 API。默认使用全局选定的身份；要明确选择某个项目的账号，请用 `co --env-file PATH email ...`。完整的命令说明在帮助里：`co email --help`。

## 日常收发

```sh
co email inbox --last 50
co email inbox --address you@mail.openonion.ai
co email read 123
co email sent
co email sent read 456
co email search "launch" --last 100 --offset 0 --json
```

`--address` 把收件箱范围缩小到一个邮箱。如果这个地址不属于当前账号，也没有获得读取授权，命令会报错退出，并列出这个账号的地址。对于无法确认的地址，收件 API 返回的是空页，所以命令会先核对账号的地址列表，再说那一页“没有邮件”。

把选中的邮件标为已读：

```sh
co email mark-read 123 124
```

把一封邮件标为未读：

```sh
co email mark-unread 123
```

回复会立即发送：

```sh
co email reply 123 "Thanks for the update."
```

转发也会立即发送：

```sh
co email forward 123 you@example.com "For your review."
```

读取收到的和已发送的邮件，都是按 ID 取一条记录，最新一页之外的旧邮件也能读。单纯阅读不会改变未读状态。读取收到的邮件需要后端的 `/email/received/{id}` 接口；修改未读状态使用 `/email/s/mark-unread`。HTTP 404 和授权过期有各自不同的恢复提示。

搜索检查的是一页数量有限的已收邮件，范围包括发件人、收件人、主题和正文。输出里会写明扫描了多少封和偏移量；要找更早的邮件，请使用下一个偏移量。它不是覆盖整个服务器的搜索索引。回复和转发走的是现有的幂等发送路径，附带纯文本引用。它们会立即发送，不添加 RFC 会话邮件头。回复可以附加新文件。转发默认带上原邮件的附件。

## 附件

```sh
co email send you@example.com "Report" "See attached." --attach report.pdf
co email attachments 123
co email download 123 456 --to ./downloads
co email raw 123 --output original.eml
```

发送最多支持 100 个文件，附件内容合计不超过 20 MiB。附件 ID 来自 `co email attachments`。下载时会校验 SHA256，并保存为新文件。已发送邮件、转发、Python 和纯文本提取的用法，见[附件参考](mail-attachments.md)。

## 在浏览器里连接

```sh
co email open
co email open --qr
co email open --no-browser
co email connect <challenge-from-the-OO-Mail-dialog>
```

`co email open` 会在你的电脑上打开选定的账号，并打印一个**独立的、未使用过的手机链接**。电脑上自动打开的那次访问，不会用掉手机的登录凭证。交互式终端还会显示它的二维码。`co email open --qr` 只打印一个手机用的二维码和链接，绝不会打开电脑上的浏览器。`--no-browser` 只在 stdout 打印一个未使用过的网址，方便复制或自动化；诊断信息仍然输出到 stderr。

链接只能用一次，最长十分钟内有效，并且不会超过签发它的凭据的有效期。请直接在手机的 Safari/Chrome 里打开打印出来的链接，或用手机相机扫码。它本身就是登录链接，不需要把验证内容复制回来。已经登录的浏览器会话，也可以在 **Settings → Open on phone** 里生成新的二维码，不需要原来那台运行 CLI 的电脑保持在线。

链接的网址片段里是一个不透明的随机码，不是你的 API 令牌或私钥。浏览器会移除这个片段，用这个码兑换一次，然后把会话保存在 HttpOnly cookie 里。如果已经连接了另一个账号，切换前会先询问。链接已经用过或过期时，会告诉你该重新运行哪条命令。未登录时的首页是连接页面；`/demo` 是一个隔离的示例邮箱，即使已经登录了真实账号也一样。

带有 `open` 的旧版 CLI 可以用 `co email open --no-browser` 得到一个未使用过的手机链接。旧的签名验证流程仍然保留在首页的兼容说明里：在浏览器里生成验证内容，运行页面显示的 `co email connect` 命令，再把输出粘贴回那个浏览器。对话框里仍然可以下载辅助程序。这个兼容流程同样会把私钥留在本地。

## 每月免费额度，用完后按量付费

每个免费账号**每个自然月（UTC）含 100 封邮件**。没用完的不会结转。已经购买的每月额度仍然有效。用完之后，每封被接受的邮件收费 **USD $0.003**，从现有的 OpenOnion 额度里扣除。没有强制订阅，不会自动续费，也不会自动充值。阅读邮件和本地草稿不受影响。

```sh
co email tier
```

只使用免费额度内的发送：

```sh
co email send you@example.com "Hello" "My message"
```

或者，授权一封邮件最多花 USD $0.003；免费额度内的发送仍然是 $0：

```sh
co email send you@example.com "Hello" "My message" --max-cost 0.003 --idempotency-key my-send-001
```

查询那次发送，但不重发：

```sh
co email status my-send-001 --json
```

`--max-cost` 也可以用于 `reply` 和 `forward`。如果价格上涨超过这个上限，或额度不足，会在发出之前就拒绝发送。结果不确定时要重试，请使用**相同的发送 ID、收件人、主题、正文、From 地址和预算**。不要把一次结果不确定的发送改成另一封邮件。`status` 只做查询，不会重发，也不会再次扣费；它可以释放已经过期的预扣款。如果服务商一开始就明确拒绝，预扣款会退回。没有得到确认的发送会在 24 小时后过期；后台任务通常会在接下来的一分钟内释放预扣款，查询状态时也会释放，两种情况都不会自动重发。重新写邮件之前，请先查看已发送邮件，并向收件人确认。删除或转移邮箱历史，不会抹掉原付款人的扣费或免费额度的使用记录。

如果原来的收件地址仍归你所有，回复就用它发送；如果明确写了 `--from`，则以它为准。如果那个地址已不可用，CLI 会在发送前说明将改用哪个默认发件人。

## 地址与额度

```sh
co email tier --json
co email quota
co email domains
co email addresses
co email setup mailbox --domain steadmail.com
co email change you@mail.openonion.ai --domain steadmail.com
co email delete-history you@mail.openonion.ai
```

这些示例只是查看或预览。创建或更改地址，必须加上 `--buy` 才会扣除额度。setup 在报价之前，会先做一次只读的名称检查。如果本地部分（@ 前面的部分）被检查拒绝，例如字符不合规、使用了 `admin` 这样的保留名称，或是自动生成的 `0x` 邮箱，就会当场拒绝，不显示价格，也不显示 `--buy` 那一行。如果只是名称已被占用，仍会显示价格；哪个域名下还空着，要到购买时才确定，已被占用的地址不会扣费。如果名称检查没有响应，预览会照旧显示价格；`--buy` 会直接进入购买，而购买时用的是同样的规则。`co email quota --buy --idempotency-key <unique-key>` 会购买恰好一份由套餐规定的增量；重试时请沿用同一个 key。删除历史需要 `--yes`；默认只删除收到的历史，加上 `--include-sent` 还会删除发送日志；它不会重置每月额度，也不会移除发送回执。地址本身会保留。

现有命令还包括自定义名称、账号默认地址、共享与撤销，以及套餐升级。`co email setup` 不会替换其他地址；`setup` 和 `name` 上的 `--buy` 会保留当前的默认发件人，除非加上 `--default`；完成后会打印现在的默认地址。`co email addresses` 始终会列出由你的密钥推导出的 `0x…` 地址，用 `co email default 0x…@mail.openonion.ai` 可以把它重新设为默认。`co email default N` 选择的是 `co email addresses` 当时列出的第 N 个地址（在终端里就是 `#` 那一列；脚本输出的行和顺序相同，只是没有编号）。各行按时间从旧到新排列，所以新购买的地址会追加在最后，不会改变其他地址的编号。推导出的地址是第 1 行，除非旧套餐把它存成了一条记录（`keep_address`），那样它会按那条记录的创建日期排列。`change` 会找到你所拥有的地址记录 ID，并预览后端的当前价格；名称和域名会先规范化再计价。

## 转移一个地址

```sh
co email transfer prepare you@mail.openonion.ai --to <recipient-public-key> --out request.json
```

指定的接收方用自己选定的身份运行：

```sh
co email transfer accept request.json --out approval.json
```

原所有者预览最后一步：

```sh
co email transfer complete approval.json
```

看过预览之后，原所有者完成转移：

```sh
co email transfer complete approval.json --yes
```

双方的密钥都要签署后端给出的那条五分钟内有效的转移消息，消息里写明了地址，以及它现有的收发历史。前两条命令会写入权限为 0600 的新文件，不会覆盖已有文件。最后一步不加 `--yes` 只做预览；加上之后才会真正变更所有权。由密钥推导出的自动地址不能转移。后端会验证所有权，并以原子方式完成地址和历史的转移。

现有的邮件 API 没有提供服务器同步的归档、回收站、星标、草稿和会话串功能。OO Mail 里的个人整理仍然只保存在浏览器本地；这个 CLI 不会为这些功能凭空造出服务器接口。

## 验证情况

离线测试覆盖了协议签名、有效期、篡改、身份选择、直接读取、重试 key 的复用、管理操作预览、地址定价，以及批量操作的部分失败。另有一次独立的 AI 审查，检查了用户流程、输出是否准确、签名安全和权限边界。真实账号已在 OO Mail 里连接：CLI 和网页的消息 ID 与正文一致，从网页发给自己的一封 UTF-8 邮件，在已发送和收件箱里各出现一次。购买、地址转移和历史删除只用模拟环境和本地虚拟身份验证过，没有在真实账号上执行。
