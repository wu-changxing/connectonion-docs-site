---
title: "短信 CLI：读取安卓手机的短信（co sms） | ConnectOnion"
description: "配对一部安卓手机，在命令行里读取它收到的短信。短信在你自己的电脑上解密，供你或 AI 智能体使用。"
heading: "短信 CLI（`co sms`）"
source: "ae4b0b1cff7f"
---

`co sms` 用来配对 OpenOnion Messages、读取在本地解密的短信，以及管理可以撤销的手机凭据。

```bash
co sms pair                         # signed QR + human code comparison
co sms inbox -n 20 --pending        # unacknowledged messages
co sms inbox --json                 # machine-readable, no terminal styling
co sms devices                      # security inventory
co sms devices revoke <device-id>   # revoke one phone
```

`co sms pair` 用当前项目的 Ed25519 身份给一个短时有效的质询签名。用安卓手机扫描二维码，核对两边屏幕上的六位数字，然后确认。手机得到的是只能上传的凭据；智能体的私钥和恢复短语从不离开这个项目。

配对时，`--json` 等同于加上了 `--no-wait`，因为脚本没法安全地替人判断是否信任这台设备的密钥。只有当调用方具备同等的、经过身份验证的批准渠道时，才使用 Python 的配对 API。

收件箱的内容在当前进程里解密。即使密文是真实的，短信正文和发送者字段仍然是不可信的输入。JSON 模式会保留 `trusted: false`；终端模式会先去掉控制字符，再显示短信内容。

Python API、端到端加密的边界、确认、删除和安全限制，见[短信收件箱工具](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/sms.md)。
