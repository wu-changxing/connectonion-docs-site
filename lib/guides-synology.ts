import type { Guide } from './guides'

export const SYNOLOGY_GUIDES: Guide[] = [
  {
    slug: "synology-mcp",
    title: "Synology MCP server or CLI? Choosing a NAS connection",
    seoTitle: "Synology MCP server or CLI? Choosing a NAS connection | ConnectOnion",
    description: "Compare a Synology MCP server with co syno for one task: listing shared folders. Check client support, tool permissions and the DSM account before connecting.",
    answer: "Choose an MCP server if your client only calls MCP tools. If you can run a shell command from a script, Claude Code or Codex, you can query File Station directly with `co syno`.",
    steps: [
      {
        name: "List shares through MCP",
        text: "A third-party server such as [mcp-synology](https://pypi.org/project/mcp-synology/) translates tool calls into DSM API requests. Follow its setup guide, enable HTTPS and connect a dedicated DSM account. In the client, review the available tools and request only the names of shared folders. Decline any write operation."
      },
      {
        name: "Run the same check in a terminal",
        text: "Install ConnectOnion on your computer. Enter the NAS HTTPS address or QuickConnect ID and the same account at the prompts. The JSON result gives a script the folder names without an MCP client.",
        code: "pip install 'connectonion[synology]'\nco syno login\nco syno ls --json"
      },
      {
        name: "Compare permissions",
        text: "If one list is longer, check the selected NAS, DSM user and tool filters before granting more access. A folder name alone can disclose a client name. Keep listings out of public logs."
      }
    ],
    faq: [
      [
        "Is co syno a Synology MCP server?",
        "No. It runs as a CLI. An MCP-only client needs a compatible server. Review the server’s credential storage and enabled tools before connecting."
      ]
    ],
    related: [
      [
        "Synology NAS without SSH: Find and transfer files",
        "/guides/synology-without-ssh"
      ],
      [
        "Synology QuickConnect CLI: Sign in and verify access",
        "/guides/synology-quickconnect-cli"
      ],
      [
        "Codex and Synology NAS: Review files before upload",
        "/guides/codex-synology"
      ],
      [
        "Synology NAS CLI (co syno)",
        "/cli/synology"
      ],
      [
        "Claude Code and Synology NAS",
        "/guides/claude-code-synology"
      ]
    ],
    keywords: [
      "Synology MCP vs CLI",
      "Synology NAS",
      "co syno"
    ],
    updated: "2026-12-24",
    checked: "Commands checked against the co syno CLI help.",
    collection: true
  },
  {
    slug: "synology-without-ssh",
    title: "Synology NAS without SSH: Find and transfer files",
    seoTitle: "Synology NAS without SSH: Find and transfer files | ConnectOnion",
    description: "Use File Station over HTTPS to find an invoice, download the PDF and preview an upload with the Synology CLI. SSH can stay disabled.",
    answer: "Run these commands on your computer with Python 3.11 or later. File Station handles the transfer. You only need read access to download, and write access in the destination to upload.",
    steps: [
      {
        name: "Sign in to File Station",
        text: "Replace the example URL and username with your DSM details. Enter the password at the prompt. Pick a folder from the result in place of `/home/docs`.",
        code: "pip install 'connectonion[synology]'\nco syno login --url https://nas.example:5001 --username alice\nco syno ls --json"
      },
      {
        name: "Find the exact path",
        text: "Search matches file names in subfolders too. Check the full path before copying, especially if several years contain a file named invoice.pdf.",
        code: "co syno search invoice --in /home/docs --type file --json"
      },
      {
        name: "Download and preview a return upload",
        text: "Replace the sample path with a match. The dot means the current local directory. The second command previews uploading a local revision. Remove `--dry-run` only after checking the destination.",
        code: "co syno download /home/docs/invoice.pdf --to .\nco syno upload ./invoice-v2.pdf /home/docs --dry-run"
      }
    ],
    faq: [
      [
        "Can SSH stay off for every command?",
        "File operations here work over HTTPS. Service inspection with `co syno service list` requires SSH and is separate from file access."
      ]
    ],
    related: [
      [
        "Synology MCP server or CLI? Choosing a NAS connection",
        "/guides/synology-mcp"
      ],
      [
        "Synology QuickConnect CLI: Sign in and verify access",
        "/guides/synology-quickconnect-cli"
      ],
      [
        "Codex and Synology NAS: Review files before upload",
        "/guides/codex-synology"
      ],
      [
        "Synology NAS CLI (co syno)",
        "/cli/synology"
      ],
      [
        "Claude Code and Synology NAS",
        "/guides/claude-code-synology"
      ]
    ],
    keywords: [
      "Synology without SSH",
      "Synology NAS",
      "co syno"
    ],
    updated: "2026-12-24",
    checked: "Commands checked against the co syno CLI help."
  },
  {
    slug: "synology-quickconnect-cli",
    title: "Synology QuickConnect CLI: Sign in and verify access",
    seoTitle: "Synology QuickConnect CLI: Sign in and verify access | ConnectOnion",
    description: "Connect to a Synology NAS by QuickConnect ID, check the saved profile and diagnose an empty folder list or a connection timeout.",
    answer: "Use the QuickConnect ID shown in DSM. The browser landing page is for people signing in online. The CLI uses the ID to discover an HTTPS endpoint.",
    steps: [
      {
        name: "Save a named profile",
        text: "Enable QuickConnect in DSM and confirm the account can open File Station. Replace YOUR_ID and alice below. Enter the password and any verification code in your terminal.",
        code: "pip install 'connectonion[synology]'\nco syno login --name studio --quickconnect YOUR_ID --username alice"
      },
      {
        name: "Check the right NAS",
        text: "Select the profile explicitly so an older default cannot change the result. If you see the shares but a project is missing, check that folder’s permissions in DSM.",
        code: "co syno --nas studio ls --json"
      },
      {
        name: "Diagnose a timeout",
        text: "Try the NAS HTTPS address on the local network. If that works, check the QuickConnect ID and relay availability. For a private certificate authority, use the CA file option shown in login help.",
        code: "co syno login --help"
      }
    ],
    faq: [
      [
        "Does traffic always take a direct route?",
        "No. If direct HTTPS fails, QuickConnect can use a Synology relay. Certificate verification stays enabled."
      ]
    ],
    related: [
      [
        "Synology MCP server or CLI? Choosing a NAS connection",
        "/guides/synology-mcp"
      ],
      [
        "Synology NAS without SSH: Find and transfer files",
        "/guides/synology-without-ssh"
      ],
      [
        "Codex and Synology NAS: Review files before upload",
        "/guides/codex-synology"
      ],
      [
        "Synology NAS CLI (co syno)",
        "/cli/synology"
      ],
      [
        "Claude Code and Synology NAS",
        "/guides/claude-code-synology"
      ]
    ],
    keywords: [
      "Synology QuickConnect",
      "Synology NAS",
      "co syno"
    ],
    updated: "2026-12-24",
    checked: "Commands checked against the co syno CLI help."
  },
  {
    slug: "codex-synology",
    title: "Codex and Synology NAS: Review files before upload",
    seoTitle: "Codex and Synology NAS: Review files before upload | ConnectOnion",
    description: "Give Codex access to one Synology project folder. Find a PDF, check the exact path and preview a revision before writing to the NAS.",
    answer: "For a design review, let Codex find the approved PDF while keeping raw assets private. Give a separate DSM user access only to the delivery folder and test it from the shell Codex will use.",
    steps: [
      {
        name: "Check the account yourself",
        text: "Sign in yourself. Keep passwords out of chat. Stop if the listing includes unexpected shares. Use your own delivery path below.",
        code: "pip install 'connectonion[synology]'\nco syno login\nco syno ls --json"
      },
      {
        name: "Ask Codex for a shortlist",
        text: "Try this request in Codex. File names may reach the model, so use approved project data only.",
        code: "Use co syno to find PDF files under /delivery. Show only paths and sizes. Do not download, upload, delete or share anything. Wait for me to choose a path.",
        lang: "text"
      },
      {
        name: "Preview the revision",
        text: "Once you have a local proof-v2.pdf, check the target folder and file name. A real upload requires write access. Run it separately after approval.",
        code: "co syno upload ./proof-v2.pdf /delivery --dry-run"
      }
    ],
    faq: [
      [
        "Why does Codex see no files?",
        "Check that Codex can run the CLI, reach your NAS and use the profile you tested. A remote sandbox may have none of these. Keep credentials on the trusted machine."
      ]
    ],
    related: [
      [
        "Synology MCP server or CLI? Choosing a NAS connection",
        "/guides/synology-mcp"
      ],
      [
        "Synology NAS without SSH: Find and transfer files",
        "/guides/synology-without-ssh"
      ],
      [
        "Synology QuickConnect CLI: Sign in and verify access",
        "/guides/synology-quickconnect-cli"
      ],
      [
        "Synology NAS CLI (co syno)",
        "/cli/synology"
      ],
      [
        "Claude Code and Synology NAS",
        "/guides/claude-code-synology"
      ]
    ],
    keywords: [
      "Codex + Synology",
      "Synology NAS",
      "co syno"
    ],
    updated: "2026-12-24",
    checked: "Commands checked against the co syno CLI help."
  }
]
