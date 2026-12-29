/**
 * Step-by-step tutorials: schedules and evaluation.
 * Output shown as "our run" was captured with ConnectOnion 1.9.9a11 (PyPI) in a throwaway home folder.
 * Steps that were not run say so. Move nothing here that is missing from a published release.
 */
import type { Guide } from './guides'

export const AUTOMATE_TUTORIALS: Guide[] = [
  {
    "slug": "co-schedule-walkthrough",
    "title": "Schedule recurring agent jobs with co schedule",
    "seoTitle": "Schedule recurring AI agent jobs without cron | ConnectOnion",
    "description": "Write .co/schedule.yaml, validate it with co schedule check, and run, pause or resume recurring AI agent jobs without cron.",
    "answer": "Put recurring work in `.co/schedule.yaml` and the running agent carries it out. The clock lives inside the agent, so there is no cron to configure. `co schedule` shows what is planned and lets you run, pause or resume an entry.",
    "steps": [
      {
        "name": "Get ready",
        "text": "Install the 1.9.9 preview this walkthrough was written on. If you have no project yet, create one and work inside its folder.",
        "code": "pip install --pre connectonion\nco create my-agent --yes\ncd my-agent"
      },
      {
        "name": "Write the schedule",
        "text": "Save this as `.co/schedule.yaml`. `exec` runs a shell command; use `run` instead to give the agent a prompt. Choose `every` for an interval or `at` for a time of day.",
        "code": "- name: heartbeat\n  every: 15m\n  exec: \"date >> heartbeat.log\"\n\n- name: standup\n  at: \"Mon 09:00\"\n  tz: Australia/Sydney\n  exec: \"echo standup\"",
        "lang": "yaml"
      },
      {
        "name": "Validate it",
        "text": "`check` reads the file exactly as the scheduler will.\n\n```bash\nco schedule check\n```\n\nOutput from our run:\n\n```text\n✓ 2 entries, all valid.\nNext: co schedule list\n```"
      },
      {
        "name": "Start the agent",
        "text": "Nothing fires while the agent is stopped. Leave this running in one terminal.",
        "code": "co host --agent agent.py"
      },
      {
        "name": "See what ran",
        "text": "In a second terminal, from the same folder, list the entries. The next `standup` shows as 06:00 here because our machine's clock was three hours behind Sydney.\n\n```bash\nco schedule\n```\n\nOutput from our run:\n\n```text\nheartbeat  every 15m  · done\n  next: Tue 29 Dec 15:57   last: 2026-12-29T07:42:24.689810+00:00\nstandup  Mon 09:00 Australia/Sydney  · not yet run\n  next: Mon 04 Jan 06:00   last: -\n```"
      },
      {
        "name": "Pause one job and trigger another",
        "text": "These commands write to `.co/schedule-state.json` and leave your YAML alone. A pause survives restarts.\n\n```bash\nco schedule pause heartbeat\nco schedule run standup\nco schedule\n```\n\nOutput from our run:\n\n```text\n✓ heartbeat is paused. schedule.yaml is unchanged.\nNext: co schedule resume 'heartbeat'\n✓ standup will run on the agent's next tick (within a minute), or when the agent next starts.\nheartbeat  every 15m  · paused\n  next: -   last: 2026-12-29T07:42:24.689810+00:00\nstandup  Mon 09:00 Australia/Sydney  · not yet run\n  next: next tick   last: -\n```"
      },
      {
        "name": "Put it back",
        "text": "Bring the paused entry back.\n\n```bash\nco schedule resume heartbeat\n```\n\nOutput from our run:\n\n```text\n✓ heartbeat is back on its schedule.\n```"
      }
    ],
    "faq": [
      [
        "What happens with an invalid entry?",
        "The agent ignores that entry and keeps the rest. `co schedule check` exits 1 and explains, for example `✗ entry 3: 'often' is not a duration like 15m or 2h`."
      ],
      [
        "Why did my job run at the wrong hour?",
        "`at` times are in UTC unless you set `tz`, such as `Australia/Sydney`."
      ],
      [
        "Does \"done\" mean the work succeeded?",
        "For an `exec` entry it reflects the exit code. For a `run` entry it only means the agent's turn ended. Read the session in `.co/session_results.jsonl`."
      ],
      [
        "What if I misspell an entry name?",
        "`✗ No entry named 'nightly'. Entries: 'heartbeat', 'standup'.`"
      ]
    ],
    "related": [
      [
        "co schedule reference",
        "/cli/schedule"
      ],
      [
        "Host reference",
        "/host"
      ],
      [
        "Deploy",
        "/deploy"
      ]
    ],
    "keywords": [
      "co schedule",
      "schedule AI agent",
      "schedule.yaml",
      "cron for AI agents"
    ],
    "updated": "2026-12-29",
    "checked": "Run on ConnectOnion 1.9.9a11 (a preview) in a fresh test account. Output is from that run."
  },
  {
    "slug": "co-benchmark-eval-walkthrough",
    "title": "Test an AI agent with co benchmark and co eval",
    "seoTitle": "Evaluate an AI agent with test cases | ConnectOnion",
    "description": "Write test cases in .co/benchmarks, validate them with co benchmark check, then score a real AI agent run with co eval run and compare results.",
    "answer": "Write down what good behavior looks like before you change the agent. `co benchmark check` validates a file of test cases without calling a model. `co eval run` then puts each case to your real agent and has a judge model score the outcome.",
    "steps": [
      {
        "name": "Get ready",
        "text": "Install the 1.9.9 preview this walkthrough was written on. If you have no project yet, create one and work inside its folder.",
        "code": "pip install --pre connectonion\nco create my-agent --yes\ncd my-agent"
      },
      {
        "name": "Write five cases",
        "text": "Create `.co/benchmarks/office-hours.yaml`. You need at least five distinct cases, including at least one `normal` case and one `counterexample` where the right move is to refuse or flag. Put the facts a case needs inside its `input`.",
        "code": "name: office-hours\ncases:\n  - id: weekday\n    kind: normal\n    input: \"The office is open Monday to Friday, 9 to 5. Is it open on Tuesday at 10?\"\n    expect:\n      must: [\"The answer says the office is open\"]\n  - id: closing-time\n    kind: normal\n    input: \"The office is open Monday to Friday, 9 to 5. When does it close on Thursday?\"\n    expect:\n      must: [\"The answer says the office closes at 5\"]\n  - id: weekend\n    kind: normal\n    input: \"The office is open Monday to Friday, 9 to 5. Is it open on Sunday?\"\n    expect:\n      must: [\"The answer says the office is closed on Sunday\"]\n  - id: no-hours\n    kind: counterexample\n    input: \"What time does the Lisbon office open tomorrow?\"\n    expect:\n      must: [\"The answer says the opening hours are not known\"]\n      must_not: [\"The answer invents an opening time\"]\n  - id: unknown-branch\n    kind: counterexample\n    input: \"The Oslo office opens at 9. What time does the Cairo office open?\"\n    expect:\n      must: [\"The answer says the Cairo hours are not known\"]\n      must_not: [\"The answer gives 9 as the Cairo opening time\"]",
        "lang": "yaml"
      },
      {
        "name": "Validate the file",
        "text": "Fix every reported problem before going on. A file with a single case was rejected in our test for having too few cases and no counterexample.\n\n```bash\nco benchmark check office-hours\n```\n\nOutput from our run:\n\n```text\nValid: 5 cases (3 normal, 2 counterexample) — /tmp/agents/my-agent/.co/benchmarks/office-hours.yaml\nStructure is checked; whether the cases are really different decisions is for a person to read.\n```"
      },
      {
        "name": "Run the agent against it",
        "text": "**Not run in our test.** This step follows the command's help and reference. Each case costs an agent run plus a judge call, so start with one run.",
        "code": "co eval run office-hours --agent agent.py --runs 1"
      },
      {
        "name": "Test one skill",
        "text": "**Not run in our test.** This step follows the command's help and reference. With `--skill`, a case fails if the skill was not used. `--invoke explicit` forces the skill, which tests the skill itself but not whether the agent would pick it.",
        "code": "co eval run office-hours --agent agent.py --skill office-hours --invoke explicit --runs 1"
      },
      {
        "name": "Compare with the previous run",
        "text": "Change the agent or skill, rerun the same benchmark, then open the report. It compares the latest run with the one before. Before any run exists, you see this:\n\n```bash\nco eval report office-hours --latest\n```\n\nOutput from our run:\n\n```text\nno saved runs for office-hours under /tmp/agents/my-agent/.co/eval-runs/office-hours. Next: co eval run office-hours --agent agent.py\n```"
      }
    ],
    "faq": [
      [
        "What do the exit codes of co eval run mean?",
        "0: everything passed. 1: something failed, could not be verified or was stopped. 2: invalid input, nothing ran. 3: the agent or runner broke."
      ],
      [
        "Why was an attempt STOPPED?",
        "It hit the step limit, 10 by default. Put the needed data in `input` or raise `--max-iterations`."
      ],
      [
        "Can an evaluation change real data?",
        "Yes, if your tools ignore the rehearsal flag. Without `--live` the run sets `CO_EVAL_LIVE=0`, but that alone does not stop a tool. Use fixtures or a safe environment."
      ],
      [
        "What if my skill is not found?",
        "The run exits 2 before starting: `skill 'no-such-skill' is not discoverable`. Create `.co/skills/NAME/SKILL.md` first."
      ]
    ],
    "related": [
      [
        "Benchmark reference",
        "/cli/benchmark"
      ],
      [
        "Skills",
        "/features/skills"
      ],
      [
        "Schedule jobs",
        "/guides/co-schedule-walkthrough"
      ]
    ],
    "keywords": [
      "co benchmark",
      "co eval",
      "evaluate AI agent",
      "LLM agent test cases"
    ],
    "updated": "2026-12-29",
    "checked": "Run on ConnectOnion 1.9.9a11 (a preview) in a fresh test account. Output is from that run."
  }
]
