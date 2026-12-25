---
title: "TikTok CLI：上传前检查发布计划（co tiktok） | ConnectOnion"
description: "实验性的 TikTok CLI。它会检查视频文件、文案和登录状态，并打印发布计划。目前还不会上传或发布到 TikTok。"
heading: "TikTok CLI（`co tiktok`）"
source: "fae219697e62"
anchors: ["status","see-also"]
---

> **实验性功能。** 不会上传或发布任何内容：`--confirm` 检查完计划之后就会拒绝。

准备一份本地的 TikTok 发布计划，并检查当前的浏览器页面。这一版不会上传文件、创建 TikTok 草稿或发布作品。

```bash
co tiktok post clip.mp4 --caption "Demo #example" --account @creator --dry-run --json
co tiktok inspect --tab creator-tiktok --json
co tiktok --help
```

`post` 会检查本地文件是不是普通的非空文件、文件名是不是视频格式，计算它的内容哈希，并把完整的文案和目标 @用户名写进一份可以查看的计划。它默认只做预览，也可以明确加上 `--dry-run`。目前本地的文案上限是 2,200 个字符，这是预览阶段采用的保守限制，并不代表每个版本的 TikTok 界面都是如此。可见范围必须之后在核实过的上传表单里选择。@用户名只是你提供的意向，不能证明已经登录。

`--confirm <plan.confirmation>` 会验证 SHA-256 摘要，然后返回 `submit_unavailable`，以退出码 1 退出。它绝不会上传或点击。有了这个开关，测试里就能稳定地复现这条边界；它并不是能用的发布功能。普通输出和 `--json` 都会明确写明这是本地计划。

预览给出的下一条命令是 `co browser tab ls`，用来列出可用的标签页。检查浏览器之前，请先用 `co-browser` 技能为自己预留一个标签页，并打开 `https://www.tiktok.com/tiktokstudio/upload`。每条命令都要设置 `CO_WHO`。CLI 会先截取可见区域和上下文，再读取任何内容；技能自带的脚本会按完整文字和哈希来核实登录标题。遇到登录页时返回 `ok: false, reason: login_required`，即使标题本身通过了核实也一样。目前其他任何页面都返回 `unverified_surface`；看到文件上传框，并不会被当作已经就绪。

2026-09-05 实际访问时，页面跳转到了登录页。将来要实现发布，需要一个手动登录、已获得同意的测试账号，保存下来的上传表单上下文，经过核实的账号身份，按语义定位的文件上传框和文案框，可见范围选项，上传完成的证据，以及一次性的最终发布关卡。不应查看凭据，也不应自动填写凭据。仅仅登录，绝不等于授权上传；哪怕只是附加一个文件，也是需要在获批范围内进行的外部操作。

[co-tiktok 技能](https://github.com/openonion/connectonion/blob/main/connectonion/useful_skills/co-tiktok/SKILL.md)列出了具体的脚本和取证规则。原始截图和 DOM 记录请留在本地，只公开经过脱敏的测试证据。浏览器核心没有加入任何 TikTok 专用的行为。

这种基于浏览器的做法沿用 [#262](https://github.com/openonion/connectonion/issues/262)。官方 Content Posting API 的审核和客户端限制仍需另外评估，这个 CLI 不会调用那个 API。它也没有实现 [#1426](https://github.com/openonion/connectonion/issues/1426) 里提议的、通过获批应用使用 Display API 查询个人资料和视频，以及全平台搜索、评论、私信、草稿和数据分析。

退出码 0 表示本地预览；1 表示输入无效、不支持提交、处于登录页或未知页面，或浏览器故障；2 表示 CLI 用法错误。每次操作的输出都包含一条可以直接运行的下一步命令，通过管道输出时也一样。用法错误会在 stderr 打印原因和恢复提示，和其他 `co` 命令一样。

## 状态

这个预览版已经提供：`post`（本地计划，确认时会拒绝提交）和 `inspect`（只能确认是不是登录页）。尚未实现：上传、草稿、发布、Content Posting API，以及用真实 TikTok 账号做的任何验收测试。

## 相关文档

- [Claude Code × TikTok](/guides/claude-code-tiktok)
