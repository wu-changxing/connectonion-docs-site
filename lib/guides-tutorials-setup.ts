/**
 * Step-by-step tutorials: setup and account.
 * Output shown as "our run" was captured with ConnectOnion 1.9.9a11 (PyPI) in a throwaway home folder.
 * Steps that were not run say so. Move nothing here that is missing from a published release.
 */
import type { Guide } from './guides'

export const SETUP_TUTORIALS: Guide[] = [
  {
    "slug": "co-create-agent-project",
    "title": "Create your first agent project with co create",
    "seoTitle": "Create an AI agent project with co create | ConnectOnion",
    "description": "co create my-agent makes an AI agent project with agent.py and .co/host.yaml, sets up your local identity, and is ready to serve with co host.",
    "answer": "Run `co create my-agent --yes` to make a new project folder. It writes `agent.py`, `.co/host.yaml`, dependencies and a copy of the docs, and creates this machine's identity in `~/.co` if there is none. You can start here without running `co init` first.",
    "steps": [
      {
        "name": "Install the preview",
        "text": "This walkthrough uses the 1.9.9 preview of ConnectOnion, so install it with `--pre` and check the version with `co --version`.",
        "code": "pip install --pre connectonion"
      },
      {
        "name": "Create the project",
        "text": "`--yes` skips the prompts. The new folder must not exist yet. For an existing folder, use [`co init ./`](/cli/init) instead.\n\n```bash\nco create my-agent --yes\n```\n\nThe start of our output. Our home folder already had an identity and had no Claude Code or Codex installed:\n\n```text\n  Created .co/control-center/\n  Created .co/host.yaml\n✓ Local profile: /tmp/cohome/.co/agent.json (kept)\nclaude: no /tmp/cohome/.claude, skipped\ncodex: no /tmp/cohome/.codex, skipped\nNeither ~/.codex nor ~/.claude exists here, so nothing was written.\n\n✅ Created my-agent\n\n cd my-agent && co host\n```"
      },
      {
        "name": "Look at what it made",
        "text": "The agent itself is described in `agent.py` and served with the settings in `.co/host.yaml`, such as its port and `trust` level. Behavior you want to add goes in skills under `.co/skills/NAME/SKILL.md`. Keep `.env` out of version control.\n\n```bash\ncd my-agent\nls -A\n```\n\nOutput from our run:\n\n```text\n.co\n.env\n.gitignore\nDockerfile\nagent.py\nrequirements.txt\n```"
      },
      {
        "name": "Start it",
        "text": "Serve the `agent.py` that was just written. Press Ctrl-C to stop it. See the [host reference](/host) for how serving works, or [deploy the project](/deploy) to a server.",
        "code": "co host --agent agent.py"
      }
    ],
    "faq": [
      [
        "What does 'my-agent' exists mean?",
        "`co create` only makes new folders and suggests a free name: `❌ 'my-agent' exists. Try: co create my-agent-2`. To set up a folder that already exists, run `co init ./ --yes` inside it."
      ],
      [
        "Why is the minimal template not found?",
        "The `minimal` and `browser` templates were retired. The choices now are `co-ai`, the default, and `custom`, which calls a model to generate `agent.py` from `--description`."
      ],
      [
        "Does each project get its own identity?",
        "No. Projects use the machine's identity from `~/.co/keys/`."
      ]
    ],
    "related": [
      [
        "co create reference",
        "/cli/create"
      ],
      [
        "co init",
        "/cli/init"
      ],
      [
        "Quick start",
        "/quickstart"
      ]
    ],
    "keywords": [
      "co create",
      "create AI agent project",
      "ConnectOnion project",
      "co create template"
    ],
    "updated": "2026-12-29",
    "checked": "Run on ConnectOnion 1.9.9a11 (a preview) in a fresh test account. Output is from that run."
  },
  {
    "slug": "co-doctor-commands",
    "title": "Check a ConnectOnion install with co doctor and find commands with co commands",
    "seoTitle": "Troubleshoot ConnectOnion with co doctor | ConnectOnion",
    "description": "co doctor checks your Python, keys, browser runtime and backend connection. co commands prints every command and subcommand on one line each.",
    "answer": "Run `co doctor` when `co` misbehaves: it checks the installation, configuration, browser runtime, skills and the connection to the backend. When you only need to know which command exists, run `co commands` and filter it with `grep`.",
    "steps": [
      {
        "name": "Install the preview",
        "text": "This walkthrough uses the 1.9.9 preview of ConnectOnion, so install it with `--pre` and check the version with `co --version`.",
        "code": "pip install --pre connectonion"
      },
      {
        "name": "Run the diagnosis",
        "text": "Each row is marked as fine, missing or failed, and missing provider keys come with the command that sets them. `co doctor` changes nothing on its own. Our test machine had one problem, so the command exited with 1.\n\n```bash\nco doctor\n```\n\nThe end of our output:\n\n```text\n✗ Diagnostics complete — 1 problem\n  • browser OS prerequisites: ldd could not inspect the browser\n\nNext: co status\n```"
      },
      {
        "name": "Let a script read the result",
        "text": "`--json` prints the checks and a summary. On the same machine the summary named the failed check.\n\n```bash\nco doctor --json\n```\n\nThe summary field from our run:\n\n```text\n\"summary\": {\"blocked_check_ids\":[\"os-prerequisites\"],\"exit_code\":1,\"status\":\"blocked\"}\n```"
      },
      {
        "name": "Repair the browser runtime",
        "text": "`--fix` offers repairs for the browser runtime and applies only the ones you approve. `--yes` approves all of them. **We did not run this step**; it is described from the command's help and source.",
        "code": "co doctor --fix"
      },
      {
        "name": "Find a command",
        "text": "`co commands` lists every command and subcommand with a one-line summary. It is the fastest way for you or an agent to discover what the CLI can do, because unlike `co --help` it includes subcommands.\n\n```bash\nco commands | grep '^co schedule'\n```\n\nOutput from our run:\n\n```text\nco schedule                   This agent's own recurring work, from .co/schedule.yaml: see it, check it, run an entry now, pause or resume one.\nco schedule list              List each entry: cadence, next run, last run and status, reason, session, paused.\nco schedule check             Validate schedule.yaml the way the scheduler reads it; exit 1 naming each ignored entry.\nco schedule run               Ask the running agent to run one entry within the next minute, even if it is paused.\nco schedule pause             Stop an entry firing without editing schedule.yaml; survives restarts and deploys.\nco schedule resume            Put a paused entry back on its schedule.\n```"
      }
    ],
    "faq": [
      [
        "How do I see the options of a command I found?",
        "Add `--help` to it, for example `co schedule run --help`. The help page ends with a worked example."
      ],
      [
        "Are missing OpenAI or Anthropic keys a problem?",
        "Only if you want to use those providers directly. Managed models with the `co/` prefix use your OpenOnion sign-in."
      ],
      [
        "How do I hide the Next: line in scripts?",
        "Put `--no-tips` before the command, as in `co --no-tips doctor`, or set `CO_TIPS=off`. Error messages still print."
      ]
    ],
    "related": [
      [
        "Check your identity and credits",
        "/guides/co-keys-status"
      ],
      [
        "Store settings with co env",
        "/guides/co-env-settings"
      ],
      [
        "All CLI commands",
        "/cli"
      ]
    ],
    "keywords": [
      "co doctor",
      "co commands",
      "ConnectOnion troubleshooting",
      "list co commands"
    ],
    "updated": "2026-12-29",
    "checked": "Run on ConnectOnion 1.9.9a11 (a preview) in a fresh test account. Output is from that run."
  },
  {
    "slug": "co-keys-status",
    "title": "Find your agent's address and credit balance with co keys and co status",
    "seoTitle": "Check ConnectOnion credits and agent address | ConnectOnion",
    "description": "co keys prints your ConnectOnion agent address and key location. co status shows your credit balance and which API keys are configured, and where.",
    "answer": "`co keys` shows who this machine is: the `0x` address other agents use, the agent's email address and where the key lives. `co status` shows what it can spend: the credit balance and the provider credentials it found. Both are read-only and mask secrets by default.",
    "steps": [
      {
        "name": "Install the preview",
        "text": "This walkthrough uses the 1.9.9 preview of ConnectOnion, so install it with `--pre` and check the version with `co --version`.",
        "code": "pip install --pre connectonion"
      },
      {
        "name": "Print your address",
        "text": "People ask for the full address when they want to add you as a contact, send you a file or follow your skills. Copy the whole 66 characters.\n\n```bash\nco keys\n```\n\nThe identity rows from our run, without the box drawing:\n\n```text\nAddress           0xb5a4ef75554625c7341f97d27ffb6aa7654ada0c1bea30b2df4e0f28c8677c90\nShort ID          0xb5a4...7c90\nEmail             0xb5a4ef7555@mail.openonion.ai\nSource            ~/.co (global)\nKey File          ~/.co/keys/agent.key\n```"
      },
      {
        "name": "Look ahead to a deployed agent's address",
        "text": "`--agent NAME` prints the address an agent of that name will have, even before it is deployed. `--ssh` prints the SSH public key derived from your recovery phrase. Adding `--write` saves the private half in `~/.co/ssh/`; we did not run that part.\n\n```bash\nco keys --agent teammate\n```\n\nOutput from our run:\n\n```text\n0x93ab3cff82677a40187e91933e8c807539501b2b876a8adaa6d97ec533f8c470\nagent://teammate — the address this name will have, on any machine, before or after it exists\n```"
      },
      {
        "name": "Check your balance",
        "text": "The account block shows balance, spending and credits. With nothing left, `co status` says where to buy more and which models cost nothing.\n\n```bash\nco status\n```\n\nThe account part of our output:\n\n```text\nAccount\n  Agent Address: 0xb5a4ef75554625c7341f97d27ffb6aa7654ada0c1bea30b2df4e0f28c8677c90\n  Agent ID: 0xb5a4...7c90\n  Email: 0xb5a4ef7555@mail.openonion.ai\n  Balance: $0.0000\n  Total Spent: $0.0000\n  Credits: $0.0000\n\nAgents on your servers: co server ls\n\nNo credits left. Add credits at https://o.openonion.ai/purchase\n   Or keep going for free:\n   • model=\"co/gemma\"            Google's free Gemma on ConnectOnion's GPU (no credits needed)\n   • model=\"ollama/<model>\"      a model on your own machine, e.g. ollama/llama3.2\n```"
      },
      {
        "name": "See which credentials are in use",
        "text": "Above the account, a table lists each provider, whether its key is configured, and which file supplied it. That is the place to look when `co` seems to use the wrong key.",
        "code": "┏━━━━━━━━━━━━━━┳━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━━━━━┳━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓\n┃ Provider     ┃ Credential         ┃ Status     ┃ Source                                         ┃\n┡━━━━━━━━━━━━━━╇━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━━━━━╇━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┩\n│ OpenOnion    │ OPENONION_API_KEY  │ configured │ ~/.co/keys.env (account 0xb5a4ef75554625…7c90) │\n│ OpenAI       │ OPENAI_API_KEY     │ missing    │ —                                              │",
        "lang": "text"
      }
    ],
    "faq": [
      [
        "How do I see the full secret values?",
        "Pass `--reveal` (`-r`) to either command. Keep that output out of screenshots, shared logs and anything an agent records."
      ],
      [
        "My token expired. What now?",
        "Run [`co auth`](/cli/auth) to sign in again, then check `co status`."
      ],
      [
        "Is it safe to share my 0x address?",
        "Yes. The address is public. The recovery phrase and API key behind `--reveal` are not."
      ]
    ],
    "related": [
      [
        "Transfer credits",
        "/guides/co-transfer-credits"
      ],
      [
        "Store settings with co env",
        "/guides/co-env-settings"
      ],
      [
        "co auth",
        "/cli/auth"
      ]
    ],
    "keywords": [
      "co keys",
      "co status",
      "ConnectOnion balance",
      "agent address"
    ],
    "updated": "2026-12-29",
    "checked": "Run on ConnectOnion 1.9.9a11 (a preview) in a fresh test account. Output is from that run."
  },
  {
    "slug": "co-env-settings",
    "title": "Save API keys and settings for co with co env",
    "seoTitle": "Store API keys with co env | ConnectOnion",
    "description": "co env set saves a setting to ~/.co/keys.env, --secret encrypts it, and co env lists what is set with every value hidden.",
    "answer": "`co env` manages the settings file that `co` reads, which is `~/.co/keys.env` unless you choose another. Use `set` to save, `get` to read one value, `unset` to remove it, and `--secret` to keep a token encrypted.",
    "steps": [
      {
        "name": "Install the preview",
        "text": "This walkthrough uses the 1.9.9 preview of ConnectOnion, so install it with `--pre` and check the version with `co --version`.",
        "code": "pip install --pre connectonion"
      },
      {
        "name": "Save and read one setting",
        "text": "This example uses a harmless value so you can try it safely.\n\n```bash\nco env set GREETING hello\nco env get GREETING\n```\n\nOutput from our run:\n\n```text\n✓ GREETING saved to ~/.co/keys.env\nNext: co env get GREETING\nhello\n```"
      },
      {
        "name": "Encrypt anything sensitive",
        "text": "With `--secret` the value goes to an encrypted file under `~/.co/keys/secrets/`. Use this for every token and password. A value typed on the command line can still end up in your shell history.\n\n```bash\nco env set DEMO_TOKEN not-a-real-token --secret\n```\n\nOutput from our run:\n\n```text\n✓ DEMO_TOKEN encrypted to ~/.co/keys/secrets/demo_token.enc\n  The key is derived from this agent's own key and is not stored anywhere; your recovery phrase reaches it on any machine.\nNext: co env get DEMO_TOKEN\n```"
      },
      {
        "name": "See what is set",
        "text": "Every value is hidden. The SOURCE column says where each one comes from: `file`, `encrypted`, or `process` for your shell. A value exported in the shell wins over the file.\n\n```bash\nco env\n```\n\nOutput from our run:\n\n```text\nEnv file: ~/.co/keys.env (global)\nSETTING            VALUE       SOURCE\nAGENT_ADDRESS      [redacted]  file\nAGENT_EMAIL        [redacted]  file\nCO_TIPS            [redacted]  process\nDEMO_TOKEN         [redacted]  encrypted\nGREETING           [redacted]  file\nIS_EMAIL_ACTIVE    [redacted]  file\nOPENONION_API_KEY  [redacted]  file\nAll values are hidden; use show --reveal for full values. Keep revealed output out of shared logs.\nNext: co env set <KEY> <value>\n```"
      },
      {
        "name": "Remove a setting",
        "text": "`unset` removes both the plain and the encrypted copy. Clean up the two test values.\n\n```bash\nco env unset GREETING\nco env unset DEMO_TOKEN\n```\n\nOutput from our run:\n\n```text\n✓ GREETING removed from ~/.co/keys.env\nNext: co env (lists what the file holds now, secrets masked)\n✓ DEMO_TOKEN removed from the encrypted store\nNext: co env (lists what the file holds now, secrets masked)\n```"
      },
      {
        "name": "Use a separate file for one project",
        "text": "Put `--env-file` before the command to read and write another file for that run. **We did not run this step**; it is described from the command's help and source.",
        "code": "co --env-file ./project.env env"
      }
    ],
    "faq": [
      [
        "Why can't I set GOOGLE_EMAIL myself?",
        "Google and Microsoft account fields are written together by their sign-in, so `co` refuses a single edit and exits 2: `GOOGLE_* account fields are written only by co auth google, as one record, so a single field can never describe a different account than the rest. Next: co auth google`"
      ],
      [
        "What happens when a setting does not exist?",
        "`get` exits 1: `GREETING is not set in the process environment, ~/.co/keys.env, or the encrypted store. Next: co env set GREETING <value>`"
      ],
      [
        "Every co command stops with invalid syntax. How do I fix it?",
        "One malformed line in the file stops other commands with exit 2. `co env` still runs and names the line number. Fix that line in an editor."
      ]
    ],
    "related": [
      [
        "co env reference",
        "/cli/env"
      ],
      [
        "Environment selection",
        "/cli/environment"
      ],
      [
        "Diagnose with co doctor",
        "/guides/co-doctor-commands"
      ]
    ],
    "keywords": [
      "co env",
      "keys.env",
      "store API key CLI",
      "co env set --secret"
    ],
    "updated": "2026-12-29",
    "checked": "Run on ConnectOnion 1.9.9a11 (a preview) in a fresh test account. Output is from that run."
  },
  {
    "slug": "co-reset-account",
    "title": "Reset a ConnectOnion account with co reset",
    "seoTitle": "Reset a ConnectOnion account with co reset | ConnectOnion",
    "description": "co reset deletes ~/.co/keys and keys.env and creates a new account. What you lose, what stays, and how to move old projects to the new account.",
    "answer": "`co reset` deletes this machine's keypair and `~/.co/keys.env`, then creates a new account. The old account's balance and history go with the keypair, so save your recovery phrase first if you may want it back. If you only have an expired token, run `co auth` instead.",
    "steps": [
      {
        "name": "Install the preview",
        "text": "This walkthrough uses the 1.9.9 preview of ConnectOnion, so install it with `--pre` and check the version with `co --version`.",
        "code": "pip install --pre connectonion"
      },
      {
        "name": "Back up what you may need",
        "text": "Read the recovery phrase somewhere private. Secrets saved with `co env set --secret` live under `~/.co/keys` too, so note anything you will need again. We did not reveal secrets for this page.",
        "code": "co env\nco keys --reveal"
      },
      {
        "name": "Read the warning",
        "text": "Nothing is deleted until you type `Y`. Here we answered `n`.\n\n```bash\nco reset\n```\n\nOutput from our run:\n\n```text\n⚠️  WARNING: This deletes your keypair — the account goes with it\n\nYou will lose:\n  • Your Ed25519 keypair (~/.co/keys/)\n  • Your credentials (~/.co/keys.env)\n  • The account those belong to: its balance and its history\n\nEverything else in ~/.co stays: skills, subscriptions, backups, blocklist.\n\nYou will get:\n  • Fresh new account\n  • New Ed25519 keypair with seed phrase\n\n💡 Save your 12-word seed phrase if you want to recover your current account!\n\nType 'Y' to confirm reset:\nCancelled.\n```"
      },
      {
        "name": "Reconnect existing projects",
        "text": "After a confirmed reset, existing projects still hold the old API key in their `.env` files. Run this once inside each project folder. **We did not run this step**; it is described from the command's help and source. This step comes from the text `co reset` prints after it finishes.",
        "code": "co init ./"
      }
    ],
    "faq": [
      [
        "What does co reset keep?",
        "Everything in `~/.co` apart from `keys/` and `keys.env` stays, including skills, subscriptions, backups and the blocklist."
      ],
      [
        "Can I get the old account back?",
        "Only with the 12-word recovery phrase of that account. Without it the balance and history are gone."
      ],
      [
        "What if the reset finished but sign-in failed?",
        "The new keypair exists. Run `co auth` to finish signing in."
      ]
    ],
    "related": [
      [
        "Check your identity and credits",
        "/guides/co-keys-status"
      ],
      [
        "co auth",
        "/cli/auth"
      ],
      [
        "co init",
        "/cli/init"
      ]
    ],
    "keywords": [
      "co reset",
      "reset ConnectOnion account",
      "new agent keypair"
    ],
    "updated": "2026-12-29",
    "checked": "The warning was captured on ConnectOnion 1.9.9a11; we cancelled at the prompt. Later steps come from that version's source."
  },
  {
    "slug": "co-transfer-credits",
    "title": "Send ConnectOnion credits to another agent with co transfer",
    "seoTitle": "Transfer ConnectOnion credits between agents | ConnectOnion",
    "description": "co transfer ADDRESS 5.00 moves credits to another ConnectOnion agent after you confirm. co transfer list shows sent and received transfers.",
    "answer": "`co transfer ADDRESS AMOUNT` moves credits, in US dollars, from your balance to another agent's address. The transfer cannot be undone, so `co` asks first. `co transfer list` shows your history.",
    "steps": [
      {
        "name": "Install the preview",
        "text": "This walkthrough uses the 1.9.9 preview of ConnectOnion, so install it with `--pre` and check the version with `co --version`.",
        "code": "pip install --pre connectonion"
      },
      {
        "name": "Check your balance and the recipient",
        "text": "Ask the recipient for the full address that `co keys` prints on their machine.",
        "code": "co status"
      },
      {
        "name": "Start the transfer",
        "text": "The default answer is no. Our run had no terminal input, so it stopped at the question.\n\n```bash\nco transfer 0x93ab3cff82677a40187e91933e8c807539501b2b876a8adaa6d97ec533f8c470 5.00\n```\n\nOutput from our run:\n\n```text\nTransfer $5.00 of your credits to\n0x93ab3cff82677a40187e91933e8c807539501b2b876a8adaa6d97ec533f8c470.\nThis cannot be undone.\n\nSend $5.00? [y/N]: Aborted.\n```"
      },
      {
        "name": "Add a note",
        "text": "`--memo` stores a note with the transfer. `--yes` skips the confirmation, which you should only do in a script whose recipient you have checked. **We did not complete a transfer**: our test account had no credits.",
        "code": "co transfer ADDRESS 5.00 --memo \"May invoice\""
      },
      {
        "name": "Review past transfers",
        "text": "Add `--sent` or `--received` to filter, and `-n` to change how many rows are shown (50 by default).\n\n```bash\nco transfer list\n```\n\nOutput from our run:\n\n```text\nTransfers: no transfers yet\n\nSend credits with: co transfer <address> <amount>\n```"
      }
    ],
    "faq": [
      [
        "What does \"Insufficient balance\" mean?",
        "Your balance is lower than the amount. Ours printed `Transfer failed: Insufficient balance. Have $0.0000, need $5.0000`. Add credits with the link `co status` gives."
      ],
      [
        "Why does it say \"Amount missing\"?",
        "The second argument is required. Leaving it out exits 2."
      ],
      [
        "Can another person's request make my agent send credits?",
        "`co transfer` belongs to the `money` class of sensitive actions. When someone other than the owner asks and nobody is connected to approve, the action is declined."
      ]
    ],
    "related": [
      [
        "Check your balance",
        "/guides/co-keys-status"
      ],
      [
        "Model pricing",
        "/models/pricing"
      ],
      [
        "co auth",
        "/cli/auth"
      ]
    ],
    "keywords": [
      "co transfer",
      "send credits",
      "ConnectOnion credits transfer"
    ],
    "updated": "2026-12-29",
    "checked": "Run on ConnectOnion 1.9.9a11 with a test account that had no credits, so no transfer completed."
  }
]
