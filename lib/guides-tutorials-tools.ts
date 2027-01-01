/**
 * Step-by-step tutorials: web, speech, Claude Code and remote browser.
 * Output shown as "our run" was captured with ConnectOnion 1.9.9a11 (PyPI) in a throwaway home folder.
 * Steps that were not run say so. Move nothing here that is missing from a published release.
 */
import type { Guide } from './guides'

export const TOOLS_TUTORIALS: Guide[] = [
  {
    "slug": "co-asr-transcribe-audio",
    "title": "Transcribe audio from the command line with co asr",
    "seoTitle": "Transcribe audio from the command line with co asr | ConnectOnion",
    "description": "Transcribe audio to text in the terminal with co asr. Run a local CPU model that keeps audio on your machine, or use the Codex or ConnectOnion provider.",
    "answer": "`co asr FILE` turns a recording into text. The default provider uploads audio to Codex, so this walkthrough starts with a local model that runs on your CPU. Every provider needs FFmpeg.",
    "steps": [
      {
        "name": "Install with local speech support",
        "text": "The `asr` extra adds the packages local recognition needs. Install FFmpeg with your system's package manager as well.",
        "code": "pip install --pre connectonion\npip install --pre 'connectonion[asr]'"
      },
      {
        "name": "Pick a model for your language",
        "text": "`moonshine-tiny-en` is a small English model. Mandarin speakers can choose `paraformer` or `paraformer-small`. Installing a model does not change your default.\n\n```bash\nco asr install moonshine-tiny-en\n```\n\nOutput from our run:\n\n```text\nDownloading moonshine-tiny-en from GitHub (30 MB). English Tiny\nInstalled moonshine-tiny-en weights at /tmp/cohome/.co/models/asr/moonshine-tiny-en-quantized-2026-02-27\n```"
      },
      {
        "name": "Confirm it is installed",
        "text": "The list shows both cloud providers and which local models are on disk.\n\n```bash\nco asr models\n```\n\nOutput from our run:\n\n```text\nCloud: codex (default), connectonion\nLocal:\nparaformer  Mandarin + English  234 MB  not installed\nparaformer-small  Mandarin + English, lightweight  78 MB  not installed\nmoonshine  Mandarin Base, Moonshine Community License  100 MB  not installed\nmoonshine-tiny-en  English Tiny  30 MB  installed\nzipformer  Mandarin + English  511 MB  not installed\n```"
      },
      {
        "name": "Transcribe a file",
        "text": "We used a clip of synthetic speech saying \"hello world this is a test recording\". The first line goes to stderr and tells you where the audio is processed.\n\n```bash\nco asr hello.wav --provider moonshine-tiny-en\n```\n\nOutput from our run:\n\n```text\nASR selected: moonshine-tiny-en; processing destination: local CPU.\nHello, well, this is a test recording.\n```"
      },
      {
        "name": "Get JSON",
        "text": "Add `--json` for scripts. To avoid repeating `--provider`, save it with `co env set ASR_PROVIDER moonshine-tiny-en`.\n\n```bash\nco asr hello.wav --provider moonshine-tiny-en --json\n```\n\nOutput from our run:\n\n```text\nASR selected: moonshine-tiny-en; processing destination: local CPU.\n{\"ok\": true, \"provider\": \"moonshine-tiny-en\", \"text\": \"Hello, well, this is a test recording.\"}\n```"
      }
    ],
    "faq": [
      [
        "What does \"Missing local model\" mean?",
        "The provider's weights are not on this machine, and local recognition never downloads them by itself or falls back to the cloud. Run `co asr install NAME`."
      ],
      [
        "How do the cloud providers work?",
        "`codex`, the default, uses an unofficial ChatGPT dictation endpoint and a file-based Codex login. `connectonion` uses `co auth` and credits. There is no automatic fallback between them."
      ],
      [
        "Why does it say \"Codex file-backed ChatGPT login is unavailable\"?",
        "Run `codex login`. Keychain-only and API-key-only Codex logins are not supported by this provider."
      ],
      [
        "Can I resume a long recording?",
        "Long recordings are processed in parts. Pass the job ID from an interrupted result to `--resume` to reuse the finished parts."
      ]
    ],
    "related": [
      [
        "Transcription in Python",
        "/features/transcribe"
      ],
      [
        "co env",
        "/cli/env"
      ],
      [
        "co auth",
        "/cli/auth"
      ]
    ],
    "keywords": [
      "co asr",
      "transcribe audio command line",
      "offline speech to text CLI",
      "local transcription"
    ],
    "updated": "2026-12-29",
    "checked": "Run on ConnectOnion 1.9.9a11 (a preview) in a fresh test account. Output is from that run."
  },
  {
    "slug": "co-search-fetch-web",
    "title": "Search the web and read pages as Markdown with co search and co fetch",
    "seoTitle": "Search the web from the terminal with co search | ConnectOnion",
    "description": "Search the web from the terminal with co search and read any public page as Markdown with co fetch. Choose DuckDuckGo, your own key or paid search.",
    "answer": "`co search QUERY` finds pages and `co fetch URL` prints one as Markdown. Together they let a script or an agent research a question without opening a browser.",
    "steps": [
      {
        "name": "Install ConnectOnion",
        "text": "Install the stable package. `co search` and `co fetch` ship with it. Sign in with `co auth` if you want the `co` engine; `OPENONION_API_KEY` also works.",
        "code": "pip install connectonion\nco auth"
      },
      {
        "name": "Search for free",
        "text": "`--engine ddg` uses DuckDuckGo and needs no key. `-n` limits the number of results, from 1 to 20. We ran this, but it returned `No results.` from our test network, so there is no sample output.",
        "code": "co search \"python json module\" --engine ddg -n 3"
      },
      {
        "name": "Ask the co engine",
        "text": "**Not run in our test.** `--engine co` returns a Gemini answer grounded in Google Search, plus cited pages. It needs `co auth` or `OPENONION_API_KEY` and uses ConnectOnion credits. An explicit engine does not fall back to another engine.",
        "code": "co search \"python json module\" --engine co --json"
      },
      {
        "name": "Choose another engine",
        "text": "**Not run in our test.** This step follows the command's help and reference. The default `auto` tries Serper, then Brave, when those keys are set, then `co`, then DuckDuckGo. `auto` does not always return Google results.",
        "code": "co env set SERPER_API_KEY YOUR_KEY\nco search \"python json module\" --engine serper --json"
      },
      {
        "name": "Read a page",
        "text": "**Not run in our test.** This step follows the command's help and reference. The text is capped at 20,000 characters unless you pass `--max-chars`. With `--prompt`, a small model answers your question from the page instead.",
        "code": "co fetch https://docs.python.org/3/library/json.html --max-chars 4000\nco fetch https://docs.python.org/3/library/json.html --prompt \"What does indent do?\""
      }
    ],
    "faq": [
      [
        "What does Search failed (payment_required) mean?",
        "Your credits are used up. Our test account got this from `--engine co`. Check `co status` or switch to `--engine ddg`."
      ],
      [
        "Why won't co fetch open a local or internal page?",
        "Private and local addresses are refused: `Fetch failed: localhost is not a public host name. Local pages: use curl through bash.` Some networks resolve public sites to private addresses, which triggers the same refusal."
      ],
      [
        "What if the page is empty or needs JavaScript?",
        "Use [`co browser`](/cli/browser-command). A redirect to a different site is reported rather than followed, and `co` tells you the next URL to fetch."
      ]
    ],
    "related": [
      [
        "web search CLI for AI agents",
        "/cli/search"
      ],
      [
        "Google Search CLI for coding agents",
        "/guides/google-search-cli"
      ],
      [
        "Web fetch tool",
        "/web-fetch"
      ],
      [
        "Give an agent a browser",
        "/guides/ai-agent-browser"
      ]
    ],
    "keywords": [
      "co search",
      "co fetch",
      "web search command line",
      "web search cli",
      "webpage to markdown CLI"
    ],
    "updated": "2027-01-01",
    "checked": "Install uses the stable package. Engine behaviour matches ConnectOnion 1.9.8.post1. Earlier error cases were reproduced on 1.9.9a11."
  },
  {
    "slug": "co-claude-run",
    "title": "Run Claude Code from a script or a browser with co claude",
    "seoTitle": "Run Claude Code from scripts with JSON output | ConnectOnion",
    "description": "co claude run sends one prompt to Claude Code and returns JSON with the result, cost and session ID. co claude lets you follow a session from a browser.",
    "answer": "`co claude run` wraps one Claude Code turn and prints JSON your scripts can parse. Plain `co claude` opens an interactive session and, by default, shares it on chat.openonion.ai so you can join from a browser. You need Claude Code installed and signed in. This command is experimental. If something fails, email aaron@openonion.ai with the command and what it printed, leaving out any token.",
    "steps": [
      {
        "name": "Install the preview",
        "text": "This walkthrough uses the 1.9.9 preview of ConnectOnion, so install it with `--pre` and check the version with `co --version`.",
        "code": "pip install --pre connectonion"
      },
      {
        "name": "Try a read-only run",
        "text": "**Not run in our test.** This step follows the command's help and reference. `--permission-mode plan` only reads. The default, `acceptEdits`, lets Claude Code change files in the working folder.",
        "code": "co claude run \"List the files in this folder\" --permission-mode plan --timeout 300"
      },
      {
        "name": "Read the result",
        "text": "A failed run is still JSON and exits with an error. This is what we got on a machine without Claude Code. A successful run fills in `result`, `session_id` and `total_cost_usd`.\n\n```bash\nco claude run \"List the files in this folder\" --permission-mode plan\n```\n\nOur output, reformatted onto several lines:\n\n```text\n{\n  \"provider\": \"claude_code\",\n  \"session_id\": \"\",\n  \"resumed\": false,\n  \"status\": \"error\",\n  \"result\": \"\",\n  \"error\": \"Claude Code CLI not found. Looked for claude on PATH and at /tmp/cohome/.local/bin/claude. Install it or set $CLAUDE_CODE_CMD.\",\n  \"exit_code\": -1,\n  \"usage\": {},\n  \"total_cost_usd\": null,\n  \"permission_denials\": [],\n  \"num_turns\": null,\n  \"duration_ms\": null\n}\n```"
      },
      {
        "name": "Continue the same conversation",
        "text": "**Not run in our test.** This step follows the command's help and reference. Pass the `session_id` from an earlier result.",
        "code": "co claude run \"Now fix the failing test\" --cwd . --session SESSION_ID"
      },
      {
        "name": "Follow a session in a browser",
        "text": "**Not run in our test.** This step follows the command's help and reference. Join with the pairing code it prints. Use `--no-share` to keep the session local.",
        "code": "co claude --cwd .\nco claude --no-share"
      }
    ],
    "faq": [
      [
        "Which permission mode should a script use?",
        "`plan` to inspect, `default` to refuse anything that would need approval, and `acceptEdits` to allow file edits. `bypassPermissions` allows everything. Refused tools appear in `permission_denials`."
      ],
      [
        "How long can a run take?",
        "600 seconds by default. `--timeout` accepts 1 to 3600."
      ],
      [
        "Why are my project's CLAUDE.md and .claude settings ignored?",
        "`co claude run` loads only your user settings, so a cloned repository cannot slip hooks or permissions into an unattended turn. The interactive `co claude` uses Claude Code's normal project settings."
      ]
    ],
    "related": [
      [
        "co ai",
        "/cli/ai"
      ],
      [
        "Hand off a session",
        "/guides/claude-code-codex-handoff"
      ],
      [
        "Headless agents",
        "/guides/headless-agents"
      ]
    ],
    "keywords": [
      "co claude",
      "Claude Code JSON output",
      "run Claude Code from script",
      "Claude Code in browser"
    ],
    "updated": "2026-12-29",
    "checked": "Checked against ConnectOnion 1.9.9a11. Only the error shown here was run."
  },
  {
    "slug": "co-remote-browser-sessions",
    "title": "Start a remote browser session with co remote-browser",
    "seoTitle": "Remote browser sessions with co remote-browser | ConnectOnion",
    "description": "co remote-browser starts, lists, diagnoses and stops a browser session on another agent's machine. What it supports today and how co proxy connects.",
    "answer": "`co remote-browser` manages a browser session on another agent's Host with five actions: `start`, `sessions`, `status`, `diagnose` and `stop`. It has no command for opening or clicking a page. For page work, use `co browser` on your own machine.",
    "steps": [
      {
        "name": "Install the preview",
        "text": "This walkthrough uses the 1.9.9 preview of ConnectOnion, so install it with `--pre` and check the version with `co --version`.",
        "code": "pip install --pre connectonion"
      },
      {
        "name": "Know the limits",
        "text": "The reference describes page navigation for these sessions as not enabled. To drive pages locally use [`co browser`](/cli/browser-command), which by default opens WTF Browser, or Chrome when WTF Browser cannot start. Your address must be a contact, whitelisted or an admin on the remote Host."
      },
      {
        "name": "Remember the host",
        "text": "`config` saves its address in `~/.co/remote-browser.json`.\n\n```bash\nco remote-browser config 0x93ab3cff82677a40187e91933e8c807539501b2b876a8adaa6d97ec533f8c470\n```\n\nOutput from our run:\n\n```text\nRemembered 0x93ab3cff82677a40187e91933e8c807539501b2b876a8adaa6d97ec533f8c470 (proxy: direct).\nNow: co remote-browser start\n```"
      },
      {
        "name": "Start and list a session",
        "text": "**Not run in our test.** This step follows the command's help and reference. The session opens a visible window on the host unless you pass `--headless` or the host has no display.",
        "code": "co remote-browser start\nco remote-browser sessions"
      },
      {
        "name": "Find out why a share is missing",
        "text": "With a host remembered, `co proxy` commands can leave the address out.\n\n```bash\nco proxy diagnose\n```\n\nOutput from our run:\n\n```text\nNo share for 0x93ab3cff82677a40187e91933e8c807539501b2b876a8adaa6d97ec533f8c470.\n  Create one with: co proxy share to 0x93ab3cff82677a40187e91933e8c807539501b2b876a8adaa6d97ec533f8c470\n```"
      },
      {
        "name": "Inspect and stop it",
        "text": "**Not run in our test.** This step follows the command's help and reference. Add `--json` to get a status code that scripts can branch on.",
        "code": "co remote-browser diagnose SESSION_ID\nco remote-browser stop SESSION_ID"
      },
      {
        "name": "Check whether you are sharing a connection",
        "text": "`co proxy` is the companion command for sharing this computer's connection.\n\n```bash\nco proxy status\n```\n\nOutput from our run:\n\n```text\nYou are not sharing this computer's connection with anyone.\n  Lend it to an agent with: co proxy share to 0xHOST\n```"
      },
      {
        "name": "Optional: lend the host your connection",
        "text": "**Optional, and not verified here.** `co proxy share` attaches your computer's connection to the host and keeps running, so run `start` from a second terminal. Because `co remote-browser` has no page commands, do not rely on this as a way to browse remotely.",
        "code": "co proxy share to HOST_ADDRESS --ttl 3600\nco remote-browser start --proxy shared\nco proxy stop HOST_ADDRESS"
      }
    ],
    "faq": [
      [
        "What does CONNECTION_FAILED mean?",
        "`co` could not reach the host. We got `CONNECTION_FAILED: connect failed` for an address with no Host. Remote browser connections need a direct path; a relay-only path answers `SECURE_CHANNEL_UNAVAILABLE`."
      ],
      [
        "What does FORBIDDEN mean?",
        "The host does not know you as a contact, whitelisted agent or admin. Ask its owner to run `co trust add` with your address."
      ],
      [
        "What does REMOTE_SESSION_PROXY_NOT_ATTACHED mean?",
        "You asked for `--proxy shared` before running `co proxy share`. The session refuses instead of quietly using the server's connection."
      ],
      [
        "Can others on the same host see my session?",
        "No. Listing, status, diagnosis and stop are limited to the identity that started the session."
      ]
    ],
    "related": [
      [
        "co proxy reference",
        "/cli/proxy"
      ],
      [
        "co call",
        "/cli/call"
      ],
      [
        "co browser",
        "/cli/browser-command"
      ]
    ],
    "keywords": [
      "co remote-browser",
      "remote browser session",
      "co proxy",
      "browser on another machine"
    ],
    "updated": "2026-12-29",
    "checked": "Checked against ConnectOnion 1.9.9a11. No remote session or proxy share was started."
  }
]
