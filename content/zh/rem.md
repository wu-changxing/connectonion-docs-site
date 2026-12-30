---
title: "用邮件和编程会话建立个人 AI 笔记本 | ConnectOnion"
description: "用 REM 把你批准的邮件和编程会话变成本地笔记。先看示例项目，追溯一个决定的来源，再建立你的第一本笔记。"
heading: "建立你的个人笔记本"
source: "6bdd2ff8b609"
anchors: ["experience-title","truth-title","start","sources-and-storage","stable-channel"]
---

co rem 把你的邮件和编程会话整理成本地笔记，内容围绕人、项目和决定，每一条都能追溯到来源。整理过程只用你自己的 Codex 额度。开源、免费。

[浏览示例笔记本](/rem/demo) [下载 Mac 版 REM](https://rem.openonion.ai/download/) [开始使用](#start)

早间阅读器 本地快照 · 虚构的笔记本

![co rem 阅读器，显示早间简报、一条可以回想的旧记忆和未完成的事项](/rem/reader-desktop.png)![手机宽度下的 co rem 早间阅读器，显示今天的背景和未完成的事项](/rem/reader-phone.png)

稳定版 1.9.0 的阅读器画面。图中的姓名和来源都是供审阅而虚构的。

[打开完整尺寸的示例阅读器 →](/rem/demo)

循环

## 记忆应该跟着你走。

co rem 是围绕“重新开始工作”的那一刻设计的，这时之前的上下文又派上用场了。

1. 01 / 夜里
   ### 不丢线索。
   定时任务读取你批准的来源，更新本地的人物和项目页面。
2. 02 / 早上
   ### 看看有什么延续下来。
   阅读器会把有出处的事实变化和页面改写分开，再告诉你哪些需要你回答，哪些仍有关联。
3. 03 / 需要的时候
   ### 试着回想。
   一个旧页面会变成一个问题。先停下来想一想，再揭晓 co rem 已经写好的答案。

哪些可以信任

## 记忆要拿得出依据。

早间卡片会链接回它的页面和来源。阅读器用不同的标签区分直接链接、有出处的提及和反向链接。提到一个名字只是方便导航，不代表关系已经核实。

页面保存之前，上面的每一处引文都必须和标注的来源逐字一致，还会有第二个模型审核有出处的说法。没通过的内容会退回重写，最多两次；之后只删掉被否定的句子。电话或邮箱只有在邮件能证明属于本人时才会保留，否则写作 Unknown。

夜间任务完成后，可以对比运行前后的 Facts 和 Contact 字段（有出处的部分）。其他文字的变化只精确到页面，较早的运行日志也没有字段对比。单纯改写一个页面不算新事实，揭晓一个旧答案也不能衡量你记住了多少。这些限制记录在[产品审查](https://github.com/openonion/connectonion/blob/main/docs/design-evidence/rem-product-audit-2026-10-01.md)里。

从你自己的笔记本开始

## 在你的电脑上试用 co rem。

阅读器是一份本地快照。现在正常安装得到的是稳定版 1.9.8。

`co rem init` 会用你配置的模型去研究你批准的来源。写好的项目页面先列出有依据的发现，并链接到证据。[CLI 指南](/cli/rem)说明了来源控制、进度和夜间限制，以及 `co rem status`。

终端 1.9.8

```
python -m pip install --upgrade connectonion
co rem init
co rem open
```

请先用 `co auth google` 或 `co auth microsoft` 连接一个邮箱。在 macOS 上，`co rem start` 会显示来源，并在设定定时任务前征求你的同意。在 Linux 和 Windows 上，想更新时手动运行 `co rem sync`；后台定时只支持 macOS。

**来源、存储和版本限制**

## 来源与存储

co rem 可以使用已连接的 Gmail 和 Outlook 邮件，以及本地的 Codex 和 Claude Code 会话。WhatsApp 聊天是可选的，逐个聊天选择。笔记本放在你电脑上的 `~/.co/rem`；可以阅读的页面是 Markdown，原始来源材料留在笔记本的私有状态里。页面会链接到来源记录，方便你查看 co rem 为什么这样写。CLI 参考文档介绍了[来源、审核和预算的具体控制方式](/cli/rem)。

## 稳定渠道

默认的 `pip install connectonion` 渠道是稳定版 1.9.2，已包含 `co rem`。测试范围和尚存的限制，请看[发布渠道](/releases)和 [1.9.1 说明](/releases/1.9.1)。

[安装 REM](https://rem.openonion.ai/) [阅读 CLI 参考](/cli/rem) [比较发布渠道](/releases)
