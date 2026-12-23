---
title: "ConnectOnion 发布渠道"
description: "ConnectOnion 的稳定版、趋稳版和预览版，附准确的安装命令。"
heading: "发布渠道"
lead: "安装稳定版，或浏览更早的版本。"
source: "00a29a795092"
anchors: ["connectonion-198","connectonion-199a2","earlier-releases"]
---

推荐 · 稳定版

## ConnectOnion 1.9.8

日常使用的默认版本。正常升级时，预览版不会取代它。

`python -m pip install --upgrade connectonion`

[阅读稳定版发布说明](/releases/1.9.8)

自愿试用 · 最新预览版

## ConnectOnion 1.9.9a2

指定准确的版本号，就能用上还在测试的功能。需要 Python 3.11 或更新版本。

`python -m pip install --upgrade 'connectonion==1.9.9a2'`

[阅读预览版说明](/releases/1.9.9a2) [所有版本](/releases/archive)

## 更早的版本

在完整归档里查看以往的预览版、发布验证记录和版本政策。

- [完整发布历史](https://github.com/openonion/connectonion/releases)
- [1.9.0a10 · REM 阅读器](/releases/1.9.0a10)
- [1.9.7 · 上一个稳定版](/releases/1.9.7)
- [1.9.0a9 · 第一版 REM 阅读器](/releases/1.9.0a9)

**发布渠道怎么运作**

只有指定准确的版本号，才会装到预览版，正常的稳定版安装不受影响。要先用已发布的安装包和真实浏览器完成测试，才会升级到下一个阶段。

- **Alpha**：X.Y.ZaN 尚未完成，供开发者自愿试用。
- **Beta**：X.Y.ZbN 功能已完整，仍在测试。
- **候选版（RC）**：X.Y.ZrcN 只剩会阻碍发布的问题要修。
- **稳定版 / LTS**：X.Y.Z 推荐正常安装使用。

[阅读发布政策](/releases/archive)
