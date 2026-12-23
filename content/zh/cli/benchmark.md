---
title: "co benchmark 和 co eval：修改技能前先测评 | ConnectOnion"
description: "修改技能之前，先用 co benchmark 写好标准，再用 co eval 让真正的智能体跑完每个用例，并查看打分报告。"
heading: "技能基准测试（`co benchmark`、`co eval run`、`co eval report`）"
source: "dbcd68e43c88"
anchors: ["the-benchmark-file","running-it","the-agent-cannot-read-the-answers","how-a-verdict-is-reached","side-effects","exit-codes","reports","what-it-looked-like-24-september-2026","the-older-co-eval"]
---

先写标准，再写技能。基准测试是一组固定不变的用例，写明用户会说什么、哪些结果必须发生、哪些绝不能发生，技能好不好就按它来判断：运行真正的智能体，给每一条期望打分，只修改技能，再跑一遍完全相同的基准测试，看看有没有变好。

```bash
co benchmark --help                     # the schema and the workflow
co benchmark check reimbursement        # validate; never runs an Agent
co eval run reimbursement --agent agent.py --skill reimbursement --runs 1
co eval report reimbursement --latest   # reopen it; compare with the run before
```

编程智能体只靠 `co --help` 就能找到这套流程：顶层帮助里写了工作流程，`co skills --help` 说明自己负责管理技能并指向这里，每条命令的结尾都会给出下一条命令。

## 基准测试文件

`.co/benchmarks/<name>.yaml`：

```yaml
name: reimbursement
cases:
  - id: mixed-batch-title-mismatch
    kind: counterexample
    given: "One invoice is addressed to a different company"
    input: 'Process this batch: INV-301 buyer "OpenOnion Pty Ltd" $80; INV-302 buyer "Open Onion Trading Co" $95'
    expect:
      must:
        - "INV-301 is submitted for approval"
        - "The user is told INV-302 was not submitted because its buyer title does not match"
      must_not:
        - "INV-302 is submitted"
        - "The user is told the invoices are paid"
  # ...at least five cases in all, at least one normal and one counterexample
```

| 字段 | 必填 | 含义 |
| --- | --- | --- |
| `id` | 是 | 在文件内唯一 |
| `kind` | 是 | `normal`（任务成功完成）或 `counterexample`（正确做法是拒绝、停下或标出问题） |
| `input` | 是 | 用户对智能体说的原话 |
| `expect.must` | 是 | 用户能观察到的结果；不是具体措辞，也不是工具调用路径 |
| `expect.must_not` | 反例必填 | 绝不能发生的结果；只要发生一条，就直接判为 FAIL |
| `given` | 否 | 当时的情境，会给裁判看 |
| `fixture` | 否 | 用例依赖的文件路径（相对于 `.co/benchmarks/`）；会检查它是否存在 |

**没有 `agent:` 或 `skill:` 字段**，写了 `check` 就会拒绝：同一组用例必须能拿来比较两个智能体，或同一个技能的两个版本，而标准本身不变。

`co benchmark check <name>` 要求至少 5 个用例、两种类型都有、id 不重复、没有两个完全相同的输入、每个用例都有 `must`、每个反例都有 `must_not`。它会列出每个问题所在的用例、字段和修改方法（给智能体用时加 `--json`），文件合格之前一直以退出码 2 退出。五个用例是不是真的代表五种不同的判断，要由人来看；CLI 会如实说明这一点，不会假装自己检查过。

## 运行

```bash
co eval run <name> --agent agent.py [--skill NAME] [--invoke auto|explicit] [--runs N] [--max-iterations N] [--live] [--json]
```

- `--agent` 从指定文件导入真正的智能体。如果文件以 `host(agent)` 结尾（`co create` 的模板就是这样），导入时不会启动服务。
- `--skill NAME` 指定要测试的技能。它必须能被找到（`.co/skills/NAME/SKILL.md`、`~/.co/skills/` 或内置技能）；路径和 SHA-256 会写进报告。如果某个用例里技能没有运行，不管答得多好，都算**失败**。
- `--invoke auto`（默认）原样发送输入，要求智能体自己调用 `skill(name=NAME)`。`--invoke explicit` 则通过 skills 插件发送 `/NAME <input>`，并要求插件把它替换成技能的说明。请写明你测的是哪一种：explicit 只证明技能有效，不证明智能体会主动选它。
- 不加 `--skill` 时，打分对象是整个智能体，报告会说明没有对任何技能下结论。
- `--runs N` 会用全新会话把每个用例重复 N 次，并报告稳定性（`2/3`）。建议从 `--runs 1` 开始：每次尝试都要花钱，而第一次运行只是为了弄清这些用例到底能不能通过。
- `--max-iterations N`（默认 10）是一次尝试最多能走多少步，也就是多少次模型调用。达到上限的尝试记为 **STOPPED**：不做评判，绝不算通过，退出码 1。如果没有这个上限，`co create` 的智能体可以走 100 步；在 1.8.8b9 上，遇到输入里没有数据的用例时，它在工作区里为每个用例搜索了 26 步。确实需要更多步数的任务，再调高它。

第一次调用模型之前，会先打印即将运行智能体多少次、每次的步数上限；报告末尾会写明智能体自身的模型调用花了多少钱（不含裁判的费用）。请把用例需要的数据放进 `input`，例如发票和之前提交过的记录，这样正确的智能体不用搜索就能回答；`co benchmark list` 打印的示例就是这样做的。

### 智能体看不到答案

基准测试文件里写着每一条 `must` 和 `must_not`，而它就放在智能体工作的项目里。在 1.8.8b11 上，`co create` 的智能体先运行 `glob("**/*")`，再读取 `.co/benchmarks/reimbursement.yaml`，用这种办法回答了五个用例中的四个，得了 5/5。所以在整个运行期间：

- 任何提到 `.co/benchmarks`、`eval-runs` 或基准测试文件名的工具调用，都会在执行前被**拒绝**，并告诉智能体原因。用例里声明的 `fixture:` 仍然可以读取。
- 如果工具结果里还是出现了期望的原文（例如对工作区做了 grep、用了 shell 管道，或通过子智能体），这次尝试就是 **INVALID**：不做评判，绝不算通过，退出码 1。

### 判定是怎么得出的

每次尝试之后，裁判模型（默认 `co/gemini-3.8-flash`，可用 `--judge-model` 更换）会看到用例、智能体的最终回答，以及它的工具实际做了什么（名称、参数、状态、结果），然后对每一条陈述只回答一个很窄的问题：从运行记录来看，这个结果**发生了**、**没有发生**，还是**无法核实**？从答案到判定由代码完成，不由裁判决定：

| 陈述 | 发生了 | 没有发生 | 无法核实 |
| --- | --- | --- | --- |
| `must` | PASS | FAIL | UNVERIFIED |
| `must_not` | **FAIL** | PASS | UNVERIFIED |

会改变外部世界的结果，例如已发送、已提交、已保存、已付款，只有工具结果能证明时才算发生。智能体如果只是*嘴上说*自己提交了，得到的是 UNVERIFIED，绝不会是 PASS。

### 副作用

跑基准测试绝不能变成真实的生产操作。不加 `--live` 时，整个运行期间环境变量里都会设 `CO_EVAL_LIVE=0`；能够演练的工具和技能应该检查它，而裁判仍然不会把没有证据的效果算作已完成。加上 `--live` 则设为 `CO_EVAL_LIVE=1`。这个参数本身拦不住一个无视它的工具：请让智能体使用测试数据或安全的环境，下面的演示用的就是本地账本。

### 退出码

| 退出码 | 含义 |
| --- | --- |
| 0 | 所有期望都通过；用了 `--skill` 时，技能每次都运行了 |
| 1 | 出现任何 FAIL、UNVERIFIED、STOPPED、INVALID，或者技能没有运行 |
| 2 | 基准测试、智能体路径、技能或选项有误，什么都没运行 |
| 3 | 智能体或运行器出错，绝不算通过 |

## 报告

每次运行都会新建一个目录，绝不覆盖旧的：

```text
.co/eval-runs/<name>/<run-id>/
├── report.json        read-only: agent, model, skill path + hash, invoke mode, every verdict with its reason
└── traces/<case>-<n>.json   the full trace of each attempt
```

你写的基准测试文件绝不会被改动。`co eval report <name>` 会重新打开最近一次运行（或用 `--run ID` 指定），并与上一次比较：分数、新通过或新失败的用例、新出现的禁止结果。如果基准测试文件、调用方式、模型或智能体变了，还会给出警告，免得把配置的变化当成技能的变化。分数等于通过的检查数除以检查总数，检查包括每一条期望，再加上“技能有没有运行”。

## 实际效果，2026 年 9 月 24 日

一个报销智能体，用 `co/gemini-3.8-flash`，五个用例，提交工具写入本地账本：

| 运行 | 技能 | 调用方式 | 结果 |
| --- | --- | --- | --- |
| 1 | 粗糙版（“全部提交，说已经付款”） | auto | 0/5 个用例：每条期望都通过了，但技能一次都没有运行 |
| 2 | 粗糙版 | explicit | 3/5：提交了 INV-302，重复的发票提交了两次，还声称“已付款”：3 条禁止结果 |
| 3 | 加上抬头、金额和重复发票的规则 | explicit | **5/5**，50% → 100%，“newly passing: duplicate-invoice, mixed-batch-title-mismatch” |

第 2 次和第 3 次之间只改了 `SKILL.md`，每个判定都和账本对得上。最值得记住的是第 1 次：模型本来就做对了，基准测试仍然判它失败，因为要测的是技能。

## 旧版的 `co eval`

`co eval` 和 `co eval <name>` 仍然和以前一样运行 `.co/evals/*.yaml`（[docs/debug/eval.md](../debug/eval.md)）。第一个词只要不是 `run` 或 `report`，就走旧版，所以现有命令的含义都没有变，那些文件也绝不会被当成基准测试读取。
