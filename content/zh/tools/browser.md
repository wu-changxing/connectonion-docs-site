---
title: "用 co browser 给网页截图 | ConnectOnion"
description: "运行 co browser take_screenshot /tmp/full.png --full-page 保存整页截图，或设置可见区域大小，调试移动端页面。"
heading: "浏览器截图"
lead: "快速给浏览器截图，方便调试 Web 应用"
source: "c8a64795b503"
anchors: ["quick-start","command-format","examples","basic-screenshots","save-to-specific-path","custom-viewport-sizes","common-viewport-sizes","complete-examples","use-cases","debug-local-development","document-bugs","test-responsive-design","cicd-integration","url-handling","installation","standard-installation","framework-examples","nextjs","fastapi","django","react-dev-server","common-error-messages","tips","quick-debug","organize-screenshots","test-viewports","discover-functions","limitations","summary"]
---

## 快速开始

两条命令就能截图，不用写代码：

```bash
co browser go_to localhost:3000
co browser take_screenshot
```

- 即时截图
- 浏览器一直开着
- 可自定义可见区域
- PNG 格式

## 命令格式

co browser <function> [args...]

<function>必填。`co browser help` 里列出的任何函数（例如 go_to、take_screenshot、click），或用 `do` 交给 AI 智能体

[args...]可选。传给该函数的普通字符串参数

第一条命令会启动一个后台守护进程，管理一个浏览器；之后的每条命令都操作同一个浏览器，直到你运行 `co browser close`。

## 示例

### 基本截图

```bash
# Screenshot local development
co browser go_to localhost:3000
co browser take_screenshot

# With specific port
co browser go_to localhost:8080
co browser take_screenshot

# External site
co browser go_to example.com
co browser take_screenshot
```

### 保存到指定路径

```bash
# Save to temp directory
co browser take_screenshot /tmp/debug.png

# Save with custom name
co browser take_screenshot homepage.png

# Save to subdirectory
co browser take_screenshot screenshots/test.png
```

### 自定义可见区域大小

```bash
# Phone-sized viewport
co browser set_viewport 390 844

# Tablet-sized viewport
co browser set_viewport 768 1024

# Desktop-sized viewport
co browser set_viewport 1920 1080
```

没有按设备命名的预设，请直接传入宽/高的像素值。

## 常用可见区域大小

没有命名预设，用 `set_viewport width height` 传入想要的像素尺寸：

| 命令 | 大致对应 | 图标 |
| --- | --- | --- |
| set_viewport 390 844 | iPhone 14/15 |  |
| set_viewport 360 800 | 常见 Android 手机 |  |
| set_viewport 768 1024 | iPad |  |
| set_viewport 1920 1080 | 全高清桌面 |  |

## 完整示例

```bash
co browser set_viewport 390 844
co browser go_to localhost:3000/checkout
co browser take_screenshot /tmp/checkout-mobile.png
```

```bash
co browser set_viewport 1920 1080
co browser go_to localhost:3000/xray
co browser take_screenshot bug-report.png
```

```bash
co browser go_to localhost:3000
co browser set_viewport 390 844 && co browser take_screenshot mobile.png
co browser set_viewport 768 1024 && co browser take_screenshot tablet.png
co browser set_viewport 1920 1080 && co browser take_screenshot desktop.png
```

## 用途

### 调试本地开发

开发时快速查看页面效果

```bash
# Quick check of homepage
co browser go_to localhost:3000
co browser take_screenshot

# Debug specific route
co browser go_to localhost:3000/api/status
co browser take_screenshot
```

### 记录 bug

截图留下问题的直观证据

```bash
# Capture error state
co browser go_to localhost:3000/error
co browser take_screenshot bug.png

# Mobile-specific issue
co browser set_viewport 390 844
co browser go_to localhost:3000/mobile-bug
co browser take_screenshot mobile-issue.png
```

### 测试响应式设计

在不同可见区域大小下检查布局

```
co browser go_to localhost:3000
co browser set_viewport 390 844 && co browser take_screenshot view-mobile.png
co browser set_viewport 768 1024 && co browser take_screenshot view-tablet.png
co browser set_viewport 1920 1080 && co browser take_screenshot view-desktop.png
```

### CI/CD 集成

自动化视觉测试

```bash
# In GitHub Actions
co browser go_to $DEPLOY_URL
co browser take_screenshot artifacts/deployed.png
co browser close
```

## URL 处理

这条命令会智能处理 URL：

- localhost → http://localhost
- localhost:3000 → http://localhost:3000
- example.com → https://example.com
- http://example.com → http://example.com （保持不变）

## 安装

### 标准安装

浏览器自动化基于 Patchright（Playwright 的一个分支，带有隐身补丁）：

```bash
pip install patchright
patchright install chrome
```

如果找不到浏览器，会自动为当前用户安装 Chromium，不需要管理员权限（v1.2.1+）。

## 框架示例

### Next.js

```bash
co browser go_to localhost:3000
co browser take_screenshot
co browser go_to localhost:3000/_error
co browser take_screenshot error.png
```

### FastAPI

```bash
co browser go_to localhost:8000
co browser take_screenshot
co browser go_to localhost:8000/docs
co browser take_screenshot api-docs.png
```

### Django

```bash
co browser go_to localhost:8000
co browser take_screenshot
co browser go_to localhost:8000/admin
co browser take_screenshot admin.png
```

### React 开发服务器

```bash
co browser go_to localhost:3000
co browser take_screenshot
co browser set_viewport 390 844 && co browser take_screenshot mobile.png
```

## 常见错误信息

- **❌ unknown command: frobnicate**：找不到这个函数名，运行 co browser help 查看有效函数
- **❌ Browser tools not installed**：运行：pip install patchright && patchright install chrome
- **❌ Cannot reach http://localhost:3000**：你的服务器在运行吗？
- **❌ Cannot save to /root/test.png (permission denied)**：检查文件权限

## 小技巧

### 快速调试

运行 `co browser go_to localhost:3000 && co browser take_screenshot`，马上看到效果

### 整理截图

使用有描述性的绝对路径，比如 `/tmp/bugs/issue-123.png`。守护进程会按它自己的工作目录解析相对路径

### 测试不同可见区域

截图之前先用 `set_viewport width height`，没有按设备命名的预设

### 查看可用函数

运行 `co browser help`，列出所有可调用的函数和参数

## 限制

- 每个守护进程只有一个浏览器窗口；要用不同配置启动，先关掉现有的
- 相对路径按守护进程的工作目录解析，不是你的 shell 当前目录
- 默认显示浏览器窗口（加上 `--headless` 可以不显示）
- 截图保存为 PNG

更复杂的流程，可以用 `co browser "..."` 把浏览器交给 AI 智能体，或直接用 `BrowserAutomation` 工具做一个智能体。

## 总结

`co browser` 让你在 shell 里拥有一个一直开着、可以用脚本控制的浏览器。步骤确定时直接调用函数，也可以用 `do "..."` 交给 AI 智能体操作。非常适合开发时调试。
