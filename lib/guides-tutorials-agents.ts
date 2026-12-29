/**
 * Step-by-step tutorials: hosting, trust and agent-to-agent.
 * Output shown as "our run" was captured with ConnectOnion 1.9.9a11 (PyPI) in a throwaway home folder.
 * Steps that were not run say so. Move nothing here that is missing from a published release.
 */
import type { Guide } from './guides'

export const AGENTS_TUTORIALS: Guide[] = [
  {
    "slug": "co-host-run-agent",
    "title": "Host an agent with co host",
    "seoTitle": "Host an AI agent locally with co host | ConnectOnion",
    "description": "co host --agent agent.py serves your AI agent over HTTP and WebSocket. co host --background runs it as a launchd or systemd service.",
    "answer": "The Host is the process that serves your agent, its schedule and its chat channels on one port. `co host --agent agent.py` serves your own agent file, `co host --serve` serves the built-in agent in the foreground, and `co host --background` installs it as a service. A bare `co host` usually only reports status.",
    "steps": [
      {
        "name": "Get ready",
        "text": "Install the 1.9.9 preview this walkthrough was written on. If you have no project yet, create one and work inside its folder.",
        "code": "pip install --pre connectonion\nco create my-agent --yes\ncd my-agent"
      },
      {
        "name": "Serve your agent file",
        "text": "Leave this running. The addresses and ports are set in `.co/host.yaml`.\n\n```bash\nco host --agent agent.py\n```\n\nPart of our output. We had changed the port to 18431 and turned the relay off with `relay_url: \"\"`:\n\n```text\n[host] ───────────────────────────────────\n       http://localhost:18431\n       POST /input · WS /ws · GET /docs\n\n       0xb5a4ef75554625c7341f97d27ffb6aa7654ada0c1bea30b2df4e0f28c8677c90\n       no relay\n\n       config: /tmp/agents/my-agent/.co/host.yaml\n       logs: /tmp/agents/my-agent/.co/logs\n```"
      },
      {
        "name": "Confirm it answers",
        "text": "From a second terminal, ask for `/info`. It returns the name, address, model, trust level and version as JSON. Use your own port; the default is 8000.\n\n```bash\ncurl -s http://localhost:18431/info\n```\n\nA few fields we picked out of that response with Python:\n\n```text\n{'name': 'my-agent', 'model': 'co/gemini-3.6-flash', 'trust': 'careful', 'version': '1.9.9a11'}\n```"
      },
      {
        "name": "Choose which model answers",
        "text": "With `co host --serve`, one `model:` line in `.co/host.yaml` picks native `codex`, `claude-code` or `antigravity` on the account you are signed in to, or a managed model. **We did not run this step**; it is described from the command's help and source.",
        "code": "model: claude-code",
        "lang": "yaml"
      },
      {
        "name": "Keep it running in the background",
        "text": "`--background` installs a launchd service on macOS or a systemd user service on Linux. `--stop` stops and disables it, and `--uninstall` removes the service but keeps your files. Our test machine had no systemd user session, so this is what `--status` printed there.\n\n```bash\nco host --status\n```\n\nOutput from our run:\n\n```text\nA background Host needs a systemd user session, and systemctl --user is not reachable here (a\ncontainer, CI, or SSH without linger). Next: co host --serve, to run it in this terminal\n```"
      }
    ],
    "faq": [
      [
        "Why does co host say \"Not serving this project\"?",
        "Since 1.9.7 a bare `co host` reports status. In a project folder with no `agent.py` and no running Host it exits 1 and tells you to use `co host --serve`. In our test, a project that did have `agent.py` still started serving."
      ],
      [
        "What if the port is already in use?",
        "The Host stops and suggests another port. Pass `--port` for one run or edit `port:` in `.co/host.yaml`."
      ],
      [
        "Why use --agent instead of python agent.py?",
        "`--agent` runs the file with the same Python that `co` uses. On machines where `co` has its own environment, the system Python cannot import `connectonion`."
      ],
      [
        "Can other people read my REM notebook through the Host?",
        "No, REM is served to you only. Set `rem: false` in `.co/host.yaml` to leave it out."
      ]
    ],
    "related": [
      [
        "Decide who may call it",
        "/guides/co-trust-access"
      ],
      [
        "Deploy to a server",
        "/guides/co-deploy-own-server"
      ],
      [
        "Host reference",
        "/host"
      ],
      [
        "co schedule",
        "/cli/schedule"
      ]
    ],
    "keywords": [
      "co host",
      "host AI agent",
      "agent systemd service",
      "host.yaml"
    ],
    "updated": "2026-12-29",
    "checked": "Run on ConnectOnion 1.9.9a11 (a preview) in a fresh test account. Output is from that run."
  },
  {
    "slug": "co-deploy-own-server",
    "title": "Deploy an agent to your own server with co deploy",
    "seoTitle": "Deploy an AI agent to your own server | ConnectOnion",
    "description": "Register a Linux server with co server add, check it with co server check, and deploy your AI agent over SSH and rsync with co deploy --to.",
    "answer": "`co deploy --to prod` ships the project in the current folder to a server you own. Register that server once with `co server add`. ConnectOnion Cloud hosting is retired, so there is no managed place to deploy to.",
    "steps": [
      {
        "name": "Get ready",
        "text": "Install the 1.9.9 preview this walkthrough was written on. If you have no project yet, create one and work inside its folder.",
        "code": "pip install --pre connectonion\nco create my-agent --yes\ncd my-agent"
      },
      {
        "name": "See what happens without a target",
        "text": "Without `--to` the command stops and shows the two steps you need.\n\n```bash\nco deploy\n```\n\nOutput from our run:\n\n```text\nConnectOnion Cloud is retired: we no longer host agents. Deploy to your own server instead.\n  1. Add your server:  co server add prod --ssh you@your-server\n  2. Deploy to it:     co deploy --to prod\nNext: co server add prod --ssh you@your-server\n```"
      },
      {
        "name": "Register the server",
        "text": "`co` stores only a name and an SSH target in `~/.co/servers.yaml` and relies on your own SSH setup. The address here is a documentation example. **We did not run this step**; it is described from the command's help and source.",
        "code": "co server add prod --ssh ubuntu@203.0.113.10\nco server ls"
      },
      {
        "name": "Check the server before deploying",
        "text": "The preflight looks for Ubuntu 24.04, Python 3.11 or newer, systemd and enough disk, and names whatever is missing. **We did not run this step**; it is described from the command's help and source.",
        "code": "co server check prod"
      },
      {
        "name": "Deploy and read the logs",
        "text": "The code is copied with `rsync` into `/srv/NAME/` and runs as a systemd service. Paths in your root `.gitignore` are kept on the server between deploys. **We did not run this step**; it is described from the command's help and source.",
        "code": "co deploy --to prod\nco server ssh prod 'journalctl -u my-agent -f'"
      }
    ],
    "faq": [
      [
        "Why does deploy fail with \"No rsync binary found on PATH\"?",
        "Deploys use your local `rsync`. We saw this error on a machine without it. Install `rsync` and try again."
      ],
      [
        "Will a deploy overwrite the server's blocklist?",
        "Not by default. Add `--push-trust-lists` only when you want your local whitelist and blocklist to replace the server's."
      ],
      [
        "How do I hand an agent to someone else?",
        "Deploy with `--own-identity` so the agent creates its own identity instead of deriving one from your recovery phrase."
      ],
      [
        "I don't have a server. Can co create one?",
        "`co server new prod` rents one, paid from your credits, and shows the price before creating it."
      ]
    ],
    "related": [
      [
        "Deploy guide",
        "/deploy"
      ],
      [
        "co server reference",
        "/cli/server"
      ],
      [
        "Host locally first",
        "/guides/co-host-run-agent"
      ]
    ],
    "keywords": [
      "co deploy",
      "deploy AI agent to server",
      "co server",
      "self-host AI agent"
    ],
    "updated": "2026-12-29",
    "checked": "Commands checked against ConnectOnion 1.9.9a11. Only the local errors shown here were run; we had no server to deploy to."
  },
  {
    "slug": "co-trust-access",
    "title": "Control who can call your agent with co trust",
    "seoTitle": "Control AI agent access with co trust | ConnectOnion",
    "description": "Use co trust add, block and remove to control which agents can call yours. contacts, whitelist and blocklist live in the project's .co folder.",
    "answer": "Every other agent starts as a stranger. `co trust add` makes one a contact, `co trust block` shuts it out, and `co trust level` tells you where it stands. With `trust: careful` in `.co/host.yaml` contacts and whitelisted agents get in; with `strict` only the whitelist does.",
    "steps": [
      {
        "name": "Get ready",
        "text": "Install the 1.9.9 preview this walkthrough was written on. If you have no project yet, create one and work inside its folder.",
        "code": "pip install --pre connectonion\nco create my-agent --yes\ncd my-agent"
      },
      {
        "name": "Check a stranger's level",
        "text": "Run these inside the project whose agent you are protecting. Replace the address in these examples with the other agent's full address.\n\n```bash\nco trust level 0x93ab3cff82677a40187e91933e8c807539501b2b876a8adaa6d97ec533f8c470\n```\n\nThe first line of our output:\n\n```text\n0x93ab3cff82677a40187e91933e8c807539501b2b876a8adaa6d97ec533f8c470: stranger\n```"
      },
      {
        "name": "Let that agent in",
        "text": "`add` puts the address in contacts. For an agent on `strict`, add `--whitelist`.\n\n```bash\nco trust add 0x93ab3cff82677a40187e91933e8c807539501b2b876a8adaa6d97ec533f8c470\nco trust list\n```\n\nOutput from our run:\n\n```text\n✓ 0x93ab3cff82677a40187e91933e8c807539501b2b876a8adaa6d97ec533f8c470 promoted to contact.\n\nUpdated: /tmp/agents/my-agent/.co/contacts.txt\n\nAdmins\n   1  0xb5a4ef75554625c7341f97d27ffb6aa7654ada0c1bea30b2df4e0f28c8677c90 (self)\n\nWhitelist (full trust)\n  Empty\n\nContacts (invite, payment, or added by you)\n   2  0x93ab3cff82677a40187e91933e8c807539501b2b876a8adaa6d97ec533f8c470\n\nBlocklist (denied access)\n  Empty\n\nLists stored in: /tmp/agents/my-agent/.co\n```"
      },
      {
        "name": "Block it",
        "text": "A reason helps later, because it is kept in the [approvals record](/guides/co-approvals-audit-log). Use `block` rather than `remove` when you need to deny access: under an open policy, removing someone still leaves them able to call.\n\n```bash\nco trust block 0x93ab3cff82677a40187e91933e8c807539501b2b876a8adaa6d97ec533f8c470 --reason \"too many requests\"\nco trust unblock 0x93ab3cff82677a40187e91933e8c807539501b2b876a8adaa6d97ec533f8c470\n```\n\nOutput from our run:\n\n```text\n✓ 0x93ab3cff82677a40187e91933e8c807539501b2b876a8adaa6d97ec533f8c470 blocked. Reason: too many requests\n\nUpdated: /tmp/agents/my-agent/.co/blocklist.txt\n\n✓ 0x93ab3cff82677a40187e91933e8c807539501b2b876a8adaa6d97ec533f8c470 unblocked.\n\nUpdated: /tmp/agents/my-agent/.co/blocklist.txt\n```"
      },
      {
        "name": "Test a decision before it matters",
        "text": "`co trust ask` exists in the 1.9.9 preview. It shows how the Trust Agent would answer a question, without acting on it. The exit code is 0 for yes, 1 for no and 3 when you would be asked. Your own policies are consulted only after you set `trust_model:` in `.co/host.yaml`.\n\n```bash\nco trust ask \"May I renew the domain for $18?\"\n```\n\nOur output (exit code 3):\n\n```text\nask  always the owner's to answer: it is about money\n```"
      }
    ],
    "faq": [
      [
        "Why is my address rejected?",
        "The address must be `0x` followed by all 64 hex digits. A shortened one such as `0xabc` exits 2 with `An address is 0x followed by 64 hex digits`."
      ],
      [
        "How do I manage a different agent's lists?",
        "Add `--co-dir DIR` to any subcommand, or `--global` for `~/.co`, which `co ai` and `co handoff` use. Passing both is an error."
      ],
      [
        "What does co trust admin add do?",
        "It lets that address command your agent. Grant it only to identities you control, and revoke it with `co trust admin remove`."
      ],
      [
        "Does blocking stop work that is already running?",
        "It prevents new calls. Running work is asked to stop, and anything already done outside the agent stays done."
      ]
    ],
    "related": [
      [
        "Audit what your agent did",
        "/guides/co-approvals-audit-log"
      ],
      [
        "Trust levels",
        "/features/trust"
      ],
      [
        "co call",
        "/cli/call"
      ]
    ],
    "keywords": [
      "co trust",
      "AI agent access control",
      "agent whitelist",
      "block agent"
    ],
    "updated": "2026-12-29",
    "checked": "Run on ConnectOnion 1.9.9a11 (a preview) in a fresh test account. Output is from that run."
  },
  {
    "slug": "co-approvals-audit-log",
    "title": "See what your agent did with co approvals",
    "seoTitle": "Audit what your AI agent did with co approvals | ConnectOnion",
    "description": "co approvals reads your AI agent's audit log: tool calls, remote commands and trust changes, filtered by requester or by sensitive class like money.",
    "answer": "`co approvals` prints the record of what your agent did or declined, and for whom. It reads `.co/approvals.jsonl` and shows the newest 50 entries. The command is read-only.",
    "steps": [
      {
        "name": "Get ready",
        "text": "Install the 1.9.9 preview this walkthrough was written on. If you have no project yet, create one and work inside its folder.",
        "code": "pip install --pre connectonion\nco create my-agent --yes\ncd my-agent"
      },
      {
        "name": "Create something to audit",
        "text": "An empty project has no record. Changing a trust list writes an entry, so add a contact and then block it with a reason.",
        "code": "co trust add 0x93ab3cff82677a40187e91933e8c807539501b2b876a8adaa6d97ec533f8c470\nco trust block 0x93ab3cff82677a40187e91933e8c807539501b2b876a8adaa6d97ec533f8c470 --reason \"too many requests\""
      },
      {
        "name": "Read the record",
        "text": "The first line is the file that was read. Each entry shows the time in UTC, the kind of event, who asked and what happened.\n\n```bash\nco approvals\n```\n\nOutput from our run:\n\n```text\n/tmp/agents/my-agent/.co/approvals.jsonl\n✓ 2026-12-29T07:41:13Z trust local  add to contacts\n✓ 2026-12-29T07:41:15Z trust local  add to blocklist  too many requests\n```"
      },
      {
        "name": "Find one requester's entries",
        "text": "`--who` takes an address, an email or a chat sender such as `feishu:ou_123`. For trust changes it also matches the address the change was about. `--json` includes every field.\n\n```bash\nco approvals --who 0x93ab3cff82677a40187e91933e8c807539501b2b876a8adaa6d97ec533f8c470 -n 1 --json\n```\n\nOutput from our run:\n\n```text\n[\n  {\n    \"v\": 1,\n    \"ts\": \"2026-12-29T07:41:15Z\",\n    \"path\": \"trust\",\n    \"subject\": \"key:0x93ab3cff82677a40187e91933e8c807539501b2b876a8adaa6d97ec533f8c470\",\n    \"tool\": \"add to blocklist\",\n    \"decision\": \"done\",\n    \"reason\": \"too many requests\",\n    \"who\": \"local\"\n  }\n]\n```"
      },
      {
        "name": "Look for sensitive actions",
        "text": "`--class` narrows the record to `credentials`, `authority`, `money`, `irreversible` or `as_owner`. On our test project there were none about money.\n\n```bash\nco approvals --class money\n```\n\nOutput from our run:\n\n```text\nNothing recorded in /tmp/agents/my-agent/.co/approvals.jsonl.\n```"
      }
    ],
    "faq": [
      [
        "What counts as a sensitive action?",
        "Examples: reading keys (`credentials`), changing trust lists (`authority`), `co transfer` (`money`), `rm` (`irreversible`) and sending from your personal Gmail or Outlook (`as_owner`). If someone other than the owner asks for one and nobody is connected to approve, it is declined and recorded."
      ],
      [
        "Are secrets written to the log?",
        "Common token formats and values assigned to names containing KEY, TOKEN, SECRET or PASSWORD are replaced with `***`. Arguments are cut at 300 characters."
      ],
      [
        "Does the log contain results?",
        "No. It says what ran, for whom and whether it was allowed. Results stay in the session."
      ],
      [
        "How do I see entries from co ai?",
        "`co ai` records in `~/.co`. `co approvals` reads the project's record, or the one in `~/.co` when the project has none."
      ],
      [
        "How do I cut off a requester I found here?",
        "Use `co trust block ADDRESS`. The [access tutorial](/guides/co-trust-access) walks through it."
      ]
    ],
    "related": [
      [
        "Control access",
        "/guides/co-trust-access"
      ],
      [
        "Permissions",
        "/features/permissions"
      ],
      [
        "Logging",
        "/logging"
      ]
    ],
    "keywords": [
      "co approvals",
      "AI agent audit log",
      "agent activity log",
      "approvals.jsonl"
    ],
    "updated": "2026-12-29",
    "checked": "Run on ConnectOnion 1.9.9a11 (a preview) in a fresh test account. Output is from that run."
  },
  {
    "slug": "co-send-receive-files",
    "title": "Send files between agents with co send and co receive",
    "seoTitle": "Send files between AI agents with co send | ConnectOnion",
    "description": "co send transfers files or folders to another AI agent with sha256 checks and resume. co receive collects them into .co/inbox/files.",
    "answer": "`co send ADDRESS PATH` sends a file or folder to another agent. Every file is checked against its sha256, an interrupted send resumes, and nothing on the receiving side is overwritten. On the other machine `co receive` collects waiting files and lists what arrived.",
    "steps": [
      {
        "name": "Get ready",
        "text": "Install the 1.9.9 preview this walkthrough was written on. If you have no project yet, create one and work inside its folder.",
        "code": "pip install --pre connectonion\nco create my-agent --yes\ncd my-agent"
      },
      {
        "name": "On the receiver: trust the sender",
        "text": "Only a contact, a whitelisted address or an admin may send, even if the receiving agent is otherwise open. Run this in the receiving agent's folder with the sender's address. **Not run in our test.** This step follows the command's help and reference.",
        "code": "co trust add SENDER_ADDRESS"
      },
      {
        "name": "On the sender: send the file",
        "text": "Files go directly when the receiver's Host is running and reachable. Otherwise a file of up to 10 MB waits on the server for 7 days, encrypted so only the receiver can open it. Larger files need a direct connection. **Not run in our test.** This step follows the command's help and reference.",
        "code": "co send RECEIVER_ADDRESS ./notes.pdf\nco send RECEIVER_ADDRESS ./footage"
      },
      {
        "name": "On the receiver: collect it",
        "text": "Run this in the folder where the receiving agent lives. Files land in `.co/inbox/files/DATE/`. `--json` gives a machine-readable list.\n\n```bash\nco receive\n```\n\nOur output on a project that had received nothing:\n\n```text\nNothing received yet. Files other agents send land in /tmp/agents/my-agent/.co/inbox/files/\n```"
      },
      {
        "name": "Resume an interrupted send",
        "text": "Run exactly the same command again. The receiver answers with how much it already has. If the file changed in between, it counts as a new file. **Not run in our test.** This step follows the command's help and reference.",
        "code": "co send RECEIVER_ADDRESS ./footage"
      }
    ],
    "faq": [
      [
        "What if the path is wrong?",
        "The command stops before sending anything: `co send: missing.txt: no such file or folder`"
      ],
      [
        "What happens when two files have the same name?",
        "The second gets a numbered name, such as `notes-1.pdf`."
      ],
      [
        "Can the server read files that wait there?",
        "According to the reference, contents, name and checksum are all encrypted to the receiver. The server sees addresses and sizes."
      ],
      [
        "Why was my file refused by the receiver?",
        "Check with `co trust level` on the receiver that you are a contact or on its whitelist. A receiver also refuses a file that would leave less than 1 GB of disk free."
      ]
    ],
    "related": [
      [
        "Control access",
        "/guides/co-trust-access"
      ],
      [
        "co call",
        "/cli/call"
      ],
      [
        "Host an agent",
        "/guides/co-host-run-agent"
      ]
    ],
    "keywords": [
      "co send",
      "co receive",
      "send files between AI agents",
      "agent file transfer"
    ],
    "updated": "2026-12-29",
    "checked": "Checked against ConnectOnion 1.9.9a11. Only the empty inbox and the error shown here were run."
  },
  {
    "slug": "co-announce-sub-skills",
    "title": "Publish and follow agent skills with co announce and co sub",
    "seoTitle": "Share AI agent skills with co announce and co sub | ConnectOnion",
    "description": "Publish your AI agent skills with co announce after a --dry-run preview, and install another publisher's signed skills with co sub sync.",
    "answer": "`co announce` publishes your profile and chosen skills so others can find them. `co sub sync ADDRESS` is the other half: it downloads a publisher's skills onto your machine and copies them into Claude Code, Codex and other coding agents you have installed.",
    "steps": [
      {
        "name": "Install the preview",
        "text": "This walkthrough uses the 1.9.9 preview of ConnectOnion, so install it with `--pre` and check the version with `co --version`.",
        "code": "pip install --pre connectonion"
      },
      {
        "name": "Name your profile",
        "text": "`~/.co/agent.json` holds the profile. `co setup` fills in its name and bio.\n\n```bash\nco setup --name writing-tools --bio \"Tools for writing\" --no-skills\n```\n\nExcerpts from our output:\n\n```text\n✓ Local profile: /tmp/cohome/.co/agent.json (updated)\n...\nLocal setup complete. Review the profile before publishing.\n```"
      },
      {
        "name": "Add a skill to the profile",
        "text": "Put skills in `~/.co/skills/NAME/SKILL.md` and list them with `co skills manifest`. Each new entry starts as `\"publish\": false`. Open `~/.co/agent.json` and change it to `true` only for skills whose full text and companion files you want public.\n\n```bash\nco skills manifest\n```\n\nThe first line of our output, with one sample skill:\n\n```text\n✓ Merged 1 skill(s) into /tmp/cohome/.co/agent.json\n```"
      },
      {
        "name": "Preview before publishing",
        "text": "`--dry-run` prints the signed message and sends nothing. Read the skill bodies carefully.\n\n```bash\nco announce --dry-run\n```\n\nThe summary from our run:\n\n```text\nAnnouncing 0xb5a4ef75554625c7341f97d27ffb6aa7654ada0c1bea30b2df4e0f28c8677c90 →\nwss://oo.openonion.ai\n  alias:  writing-tools\n  revision: 1798530359059078404\n  skills: 1 listed, 1 with public body (tighten)\n```"
      },
      {
        "name": "Publish and subscribe",
        "text": "**Not run in our test.** This step follows the command's help and reference. The publisher runs `co announce`. A follower needs the publisher's full address the first time.",
        "code": "co announce                      # on the publisher's machine\nco sub sync PUBLISHER_ADDRESS    # on the follower's machine"
      },
      {
        "name": "Check who you follow",
        "text": "`co sub list` reads local files only. A bare `co sub` refreshes every subscription, and `co sub remove` ends one.\n\n```bash\nco sub list\n```\n\nOutput from our run:\n\n```text\nNo subscriptions.\nFollow one with: co sub sync <0xaddress>\n```"
      }
    ],
    "faq": [
      [
        "Why can't I subscribe by name?",
        "The first subscription requires the full address, because names can change. Trying a name printed `'alice' is not a 0x address and I don't have it in subscriptions.txt.`. Later you can reuse the alias saved locally."
      ],
      [
        "Is it safe to subscribe to someone?",
        "The profile's signature is checked against the address, and older copies are rejected. A subscribed skill's `tools:` line is removed. Its instructions are kept, so follow only publishers you trust."
      ],
      [
        "Do I need to restart my coding agent?",
        "Only if the sync says it installed skills into that agent."
      ]
    ],
    "related": [
      [
        "co sub reference",
        "/cli/sub"
      ],
      [
        "co setup",
        "/cli/setup"
      ],
      [
        "co skills",
        "/cli/skills"
      ]
    ],
    "keywords": [
      "co announce",
      "co sub",
      "share Claude Code skills",
      "publish agent skills"
    ],
    "updated": "2026-12-29",
    "checked": "Run on ConnectOnion 1.9.9a11 (a preview) in a fresh test account. Output is from that run."
  },
  {
    "slug": "co-sandbox-round-trip",
    "title": "Run a job in a private sandbox with co sandbox",
    "seoTitle": "AI agent sandbox from the CLI with co sandbox | ConnectOnion",
    "description": "Create a private cloud sandbox with co sandbox, upload a file, run a command, download the result and delete it. Every change previews until --yes.",
    "answer": "`co sandbox` gives you a private, temporary CPU sandbox through OpenOnion. You sign in with `co auth`, and creating a sandbox needs preview access and uses organization credits. Every change, including a download, is only a preview until you add `--yes`. This command is experimental. If something fails, email aaron@openonion.ai with the command and what it printed, leaving out any token.",
    "steps": [
      {
        "name": "Install the preview",
        "text": "This walkthrough uses the 1.9.9 preview of ConnectOnion, so install it with `--pre` and check the version with `co --version`.",
        "code": "pip install --pre connectonion"
      },
      {
        "name": "Check your sandboxes",
        "text": "Listing is read-only. It also shows stopped sandboxes, which count toward the default limit of three per address.\n\n```bash\nco sandbox list\n```\n\nOutput from our run:\n\n```text\nNo sandboxes.\n```"
      },
      {
        "name": "Preview a new sandbox",
        "text": "The preview sends nothing. Outbound network access is off unless you request `--allow-network`, and even then only domains the operator allows are reachable.\n\n```bash\nco sandbox create --task-id demo\n```\n\nOutput from our run:\n\n```text\n{\"preview\": \"Create sandbox\", \"note\": \"Uses organization credits. Review scripts before sharing credentials.\", \"body\": {\"template\": \"default\", \"allow_network\": false, \"init_script\": false, \"private_inputs\": false}, \"next\": \"Repeat the same command with --yes to apply.\"}\n```"
      },
      {
        "name": "Create it and run a job",
        "text": "**Not run in our test.** This step follows the command's help and reference. Replace `box-1` with the ID that `create` returns. Use single quotes so your own shell does not interpret the command. Files can be up to 10 MiB.",
        "code": "co sandbox create --task-id demo --yes --json\nprintf 'hello\\n' > sample.txt\nco sandbox upload box-1 sample.txt input.txt --yes\nco sandbox exec box-1 'tr a-z A-Z < input.txt > output.txt && cat output.txt' --timeout 30 --yes"
      },
      {
        "name": "Bring the result back and clean up",
        "text": "**Not run in our test.** This step follows the command's help and reference. `download` writes only to a new local file. A stopped sandbox cannot be restarted, so download first.",
        "code": "co sandbox entries box-1 .\nco sandbox download box-1 output.txt received.txt --yes\nco sandbox delete box-1 --yes"
      }
    ],
    "faq": [
      [
        "How long does a sandbox live?",
        "By default an idle sandbox stops after 15 minutes. It is deleted after 60 minutes stopped or four hours after creation, whichever comes first."
      ],
      [
        "How long can one command run?",
        "30 seconds by default. `--timeout` accepts 1 to 120; `--timeout 500` failed in our test with `'--timeout': 500 is not in the range 1<=x<=120`."
      ],
      [
        "What do HTTP 429 and 503 mean?",
        "429: wait for a pending creation or delete a sandbox you no longer need. 503: the backend operator has to check its configuration."
      ],
      [
        "Why is my exec output empty?",
        "Passing private inputs, for example with `--secret` or `--copy-env`, suppresses all `exec` output in that sandbox. Rely on the exit code and download safe result files."
      ]
    ],
    "related": [
      [
        "co auth",
        "/cli/auth"
      ],
      [
        "Host an agent",
        "/guides/co-host-run-agent"
      ],
      [
        "Release channels",
        "/releases"
      ]
    ],
    "keywords": [
      "co sandbox",
      "AI agent sandbox CLI",
      "Daytona sandbox",
      "run code in sandbox"
    ],
    "updated": "2026-12-29",
    "checked": "Checked against ConnectOnion 1.9.9a11. Listing and previews were run; no sandbox was created."
  }
]
