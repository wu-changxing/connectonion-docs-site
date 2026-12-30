---
title: "WhatsApp CLI：在 Linux 或 Mac 终端发送 WhatsApp 消息 | ConnectOnion"
description: "用 co whatsapp 从 Linux 或 Mac 终端发送 WhatsApp 消息和文件，或使用 Meta 的 Cloud API。说明两种方式的区别和封号风险。"
heading: "如何从命令行发送 WhatsApp 消息"
lead: "co whatsapp send 会从已关联的 WhatsApp 号码发送消息。"
source: "8cc0e831f71b"
anchors: ["1-choose-the-account", "2-install", "3-link-the-dedicated-number", "4-check-the-recipient", "5-send-text-a-photo-or-a-file", "6-send-to-a-group-by-name-preview-199a12-only", "faq", "can-i-use-my-personal-number", "does-the-phone-have-to-stay-on", "can-i-message-many-people", "can-claude-code-or-another-ai-agent-send-these-messages", "what-was-checked-for-this-guide", "related"]
---

**封号风险：** `co whatsapp` 是非官方客户端，它通过 neonize 和 whatsmeow 关联电脑，采用的机制与 WhatsApp Web 相同。WhatsApp 的条款不涵盖这种用法；对普通账号做自动化操作违反 Business Messaging Policy，Meta 会因此封号。**请只使用专用号码。** 如果要给客户发消息，请使用 Meta 的 WhatsApp Cloud API。

## 1. 选择发送方式

| | `co whatsapp` | WhatsApp Cloud API |
|---|---|---|
| 号码 | 用二维码关联的专用号码 | 在 Meta 注册的商业号码 |
| 别人创建的群组 | 可以发送 | 无法加入 |
| 给对方发第一条消息 | 任意文字 | 需要 Meta 审核通过的模板 |
| WhatsApp 是否允许 | 不允许，有封号风险 | 允许 |

## 2. 安装

在 Linux 上，把第二行换成 `sudo apt install libmagic1`。

```bash
pip install 'connectonion[whatsapp]'
brew install libmagic
```

如果需要先初始化 ConnectOnion，请运行 `co init --no-host --no-rem`，因为直接运行 `co init` 还会启动后台 Host 并创建 REM 笔记本，`--no-host` 用来跳过 Host，`--no-rem` 用来跳过笔记本。

## 3. 关联专用号码

在手机上打开 WhatsApp 的已关联设备，选择关联新设备，然后扫描二维码。如果手边看不到这个终端，可以用 `--phone` 加上专用号码，改用配对码关联。让监听程序保持运行，后面的步骤在另一个终端执行。

```bash
co whatsapp listen
# 或：
co whatsapp listen --phone +61412345678
```

## 4. 检查收件人号码

`lookup` 可以静默查询该号码的 WhatsApp 注册状态。

```bash
co whatsapp lookup +61412345678
```

## 5. 发送文字、图片或文件

下面每条发送命令都会立即执行，发送前不会确认，发送后会输出新消息的 ID。收件人可以写带国家或地区代码的完整号码、已保存的联系人名称，或者聊天 ID。要发到群里，先运行 `co whatsapp chats`，复制以 `@g.us` 结尾的群组 ID；这个列表只包含该收件箱记录过的聊天。

```bash
co whatsapp chats
co whatsapp send +61412345678 "备份已完成"
co whatsapp send 1203630000000@g.us "备份已完成"
co whatsapp send +61412345678 --file report.pdf
co whatsapp send +61412345678 --image chart.png "今天的图表"
```

`--file` 可以发送最大 100 MB 的文件，`--image` 可以发送最大 16 MB 的 JPEG、PNG 或 WebP 图片。如果希望文字原样发送、不按 Markdown 解析，就加上 `--plain`。只写收件人时，命令会从标准输入读取正文，因此脚本可以通过管道发送通知；写脚本时请固定使用核对过的收件人，并避免任务失败或重跑时发出不必要的消息。

```bash
echo "部署已完成" | co whatsapp send 1203630000000@g.us
```

## 6. 按群名发送（仅预览版 1.9.9a12）

按群名发送只在**预览版**中提供（已核对 1.9.9a12），稳定版 1.9.8.post1 需要使用上面所说的群组 ID。如果要试用预览版，请把它安装到单独的 Python 环境：

```bash
pip install --pre 'connectonion[whatsapp]'
co whatsapp group ls --search onboarding
co whatsapp send "Acme onboarding" "文件准备好了"
```

其他命令见[稳定版命令表](/zh/cli/whatsapp#stable-commands-198post1)。

## 常见问题

### 可以用我的个人号码吗？

请使用专用号码，因为关联的设备能看到这个号码上的所有聊天，Meta 也可能封禁该号码。

### 手机需要一直开着吗？

它和 WhatsApp Web 一样，账号本体在手机上。请不时在手机上打开 WhatsApp，否则关联可能失效。

### 可以群发给很多人吗？

群发请使用 Cloud API，并且只发给同意接收消息的客户。

### Claude Code 或其他 AI 智能体能发送这些消息吗？

能。[Claude Code 与 WhatsApp](/guides/claude-code-whatsapp)（英文）介绍了如何让 Claude Code 起草回复，并在你批准后发送。其他智能体见[将 AI 智能体连接到 WhatsApp](/zh/guides/ai-agent-whatsapp)。

### 这篇指南核对了哪些内容？

我们在 Linux 上对照了 ConnectOnion 稳定版 1.9.8.post1 和预览版 1.9.9a12 的帮助信息。没有关联 WhatsApp 账号，也没有发送消息。

## 相关页面

- [co whatsapp 参考](/zh/cli/whatsapp)
- [Claude Code 与 WhatsApp](/guides/claude-code-whatsapp)
- [将 AI 智能体连接到 WhatsApp](/zh/guides/ai-agent-whatsapp)
