/**
 * Step-by-step tutorials: Microsoft 365 and Dropbox.
 * Output shown as "our run" was captured with ConnectOnion 1.9.9a11 (PyPI) in a throwaway home folder.
 * Steps that were not run say so. Move nothing here that is missing from a published release.
 */
import type { Guide } from './guides'

export const MICROSOFT_FILES_TUTORIALS: Guide[] = [
  {
    "slug": "teams-transcript-cli",
    "title": "Export Microsoft Teams meeting transcripts from the command line",
    "seoTitle": "Export Microsoft Teams transcripts from the CLI | ConnectOnion",
    "description": "co teams-meeting finds recent Teams meetings that have transcripts and prints each one as speaker lines or WebVTT in the terminal.",
    "answer": "`co teams-meeting` lists your recent Teams meetings that have a transcript and prints the text with a time and speaker on each line. It works with work or school accounts only. This command is experimental. If something fails, email aaron@openonion.ai with the command and what it printed, leaving out any token. We have not run the live account calls on this page; they follow the command's help.",
    "steps": [
      {
        "name": "Install the preview",
        "text": "`co teams-meeting` is in the 1.9.9 preview, not the stable release.",
        "code": "pip install --pre connectonion"
      },
      {
        "name": "Sign in, then add transcript access",
        "text": "The normal sign-in leaves out transcript access because it needs an administrator's consent. Request it once with the second command.",
        "code": "co auth microsoft\nco auth microsoft --transcripts"
      },
      {
        "name": "Find meetings with transcripts",
        "text": "`recent` looks at meetings on your calendar, whether you organized them or were invited.",
        "code": "co teams-meeting recent --days 30"
      },
      {
        "name": "Or start from an invite link",
        "text": "`find` turns a join link into a meeting ID and needs only the normal sign-in.",
        "code": "co teams-meeting find 'https://teams.microsoft.com/l/meetup-join/...'"
      },
      {
        "name": "Save the transcript",
        "text": "List the transcripts of the meeting, then print one. `--vtt` keeps Teams' WebVTT unchanged.",
        "code": "co teams-meeting transcripts MEETING_ID\nco teams-meeting text MEETING_ID TRANSCRIPT_ID > meeting.txt\nco teams-meeting text MEETING_ID TRANSCRIPT_ID --vtt > meeting.vtt"
      }
    ],
    "faq": [
      [
        "Why does it say \"Microsoft account not connected\"?",
        "There is no Microsoft sign-in in the selected settings. `Microsoft account not connected in ~/.co/keys.env. Run co env to see what that source holds and which values the shell overrides. Next: co auth microsoft`"
      ],
      [
        "My administrator has to approve. What do I send?",
        "The command prints an admin consent link that approves transcripts and nothing else. After approval, run `co auth microsoft --transcripts` again."
      ],
      [
        "Why do I still get 403 GraphAccessToTranscriptsDisabled?",
        "An administrator has turned off API access to transcripts in the Teams admin center. Consent alone does not override that."
      ],
      [
        "Why is a meeting missing?",
        "Someone must have turned transcription on during the meeting, and the meeting must not have expired."
      ],
      [
        "Where do I find more options?",
        "Run `co teams-meeting --help`, or add `--help` after a subcommand."
      ]
    ],
    "related": [
      [
        "Teams with Claude Code",
        "/guides/claude-code-microsoft-teams"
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
      "Teams transcript export",
      "download Teams meeting transcript CLI",
      "co teams-meeting"
    ],
    "updated": "2026-12-29",
    "checked": "Commands checked against the help of ConnectOnion 1.9.9a11, a preview. Errors and previews shown here were run; no account was connected."
  },
  {
    "slug": "microsoft-to-do-cli",
    "title": "Use Microsoft To Do from the command line",
    "seoTitle": "Microsoft To Do CLI: add and complete tasks | ConnectOnion",
    "description": "co todo lists your Microsoft To Do lists and tasks in the terminal and creates or completes tasks after showing a preview.",
    "answer": "`co todo` brings Microsoft To Do to the terminal on Linux, macOS and anywhere else `co` runs. Reading is immediate; adding or completing a task is previewed until you add `--yes`. This command is experimental. If something fails, email aaron@openonion.ai with the command and what it printed, leaving out any token. We have not run the live account calls on this page; they follow the command's help.",
    "steps": [
      {
        "name": "Install the preview",
        "text": "`co todo` is in the 1.9.9 preview, not the stable release.",
        "code": "pip install --pre connectonion"
      },
      {
        "name": "Sign in to Microsoft",
        "text": "Use the full sign-in, which includes `Tasks.ReadWrite`. Do not pass `--core`.",
        "code": "co auth microsoft"
      },
      {
        "name": "Browse lists and tasks",
        "text": "Take a list ID from `lists`. For long lists use `--limit` and `--skip`.",
        "code": "co todo lists\nco todo tasks LIST_ID --limit 20"
      },
      {
        "name": "Preview a new task",
        "text": "Replace `LIST_ID` with a real one.\n\n```bash\nco todo create LIST_ID \"Follow up\"\n```\n\nPreview from our run:\n\n```text\n{\"preview\": \"Create Microsoft task\", \"target\": {\"list\": \"LIST_ID\"}, \"body\": {\"title\": \"Follow up\"}, \"next\": \"Repeat the same command with --yes to apply.\"}\n```"
      },
      {
        "name": "Apply changes",
        "text": "Add `--yes` to write. Complete a task with the ID from `tasks`.",
        "code": "co todo create LIST_ID \"Follow up\" --yes\nco todo complete LIST_ID TASK_ID --yes"
      }
    ],
    "faq": [
      [
        "Why does it say \"Microsoft account not connected\"?",
        "There is no Microsoft sign-in in the selected settings. `Microsoft account not connected in ~/.co/keys.env. Run co env to see what that source holds and which values the shell overrides. Next: co auth microsoft`"
      ],
      [
        "A write timed out. Should I retry?",
        "Not right away. Writes are never retried automatically and may have gone through. Check the result in the service first."
      ],
      [
        "Where do I find more options?",
        "Run `co todo --help`, or add `--help` after a subcommand."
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
      "Microsoft To Do CLI",
      "Microsoft To Do command line",
      "To Do tasks terminal"
    ],
    "updated": "2026-12-29",
    "checked": "Commands checked against the help of ConnectOnion 1.9.9a11, a preview. Errors and previews shown here were run; no account was connected."
  },
  {
    "slug": "sharepoint-cli",
    "title": "Browse SharePoint sites and document libraries from the command line",
    "seoTitle": "SharePoint CLI: browse sites and libraries | ConnectOnion",
    "description": "co sharepoint searches SharePoint sites and lists their document libraries and files as JSON from the terminal, read-only.",
    "answer": "`co sharepoint` walks down from a site to its document libraries to the files inside. It is read-only and prints Microsoft Graph JSON. This command is experimental. If something fails, email aaron@openonion.ai with the command and what it printed, leaving out any token. We have not run the live account calls on this page; they follow the command's help.",
    "steps": [
      {
        "name": "Install the preview",
        "text": "`co sharepoint` is in the 1.9.9 preview, not the stable release.",
        "code": "pip install --pre connectonion"
      },
      {
        "name": "Sign in to Microsoft",
        "text": "The full sign-in asks for `Sites.Read.All`. Your organization's policy may require an administrator to approve it.",
        "code": "co auth microsoft"
      },
      {
        "name": "Search for a site",
        "text": "The search covers sites you can access. Copy the site's `id`.",
        "code": "co sharepoint sites \"Project\""
      },
      {
        "name": "List its libraries and files",
        "text": "A library is a drive. Pass a folder's ID with `--folder` to go deeper.",
        "code": "co sharepoint drives SITE_ID\nco sharepoint files DRIVE_ID\nco sharepoint files DRIVE_ID --folder FOLDER_ID"
      },
      {
        "name": "Get the next page",
        "text": "When the result contains `@odata.nextLink`, take its skip token and pass it back.",
        "code": "co sharepoint files DRIVE_ID --skip-token TOKEN"
      }
    ],
    "faq": [
      [
        "Why does it say \"Microsoft account not connected\"?",
        "There is no Microsoft sign-in in the selected settings. `Microsoft account not connected in ~/.co/keys.env. Run co env to see what that source holds and which values the shell overrides. Next: co auth microsoft`"
      ],
      [
        "Can I download or upload files?",
        "`co sharepoint` only lists. For a folder someone shared with you by link, see [co onedrive](/cli/onedrive)."
      ],
      [
        "Where do I find more options?",
        "Run `co sharepoint --help`, or add `--help` after a subcommand."
      ]
    ],
    "related": [
      [
        "OneDrive CLI on Linux",
        "/guides/onedrive-cli-linux"
      ],
      [
        "Teams transcripts",
        "/guides/teams-transcript-cli"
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
      "SharePoint CLI",
      "list SharePoint files command line",
      "co sharepoint"
    ],
    "updated": "2026-12-29",
    "checked": "Commands checked against the help of ConnectOnion 1.9.9a11, a preview. Errors and previews shown here were run; no account was connected."
  },
  {
    "slug": "dropbox-cli-list-files",
    "title": "List Dropbox folders and check file metadata from the command line",
    "seoTitle": "Dropbox CLI: list folders and file metadata | ConnectOnion",
    "description": "co dropbox lists a Dropbox folder and reads file metadata as JSON from the terminal using an access token. It does not download or change files.",
    "answer": "`co dropbox` is a small read-only connector with two commands. `list` shows what is in a folder and `info` describes one file or folder. It does not download, upload or sync. This command is experimental. If something fails, email aaron@openonion.ai with the command and what it printed, leaving out any token. We have not run the live account calls on this page; they follow the command's help.",
    "steps": [
      {
        "name": "Install the preview",
        "text": "`co dropbox` is in the 1.9.9 preview, not the stable release.",
        "code": "pip install --pre connectonion"
      },
      {
        "name": "Save an access token",
        "text": "Create a token with file metadata access in the Dropbox developer console.",
        "code": "co env set DROPBOX_TOKEN YOUR_TOKEN --secret"
      },
      {
        "name": "List a folder",
        "text": "Leave out `--path` for the top level.",
        "code": "co dropbox list\nco dropbox list --path \"/Reports\""
      },
      {
        "name": "Continue through a large folder",
        "text": "While the result says `has_more` is true, pass its `cursor` value.",
        "code": "co dropbox list --cursor CURSOR"
      },
      {
        "name": "Inspect one file",
        "text": "You get the metadata Dropbox holds, not the contents.",
        "code": "co dropbox info \"/Reports/report.pdf\""
      }
    ],
    "faq": [
      [
        "Why does it say \"DROPBOX_TOKEN is missing\"?",
        "That setting is not saved yet. The full message names the fix: `DROPBOX_TOKEN is missing. Next: co env set DROPBOX_TOKEN <value> --secret`"
      ],
      [
        "Why did it stop working after a while?",
        "This connector does not refresh tokens. Expired tokens have to be replaced by hand with `co env set`."
      ],
      [
        "I need to download and upload. What else is there?",
        "[co gdrive](/cli/gdrive) supports both for Google Drive."
      ],
      [
        "Where do I find more options?",
        "Run `co dropbox --help`, or add `--help` after a subcommand."
      ]
    ],
    "related": [
      [
        "Google Drive from the command line",
        "/guides/google-drive-command-line"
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
      "Dropbox CLI",
      "list Dropbox files command line",
      "Dropbox metadata"
    ],
    "updated": "2026-12-29",
    "checked": "Commands checked against the help of ConnectOnion 1.9.9a11, a preview. Errors and previews shown here were run; no account was connected."
  }
]
