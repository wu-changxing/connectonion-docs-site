---
title: "co schedule：给 AI 智能体设定时任务 | ConnectOnion"
description: "在 .co/schedule.yaml 里写好定时任务，再用 co schedule 查看、检查、立即运行、暂停和恢复。"
heading: "定时任务：`.co/schedule.yaml` 与 `co schedule`"
source: "ac0cc05dafaf"
anchors: ["quick-start","entry-fields","how-it-runs","seeing-and-controlling-it-co-schedule","where-results-go"]
---

智能体可以按自己的时间表工作：每周一 9 点出一份报告，每 15 分钟同步一次。你把时间表写在 `.co/schedule.yaml` 里；托管运行的智能体（调用 `host(...)` 的脚本，可以在本地，也可以用 `co deploy` 部署）负责执行；`co schedule` 用来查看，也可以运行、暂停或恢复某一项。

时钟就在智能体进程里面，所以在 macOS、Windows 和 Linux 上都一样，不用设置 cron 或 systemd（#521）。

## 快速开始

```yaml
# .co/schedule.yaml
- name: morning report
  at: "Mon 09:00"
  tz: Australia/Sydney
  run: "Summarise last week's orders and email the team"

- name: sync
  every: 15m
  exec: "python scripts/sync.py"
```

```bash
co schedule check        # does the scheduler read it the way you meant?
co schedule              # what runs next, what ran last, how it went
```

启动托管运行的智能体（脚本里调用了 `host(...)` 就用 `python agent.py`，或用 `co deploy`），之后这些任务就会按时运行。

## 每一项的字段

| 字段 | 含义 |
| --- | --- |
| `name` | 显示和指定这一项时用的名称（`co schedule run <name>`）。默认是 `run` 或 `exec` 的文字。必须唯一。 |
| `run` | 一条提示词。它作为智能体的一轮对话运行，走的路径和别人发给智能体的消息一样，并像其他会话一样写入 `.co/session_results.jsonl`。 |
| `exec` | 一条 shell 命令，在项目目录里运行。按退出码记录，失败时保留 stderr 的末尾。结果必须确定的工作请用它：模型说“我运行了脚本”，不能证明脚本真的运行了（#709）。最多运行 10 分钟；超时后，这条命令和它启动的所有进程都会被终止，这次运行记为 `failed`。 |
| `every` | 间隔：`30s`、`15m`、`2h`、`1d`。必须大于零。 |
| `at` | 时间：`"09:00"`（每天）或 `"Mon 09:00"`（每周）。 |
| `tz` | `at` 使用的 IANA 时区，例如 `Australia/Sydney`。默认是 UTC。 |

每一项都必须在 `run` 和 `exec` 里选且只选一个，在 `every` 和 `at` 里也选一个。

## 运行方式

- **每分钟检查一次**：智能体每分钟找出到期的任务，在 `.co/schedule-state.json` 里把每一项标为 `running`，并各自作为独立的任务运行。慢的任务不会拖延其他任务；已经领取的任务，即使那次检查自己的收尾工作失败，也会启动。
- **同一时间只有一份**：再次到期时如果还在运行，就会跳过，日志里会写明。如果每次都超时未完，说明间隔设得不对。
- **补跑，但只补一次**：智能体停机期间错过的运行，会在下一次检查时补上；不管错过多少次，都只补一次。新加的 `at` 任务，不会补跑它存在之前的时间点。
- **每个集群只有一个调度者**：使用 `--workers N` 时，每次检查只由一个 worker 领取，所以同一项不会启动 N 次。
- **修改立即生效**：每次检查都会重新读取文件。智能体在运行中写进 `schedule.yaml` 的任务，不用重启就会开始。
- **有误的任务会被忽略，不影响整体**：启动时和 `co schedule check` 都会报告它，其他任务照常运行。

## 查看和控制：`co schedule`

| 命令 | 作用 | 写入 |
| --- | --- | --- |
| `co schedule` / `co schedule list` | 每一项的频率、下次运行、上次运行、状态、失败原因、会话 ID、是否暂停。脚本用 `--json`。 | 无 |
| `co schedule check` | 按调度程序读取的方式校验 `schedule.yaml`；以退出码 1 退出并列出每个被忽略的任务 | 无 |
| `co schedule run <name>` | 在下一次检查时运行这一项，即使它已暂停或还没到期；如果它正在运行，就在那次运行结束后的第一次检查时运行 | 调度状态 |
| `co schedule pause <name>` | 不再触发这一项 | 调度状态 |
| `co schedule resume <name>` | 恢复按时间表运行 | 调度状态 |

`run`、`pause` 和 `resume` 写入的是 `.co/schedule-state.json`，从不改动 `schedule.yaml`。状态文件属于智能体所在的那台机器，部署时不会覆盖它，所以暂停状态在重启和部署之后仍然有效。正在运行的智能体会在下一次检查时照此执行，最多一分钟。请在智能体运行的那台机器上、它的项目目录里运行这些命令。

智能体的主页在 **Scheduled** 部分显示同样的状态：正在运行、已暂停、上次运行的时间，以及某次运行失败的原因。

## 结果在哪里

| 文件 | 内容 |
| --- | --- |
| `.co/schedule-state.json` | 每一项的上次运行、状态（`running`、`done`、`failed`）、失败原因、会话 ID、`paused` |
| `.co/session_results.jsonl` | 每个 `run` 任务的完整会话：提示词、对话记录、结果、耗时。通过 HTTP 时，`GET /sessions` 只向智能体的管理员显示这些内容：没有人为它们签名，所以它们属于智能体。 |

`done` 表示这一轮已经返回，不代表工作成功：模型回答 "I could not reach the drive" 也算返回。请查看会话；如果成功与否是命令能够报告的事实，就用 `exec`。

如果智能体在某一项运行期间停止，下次启动时会把那次运行记为 `failed`，原因是 "the agent stopped during this run"。
