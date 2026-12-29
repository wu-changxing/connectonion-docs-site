/**
 * Step-by-step tutorials: work apps.
 * Output shown as "our run" was captured with ConnectOnion 1.9.9a11 (PyPI) in a throwaway home folder.
 * Steps that were not run say so. Move nothing here that is missing from a published release.
 */
import type { Guide } from './guides'

export const WORK_APPS_TUTORIALS: Guide[] = [
  {
    "slug": "xero-cli",
    "title": "Read Xero invoices and profit and loss from the command line",
    "seoTitle": "Xero CLI: invoices and profit and loss | ConnectOnion",
    "description": "co xero reads Xero invoices, contacts and the profit and loss report as JSON from the terminal, using a read-only custom connection.",
    "answer": "`co xero` is a read-only Xero CLI. It fetches invoices, contacts and the profit and loss report as JSON, which an agent or script can summarize. This command is experimental. If something fails, email aaron@openonion.ai with the command and what it printed, leaving out any token. We have not run the live account calls on this page; they follow the command's help.",
    "steps": [
      {
        "name": "Install the preview",
        "text": "`co xero` is in the 1.9.9 preview, not the stable release.",
        "code": "pip install --pre connectonion"
      },
      {
        "name": "Create a custom connection and save its credentials",
        "text": "You need a Xero custom connection. Its client ID and secret go into encrypted storage.",
        "code": "co env set XERO_CLIENT_ID YOUR_CLIENT_ID --secret\nco env set XERO_CLIENT_SECRET YOUR_CLIENT_SECRET --secret"
      },
      {
        "name": "List invoices",
        "text": "Filter by status and move through results with `--page`.",
        "code": "co xero invoices --status AUTHORISED\nco xero invoices --status AUTHORISED --page 2"
      },
      {
        "name": "Find a customer or supplier",
        "text": "`--search` matches contacts by text.",
        "code": "co xero contacts --search \"Acme\""
      },
      {
        "name": "Get the profit and loss",
        "text": "Pass a start and an end date. Redirect stdout to keep the JSON.",
        "code": "co xero pnl 2026-07-01 2026-12-31 > pnl.json"
      }
    ],
    "faq": [
      [
        "Why does it say \"XERO_CLIENT_ID is missing\"?",
        "That setting is not saved yet. The full message names the fix: `XERO_CLIENT_ID is missing. Next: co env set XERO_CLIENT_ID <value> --secret`"
      ],
      [
        "Can I use a normal Xero app with browser sign-in?",
        "Not yet. Only custom connections are supported."
      ],
      [
        "Can co xero create or pay invoices?",
        "No. It asks for read-only scopes."
      ],
      [
        "Where do I find more options?",
        "Run `co xero --help`, or add `--help` after a subcommand."
      ]
    ],
    "related": [
      [
        "Stripe with Claude Code",
        "/guides/claude-code-stripe"
      ],
      [
        "Store tokens with co env",
        "/cli/env"
      ],
      [
        "All experimental connections",
        "/cli/experimental-integrations"
      ]
    ],
    "keywords": [
      "Xero CLI",
      "Xero command line",
      "Xero AI agent",
      "co xero"
    ],
    "updated": "2026-12-29",
    "checked": "Commands checked against the help of ConnectOnion 1.9.9a11, a preview. Errors and previews shown here were run; no account was connected."
  },
  {
    "slug": "servicenow-cli",
    "title": "Work with ServiceNow incidents from the command line",
    "seoTitle": "ServiceNow CLI: incidents, changes, CMDB | ConnectOnion",
    "description": "co servicenow reads incidents, change requests, CMDB items and knowledge articles from the terminal, and opens or updates incidents after a preview.",
    "answer": "`co servicenow` reads incidents, changes, CMDB items and knowledge articles. Creating or updating an incident shows a preview first and happens only with `--yes`. This command is experimental. If something fails, email aaron@openonion.ai with the command and what it printed, leaving out any token. We have not run the live account calls on this page; they follow the command's help.",
    "steps": [
      {
        "name": "Install the preview",
        "text": "`co servicenow` is in the 1.9.9 preview, not the stable release.",
        "code": "pip install --pre connectonion"
      },
      {
        "name": "Save your instance and login",
        "text": "Use an account with only the roles the job needs.",
        "code": "co env set SERVICENOW_URL https://YOUR_INSTANCE.service-now.com\nco env set SERVICENOW_USER YOUR_USER\nco env set SERVICENOW_PASSWORD YOUR_PASSWORD --secret"
      },
      {
        "name": "Triage incidents",
        "text": "By default you get active incidents, newest first. `--query` takes a ServiceNow encoded query, and `--offset` pages.",
        "code": "co servicenow incidents --query \"active=true^priority=1\" -n 20\nco servicenow incident INC0010001"
      },
      {
        "name": "Look up context",
        "text": "Changes, configuration items and published knowledge articles each have their own command.",
        "code": "co servicenow changes -n 10\nco servicenow cmdb \"mail server\"\nco servicenow kb \"reset password\""
      },
      {
        "name": "Preview a new incident",
        "text": "Put the fields in a JSON file. Use `--input-file -` to read from stdin.\n\n```bash\necho '{\"short_description\": \"Printer offline on floor 3\"}' > incident.json\nco servicenow create --input-file incident.json\n```\n\nPreview from our run:\n\n```text\n{\"preview\": \"Create ServiceNow incident\", \"body\": {\"short_description\": \"Printer offline on floor 3\"}, \"next\": \"Repeat the same command with --yes to apply.\"}\n```"
      },
      {
        "name": "Create or update",
        "text": "Repeat the command with `--yes` to apply it. `update` needs the `sys_id` returned by `incident`. In an update, `comments` is visible to the caller and `work_notes` stays internal.",
        "code": "co servicenow create --input-file incident.json --yes\necho '{\"work_notes\": \"Checked the print queue\"}' | co servicenow update SYS_ID --input-file -"
      }
    ],
    "faq": [
      [
        "Why does it say \"SERVICENOW_USER is missing\"?",
        "That setting is not saved yet. The full message names the fix: `SERVICENOW_USER is missing. Next: co env set SERVICENOW_USER <value> --secret`"
      ],
      [
        "What if my instance only allows OAuth or single sign-on?",
        "Those instances are not supported yet."
      ],
      [
        "What does an input file error look like?",
        "`--input-file nope.json: no such file. Next: check the path, or use - to read stdin`"
      ],
      [
        "A write timed out. Should I retry?",
        "Not right away. Writes are never retried automatically and may have gone through. Check the result in the service first."
      ],
      [
        "Where do I find more options?",
        "Run `co servicenow --help`, or add `--help` after a subcommand."
      ]
    ],
    "related": [
      [
        "Jira CLI",
        "/guides/jira-cli-for-ai-agents"
      ],
      [
        "Store tokens with co env",
        "/cli/env"
      ],
      [
        "All experimental connections",
        "/cli/experimental-integrations"
      ]
    ],
    "keywords": [
      "ServiceNow CLI",
      "ServiceNow incidents command line",
      "ServiceNow AI agent"
    ],
    "updated": "2026-12-29",
    "checked": "Commands checked against the help of ConnectOnion 1.9.9a11, a preview. Errors and previews shown here were run; no account was connected."
  },
  {
    "slug": "google-maps-cli",
    "title": "Look up places and travel times from the command line",
    "seoTitle": "Google Maps CLI: places and travel time | ConnectOnion",
    "description": "co maps finds places and returns travel time and distance between two addresses from the terminal, using your Google Maps API key.",
    "answer": "`co maps` answers two questions from the terminal: where a place is and whether it is open, and how long it takes to get from one place to another. This command is experimental. If something fails, email aaron@openonion.ai with the command and what it printed, leaving out any token. We have not run the live account calls on this page; they follow the command's help.",
    "steps": [
      {
        "name": "Install the preview",
        "text": "`co maps` is in the 1.9.9 preview, not the stable release.",
        "code": "pip install --pre connectonion"
      },
      {
        "name": "Save a Google Maps API key",
        "text": "Enable Places API (New) and Routes API for the key. Requests are billed to that key's Google Cloud project.",
        "code": "co env set GOOGLE_MAPS_API_KEY YOUR_KEY --secret"
      },
      {
        "name": "Find a place",
        "text": "Results include the address, location, rating and opening information. `-n` limits how many come back.",
        "code": "co maps place \"Sydney Opera House\"\nco maps place \"coffee near Town Hall Sydney\" -n 5"
      },
      {
        "name": "Get a travel time",
        "text": "`drive` is the default; `transit`, `walk` and `bicycle` are the alternatives. Driving times include current traffic.",
        "code": "co maps route \"Sydney Opera House\" \"Bondi Beach\" --mode transit"
      }
    ],
    "faq": [
      [
        "Why does it say \"GOOGLE_MAPS_API_KEY is missing\"?",
        "That setting is not saved yet. The full message names the fix: `GOOGLE_MAPS_API_KEY is missing. Next: co env set GOOGLE_MAPS_API_KEY <value> --secret`"
      ],
      [
        "What if I give an unknown mode?",
        "The command exits 2 with `mode must be one of: drive, transit, walk, bicycle`."
      ],
      [
        "Does co auth google cover this?",
        "No. `co maps` uses its own API key."
      ],
      [
        "Where do I find more options?",
        "Run `co maps --help`, or add `--help` after a subcommand."
      ]
    ],
    "related": [
      [
        "Google Calendar from the command line",
        "/guides/google-calendar-command-line"
      ],
      [
        "Store tokens with co env",
        "/cli/env"
      ],
      [
        "All experimental connections",
        "/cli/experimental-integrations"
      ]
    ],
    "keywords": [
      "Google Maps CLI",
      "travel time command line",
      "places search terminal"
    ],
    "updated": "2026-12-29",
    "checked": "Commands checked against the help of ConnectOnion 1.9.9a11, a preview. Errors and previews shown here were run; no account was connected."
  },
  {
    "slug": "ticktick-cli",
    "title": "Manage TickTick tasks from the command line",
    "seoTitle": "TickTick CLI: lists and tasks in the terminal | ConnectOnion",
    "description": "co ticktick lists TickTick and Dida365 projects and tasks, and creates or completes tasks from the terminal after a preview.",
    "answer": "`co ticktick` reads your TickTick or Dida365 lists and tasks and can add or complete a task. Changes are previewed until you add `--yes`. This command is experimental. If something fails, email aaron@openonion.ai with the command and what it printed, leaving out any token. We have not run the live account calls on this page; they follow the command's help.",
    "steps": [
      {
        "name": "Install the preview",
        "text": "`co ticktick` is in the 1.9.9 preview, not the stable release.",
        "code": "pip install --pre connectonion"
      },
      {
        "name": "Save your API token",
        "text": "You will find it in TickTick under Settings > Account > API Token. The second line is only for Dida365 accounts.",
        "code": "co env set TICKTICK_TOKEN YOUR_TOKEN --secret\nco env set TICKTICK_HOST dida365.com   # Dida365 only"
      },
      {
        "name": "Open a project",
        "text": "Copy a project ID from the first result.",
        "code": "co ticktick projects\nco ticktick tasks PROJECT_ID"
      },
      {
        "name": "Preview a new task",
        "text": "`--due` takes a timestamp with a UTC offset.\n\n```bash\nco ticktick create \"Pay rent\" --project PROJECT_ID --due 2027-01-05T09:00:00+0000\n```\n\nPreview from our run:\n\n```text\n{\"preview\": \"Create TickTick task\", \"body\": {\"title\": \"Pay rent\", \"projectId\": \"PROJECT_ID\", \"dueDate\": \"2027-01-05T09:00:00+0000\"}, \"next\": \"Repeat the same command with --yes to apply.\"}\n```"
      },
      {
        "name": "Complete a task",
        "text": "Add `--yes` to either command once the preview looks right.\n\n```bash\nco ticktick complete PROJECT_ID TASK_ID\n```\n\nPreview from our run:\n\n```text\n{\"preview\": \"Complete TickTick task\", \"target\": {\"project\": \"PROJECT_ID\", \"task\": \"TASK_ID\"}, \"body\": {}, \"next\": \"Repeat the same command with --yes to apply.\"}\n```"
      }
    ],
    "faq": [
      [
        "Why does it say \"TICKTICK_TOKEN is missing\"?",
        "That setting is not saved yet. The full message names the fix: `TICKTICK_TOKEN is missing. Next: co env set TICKTICK_TOKEN <value> --secret`"
      ],
      [
        "Why is my Inbox missing?",
        "TickTick leaves the Inbox out of the project list, so tasks there are not reachable this way."
      ],
      [
        "A write timed out. Should I retry?",
        "Not right away. Writes are never retried automatically and may have gone through. Check the result in the service first."
      ],
      [
        "Where do I find more options?",
        "Run `co ticktick --help`, or add `--help` after a subcommand."
      ]
    ],
    "related": [
      [
        "Todoist with Claude Code",
        "/guides/claude-code-todoist"
      ],
      [
        "Store tokens with co env",
        "/cli/env"
      ],
      [
        "All experimental connections",
        "/cli/experimental-integrations"
      ]
    ],
    "keywords": [
      "TickTick CLI",
      "TickTick command line",
      "Dida365 CLI"
    ],
    "updated": "2026-12-29",
    "checked": "Commands checked against the help of ConnectOnion 1.9.9a11, a preview. Errors and previews shown here were run; no account was connected."
  },
  {
    "slug": "hostaway-guesty-cli",
    "title": "Read Hostaway or Guesty reservations from the command line",
    "seoTitle": "Hostaway and Guesty CLI for reservations | ConnectOnion",
    "description": "co hostaway and co guesty read short-term rental listings and reservations as JSON from the terminal, ready for an AI agent or a script.",
    "answer": "`co hostaway` and `co guesty` are read-only connectors for short-term rental accounts. Both have the same three commands: `listings`, `reservations` and `reservation`. These commands are experimental. If something fails, email aaron@openonion.ai with the command and what it printed, leaving out any token. We have not run the live account calls on this page; they follow the command's help.",
    "steps": [
      {
        "name": "Install the preview",
        "text": "`co hostaway` and `co guesty` are in the 1.9.9 preview, not the stable release.",
        "code": "pip install --pre connectonion"
      },
      {
        "name": "Hostaway: save credentials and read arrivals",
        "text": "The account ID and API key are in Hostaway under Settings > API. `--from` and `--to` filter by arrival date and `--listing` narrows to one property. Page with `--offset`.",
        "code": "co env set HOSTAWAY_ACCOUNT_ID YOUR_ID --secret\nco env set HOSTAWAY_API_KEY YOUR_KEY --secret\nco hostaway listings -n 50\nco hostaway reservations --from 2027-01-01 --to 2027-01-31\nco hostaway reservation RESERVATION_ID"
      },
      {
        "name": "Guesty: save credentials and read reservations",
        "text": "Create a Guesty Open API application for the client ID and secret. Reservations come newest first. Page with `--skip`.",
        "code": "co env set GUESTY_CLIENT_ID YOUR_ID --secret\nco env set GUESTY_CLIENT_SECRET YOUR_SECRET --secret\nco guesty listings -n 50\nco guesty reservations -n 50 --skip 50\nco guesty reservation RESERVATION_ID"
      }
    ],
    "faq": [
      [
        "Why does it say \"HOSTAWAY_ACCOUNT_ID is missing\"?",
        "That setting is not saved yet. The full message names the fix: `HOSTAWAY_ACCOUNT_ID is missing. Next: co env set HOSTAWAY_ACCOUNT_ID <value> --secret`"
      ],
      [
        "Will repeated Guesty calls use up my token quota?",
        "Guesty allows only a few token requests a day, so `co` keeps the token in `~/.co/experimental-tokens.json`, readable only by you, until shortly before it expires."
      ],
      [
        "What is in a single Hostaway reservation?",
        "It includes guest and payment fields. Keep that in mind before passing the output to another service."
      ],
      [
        "Guesty says a setting is missing?",
        "`GUESTY_CLIENT_ID is missing. Next: co env set GUESTY_CLIENT_ID <value> --secret`"
      ],
      [
        "Where do I find more options?",
        "Run `co hostaway --help`, or add `--help` after a subcommand."
      ]
    ],
    "related": [
      [
        "Google Sheets from the command line",
        "/guides/google-sheets-command-line"
      ],
      [
        "Store tokens with co env",
        "/cli/env"
      ],
      [
        "All experimental connections",
        "/cli/experimental-integrations"
      ]
    ],
    "keywords": [
      "Hostaway CLI",
      "Guesty CLI",
      "short-term rental AI agent"
    ],
    "updated": "2026-12-29",
    "checked": "Commands checked against the help of ConnectOnion 1.9.9a11, a preview. Errors and previews shown here were run; no account was connected."
  }
]
