import type { Guide } from './guides'

/**
 * One guide per app on the logo wall: "connect Claude Code or Codex to X".
 * The matching /cli page is the reference; these are the first-use path.
 *
 * Every command here was checked against `--help` on the stable 1.9.8 release.
 * Do not add a command that only exists in a preview, and do not say ChatGPT in
 * a browser can use `co`: it cannot run a program on the reader's computer.
 */

const UPDATED = '2026-12-22'
const CHECKED = 'Commands checked against the help text of ConnectOnion 1.9.8.'

const INSTALL = 'pip install connectonion\nco init'

export const APP_GUIDES: Guide[] = [
  {
    slug: 'claude-code-outlook',
    title: 'How to connect Claude Code or Codex to Outlook',
    seoTitle: 'Connect Claude Code or Codex to Outlook | ConnectOnion',
    description:
      'Sign in with co auth microsoft, then let Claude Code or Codex read, search, draft and send Outlook mail and check your calendar from the command line.',
    answer:
      'Run `co auth microsoft` once and sign in to your Microsoft account in the browser. Claude Code or Codex can then run `co outlook` to read and search mail, save drafts for you to finish, send or schedule messages, and work with your calendar. You don\'t register an app in Azure. Start with drafts: `co outlook send --draft` saves the message in Outlook and sends nothing.',
    steps: [
      { name: 'Install ConnectOnion and sign in', text: 'Skip `co init` if you have run it on this computer before.', code: INSTALL },
      {
        name: 'Connect your Microsoft account',
        text: 'The default sign-in also asks for OneNote, OneDrive, Teams and To Do. Add `--core` if you only want mail, calendar, contacts and people.',
        code: 'co auth microsoft --core',
      },
      {
        name: 'Read one message yourself',
        text: 'The inbox prints numbered rows and a listing ID. Pass both to `read`. Reading leaves the message unread unless you add `--mark-read`.',
        code: 'co outlook inbox\nco outlook read 1 --listing <listing-id>',
      },
      {
        name: 'Link the skills, then ask your agent',
        text: '`co skills link` adds ConnectOnion\'s bundled skills to Claude Code and Codex. Then ask for something you can check, such as "find the last invoice email from Example Pty Ltd in Outlook and summarise it".',
        code: 'co skills link',
      },
      {
        name: 'Let it draft, and send it yourself',
        text: 'With `--draft`, the message goes to your Outlook Drafts and the command prints a link that opens it. Without `--draft` it is sent as you.',
        code: 'co outlook send sam@example.com "Quote for June" "Hi Sam, here is the quote." --draft\nco outlook drafts',
      },
      {
        name: 'Schedule a message, or cancel it',
        text: '`--at` accepts a delay or a UTC time. A scheduled message can be cancelled until it goes out.',
        code: 'co outlook send sam@example.com "Reminder" "See you tomorrow." --at +2h\nco outlook scheduled\nco outlook cancel <number>',
      },
      {
        name: 'Use the calendar',
        text: 'Creating a Teams meeting shows a preview until you add `--yes`. Teams meetings need a work or school account.',
        code: 'co outlook calendar\nco outlook calendar teams "Design review" 2027-01-12T00:00:00Z 2027-01-12T01:00:00Z --attendees sam@example.com',
      },
    ],
    faq: [
      ['Does it work with a personal Outlook.com account?', 'Yes, for mail and calendar. Teams meetings are the exception: Microsoft allows them only on work or school accounts, and the command stops before it creates anything.'],
      ['My company blocks new apps. What happens?', 'Some Microsoft 365 tenants require an administrator to approve an app before anyone can sign in. If you see an approval screen, your administrator has to allow it first.'],
      ['Can I stop the agent from sending mail?', 'Ask it to use `--draft`, and keep command approval switched on in Claude Code or Codex so that you see each `co outlook send` before it runs.'],
      ['Where is the sign-in stored?', 'In your env file on your own computer, `~/.co/keys.env` unless you choose another one with `--env-file`.'],
      ['How is this different from Outlook\'s MCP server?', 'An MCP server is set up in each client. `co outlook` is one command that any agent with a shell can run. See [CLI vs MCP](/guides/cli-vs-mcp).'],
    ],
    related: [
      ['Outlook CLI', '/cli/outlook'],
      ['Connect Claude Code or Codex to Gmail', '/guides/claude-code-gmail'],
      ['co auth reference', '/cli/auth'],
    ],
    keywords: ['connect Claude Code to Outlook', 'Codex Outlook', 'Outlook CLI for AI agents', 'AI agent Outlook email', 'Microsoft 365 AI agent CLI'],
    updated: UPDATED,
    checked: CHECKED,
  },

  {
    slug: 'claude-code-slack',
    title: 'Connect Claude Code or Codex to Slack Without an MCP Server',
    seoTitle: 'Connect Claude Code or Codex to Slack Without an MCP Server | ConnectOnion',
    description:
      'Create a Slack app you own with co auth slack, then let Claude Code or Codex read channel history, search messages and reply in threads. No public URL.',
    answer:
      'Run `co auth slack`. It prints a link that creates a Slack app in your workspace with the settings filled in, then asks you to paste its tokens. Invite the bot to a channel, and Claude Code or Codex can read history, search and reply with `co slack`. The connection goes out from your computer, so you need no public URL or server. `co slack` is experimental: test it in a quiet channel first.',
    steps: [
      { name: 'Install ConnectOnion', text: 'The Slack tokens stay on your computer and are never sent to OpenOnion.', code: 'pip install connectonion' },
      {
        name: 'Create the Slack app and paste its tokens',
        text: 'Open the printed link, choose your workspace and create the app. Then copy the bot token (`xoxb-`) from Install App, and generate an app-level token (`xapp-`) with `connections:write` under Basic Information. Search also needs the user token (`xoxp-`). Slack shows two warnings about a third-party manifest and Socket Mode; both are expected.',
        code: 'co auth slack',
      },
      {
        name: 'Invite the bot and check it',
        text: 'In Slack, type `/invite @YourBot` in each channel the bot should read. `check` tests the tokens and names any missing permission.',
        code: 'co slack check\nco slack channels',
      },
      {
        name: 'Read and search',
        text: 'These commands only read. History works in channels the bot is in.',
        code: 'co slack history ops -n 20\nco slack search "deploy failed" --in ops',
      },
      {
        name: 'Ask your agent',
        text: 'Link the skills, then ask Claude Code or Codex something like "read the last 50 messages in #ops and list the open questions".',
        code: 'co skills link',
      },
      {
        name: 'Reply to a message',
        text: '`receive` prints the next message sent to the bot as one JSON line. `reply` answers in that message\'s thread.',
        code: 'co slack receive\nco slack reply <message-id> "On it."',
      },
    ],
    faq: [
      ['How is this different from the Slack MCP server?', 'Slack\'s own MCP server connects through your MCP client and needs your workspace admin to approve it. `co slack` uses a Slack app you create, and the agent calls it as a shell command. Your workspace may still require approval to install an app.'],
      ['Can the bot read every channel?', 'No. It reads channels it has been invited to. Search is different: it uses your user token, so it finds what you can see in Slack.'],
      ['Can it edit or delete messages, or send files?', 'Not yet. Edit, delete and reactions refuse and send nothing. Replying with a file or picture is not supported on Slack either.'],
      ['Can Claude answer Slack messages on its own?', 'Yes. `co slack consume -- claude -p` runs Claude for each message addressed to the bot and posts what it prints. Anyone who can message the bot can then prompt it, so give that process only the access it needs.'],
    ],
    related: [
      ['Slack CLI', '/cli/slack'],
      ['Connect an AI agent to Telegram, Discord, Feishu or SMS', '/guides/ai-agent-chat-apps'],
      ['CLI vs MCP', '/guides/cli-vs-mcp'],
    ],
    keywords: ['connect Claude Code to Slack', 'Codex Slack', 'Slack CLI for AI agents', 'Claude Code Slack without MCP', 'AI agent Slack bot'],
    updated: UPDATED,
    checked: CHECKED,
  },

  {
    slug: 'claude-code-telegram',
    title: 'Telegram Bot for Claude Code and Codex: Send Notifications and Answer Messages',
    seoTitle: 'Telegram Bot for Claude Code and Codex: Send Notifications and Answer Messages | ConnectOnion',
    description:
      'Create a Telegram bot with BotFather, save its token, and let Claude Code or Codex send notifications or answer messages from your computer with co telegram.',
    answer:
      'Create a bot with @BotFather in Telegram, put its token in `~/.co/keys.env` as `TELEGRAM_BOT_TOKEN`, and run `co telegram check`. Claude Code or Codex can then send messages with `co telegram send`. To have Claude answer people who message the bot, run `co telegram consume -- claude -p`. Sending is stable; receiving and replying are experimental.',
    steps: [
      { name: 'Install ConnectOnion', text: 'Telegram calls go straight to Telegram with your own bot, so they use no OpenOnion credits.', code: 'pip install connectonion' },
      {
        name: 'Create a bot and save its token',
        text: 'Message @BotFather, send `/newbot` and follow the questions. Add the token it gives you to the env file. Treat it as a password.',
        code: '# ~/.co/keys.env\nTELEGRAM_BOT_TOKEN=123456789:your-token',
        lang: 'bash',
      },
      { name: 'Check the bot', text: 'This tests the token and sends nothing.', code: 'co telegram check' },
      {
        name: 'Find your chat ID',
        text: 'A bot cannot start a conversation. Send it a message from your own Telegram account first, then take that message from the queue. The `chat` field is the ID to send to.',
        code: 'co telegram receive\n# {"id":"4242.7","chat":"4242","sender_name":"Ellis Yew","text":"hello",...}',
      },
      {
        name: 'Send a message',
        text: 'This is the useful first job for a coding agent: ask it to message you when a long task finishes.',
        code: 'co telegram send 4242 "The tests passed."',
      },
      {
        name: 'Let Claude answer messages',
        text: '`consume` runs a command for each message, with the message on standard input, and sends back what the command prints. `--once` handles one message and stops, which is the safer first test.',
        code: 'co telegram consume --once claude -p\nco telegram consume -- claude -p',
      },
    ],
    faq: [
      ['Do I need a server or a webhook?', 'No. The listener asks Telegram for new messages from your computer. If the bot already has a webhook, or a second listener uses the same token, Telegram refuses this one.'],
      ['Why does the bot ignore messages in a group?', 'By default Telegram gives a bot only commands, mentions and replies to it. Change that with `/setprivacy` in BotFather, then add the bot to the group again.'],
      ['What if my computer is off?', 'Telegram keeps unread updates for a day. After a shorter break the listener catches up; anything older is lost.'],
      ['Is it safe to let Claude answer everyone?', 'Anyone who finds the bot can send it a prompt. Test with `--once`, and don\'t give the command access to files or accounts that a stranger shouldn\'t reach.'],
    ],
    related: [
      ['Telegram CLI', '/cli/telegram'],
      ['Connect an AI agent to WhatsApp', '/guides/ai-agent-whatsapp'],
      ['Connect an AI agent to Telegram, Discord, Feishu or SMS', '/guides/ai-agent-chat-apps'],
    ],
    keywords: ['connect Claude Code to Telegram', 'Codex Telegram', 'Telegram CLI for AI agents', 'Telegram bot Claude', 'AI agent Telegram bot'],
    updated: UPDATED,
    checked: CHECKED,
  },

  {
    slug: 'claude-code-discord',
    title: 'Discord Bot for Claude Code: Read Channels, Post and Manage a Server',
    seoTitle: 'Discord Bot for Claude Code: Read Channels, Post and Manage a Server | ConnectOnion',
    description:
      'Set up a Discord bot with co discord setup, then let Claude Code or Codex read channels, post messages and manage a server. Server changes preview until you confirm.',
    answer:
      'Create a bot in the Discord Developer Portal, run `co discord setup --yes` and paste its token, then open the install link to add the bot to your server. Claude Code or Codex can read channels and, with your confirmation, post messages and manage channels, roles and members. Server changes show a preview until you add `--yes`. `co discord` is experimental.',
    steps: [
      { name: 'Install ConnectOnion', text: 'The bot token stays on your computer.', code: 'pip install connectonion' },
      {
        name: 'Save the bot token',
        text: 'In the [Discord Developer Portal](https://discord.com/developers/applications), create an application and copy the token from its Bot page. The first command shows where the token will be saved; the second asks for it at a hidden prompt and checks it.',
        code: 'co discord setup\nco discord setup --yes',
      },
      {
        name: 'Add the bot to your server',
        text: 'Open the install link that this prints. It asks for no extra permissions, so grant only what you need in Server Settings.',
        code: 'co discord bot\nco discord server list',
      },
      {
        name: 'Read a channel',
        text: 'Use the IDs from your own results in place of these.',
        code: 'co discord channel list <server-id>\nco discord channel history <channel-id>',
      },
      {
        name: 'Post a message, preview first',
        text: 'Without `--yes` nothing is sent. This is what to ask your agent for: a preview you approve.',
        code: 'co discord channel send <channel-id> "Release 2.1 is out"\nco discord channel send <channel-id> "Release 2.1 is out" --yes',
      },
      {
        name: 'Give the skill to Claude Code and Codex',
        text: 'Then ask something like "summarise today\'s messages in the support channel".',
        code: 'co skills link --only co-discord',
      },
    ],
    faq: [
      ['Which commands send immediately?', '`co discord send` and `co discord reply`. They have no preview. The server, channel, role, member and invite commands do, until you add `--yes`.'],
      ['Can I use my own Discord account instead of a bot?', 'Discord forbids automating a personal account and may close it. Use a bot.'],
      ['Can the agent moderate a server?', 'Yes, within the permissions you grant. It can list members, change roles, set timeouts, and kick or ban. To change a role, the bot\'s own role must sit above it.'],
      ['Does it need a public address?', 'No. The bot connects out to Discord from your computer.'],
    ],
    related: [
      ['Connect Codex to Discord', '/guides/codex-discord'],
      ['Discord CLI', '/cli/discord'],
      ['Connect Claude Code or Codex to Slack Without an MCP Server', '/guides/claude-code-slack'],
      ['Connect an AI agent to Telegram, Discord, Feishu or SMS', '/guides/ai-agent-chat-apps'],
    ],
    keywords: ['connect Claude Code to Discord', 'Codex Discord', 'Discord CLI for AI agents', 'Discord bot Claude', 'AI agent Discord server management'],
    updated: UPDATED,
    checked: CHECKED,
  },

  {
    slug: 'claude-code-google-drive',
    title: 'How to connect Claude Code or Codex to Google Drive',
    seoTitle: 'Google Drive CLI for Claude Code or Codex | ConnectOnion',
    description:
      'Use the Google Drive CLI (gdrive CLI) from Claude Code or Codex to upload and download large files. Docs arrive as Markdown; file bytes stay out of the model context.',
    answer:
      'Run `co auth google` once, then Claude Code or Codex can use this Google Drive CLI, also called a gdrive CLI: find files with `co gdrive search`, download them with `co gdrive get` and upload with `co gdrive put`. The CLI reads and writes the local file, so a large upload or download is not limited by an MCP payload or a model\'s context window. Downloads resume after an interruption. A Google Doc downloads as Markdown and a Google Sheet as CSV, which a coding agent can read directly. You don\'t create a Google Cloud project.',
    steps: [
      { name: 'Install ConnectOnion and sign in', text: 'Skip `co init` if you have run it on this computer before.', code: INSTALL },
      {
        name: 'Connect your Google account',
        text: 'The same sign-in covers Gmail, Calendar and YouTube. If you connected Google before Drive was added, run it once more, because an old sign-in cannot gain new access on its own.',
        code: 'co auth google',
      },
      {
        name: 'Find a file',
        text: 'Search matches the start of words in the file name. For a file called HelloWorld, "Hello" finds it and "World" does not. It does not search inside documents.',
        code: 'co gdrive search "Q3 budget"',
      },
      {
        name: 'Download it',
        text: 'Use a full file ID, or a row number together with the listing ID printed above the rows. The file streams to disk. If the download is interrupted, run the same command again to resume. An existing local file is never replaced; the new copy gets a number in its name.',
        code: 'co gdrive get 1 --listing <listing-id> --to ./notes/',
      },
      {
        name: 'Ask your agent',
        text: 'Link the skills, then try "download the project brief from my Drive and turn it into a task list".',
        code: 'co skills link',
      },
      { name: 'Upload the result', text: '`put` uploads the local file at once with Drive\'s resumable upload protocol, so check the file first.', code: 'co gdrive put report.pdf --name "Q3 report.pdf"' },
    ],
    faq: [
      ['Is there a Google Drive CLI?', '`co gdrive` is a Google Drive CLI, also called a gdrive CLI. After `co auth google`, you or Claude Code or Codex can search, download and upload from the terminal.'],
      ['Can this gdrive CLI upload and download large files?', 'Yes. `co gdrive get` streams a download to disk and resumes after an interruption. `co gdrive put` uploads from the local file with Drive\'s resumable upload protocol.'],
      ['Why use the CLI instead of putting the file in the model context?', 'The CLI reads and writes the local file directly. A large upload or download is not limited by an MCP payload or a model\'s context window.'],
      ['What format do Google files arrive in?', 'Docs become Markdown, Sheets become CSV (first sheet only), and Slides and Drawings become PDF. Other files download unchanged. Folders and Forms cannot be downloaded.'],
      ['Can ChatGPT use this too?', 'Codex can, because it runs commands on your computer. ChatGPT in a browser cannot run `co`; use its own Google Drive connection there.'],
      ['Can the agent delete my files?', '`co gdrive rm` moves a file to the Drive trash at once, and Drive deletes it after 30 days. Keep command approval on if you don\'t want that to run without you.'],
      ['Can it edit a cell in a Google Sheet?', 'Not with `co gdrive`, which works with whole files. [co gsheet](/guides/claude-code-google-sheets), in the 1.9.9 preview, reads and writes rows.'],
      ['How is this different from Google Drive\'s MCP server?', 'An MCP server is set up in each client. `co gdrive` is one command that any agent with a shell can run. See [CLI vs MCP](/guides/cli-vs-mcp).'],
    ],
    related: [
      ['Google Drive CLI', '/cli/gdrive'],
      ['Connect Claude Code or Codex to Gmail', '/guides/claude-code-gmail'],
      ['Let Claude Code or Codex search, download and upload Synology NAS files', '/guides/claude-code-synology'],
    ],
    keywords: ['google drive cli', 'gdrive cli', 'Google Drive CLI for AI agents', 'connect Claude Code to Google Drive', 'Codex Google Drive', 'large file Google Drive upload', 'AI agent read Google Docs', 'Google Docs to Markdown CLI'],
    updated: '2026-12-23',
    checked: CHECKED,
  },

  {
    slug: 'claude-code-synology',
    title: 'Let Claude Code or Codex Search, Download and Upload Synology NAS Files',
    seoTitle: 'Let Claude Code or Codex Search, Download and Upload Synology NAS Files | ConnectOnion',
    description:
      'Let Claude Code or Codex search, download and upload Synology NAS files over HTTPS or QuickConnect with co syno. This is file access from your computer, not installing Claude Code on the NAS.',
    answer:
      'Run `co syno login` with your NAS address or QuickConnect ID and a DSM account. Claude Code or Codex can then list folders, search by file name, download, upload and create expiring share links with `co syno`. Nothing is installed on the NAS and you don\'t need SSH. This page is about reaching NAS files from Claude Code or Codex on your computer. It does not install or run Claude Code on the Synology itself. Create a separate DSM user that can open only the folders the agent needs.',
    steps: [
      {
        name: 'Install ConnectOnion with the Synology extra',
        text: 'File commands work without the extra. It adds the system keyring and the optional monitoring adapters.',
        code: "pip install 'connectonion[synology]'",
      },
      {
        name: 'Make a DSM user for the agent',
        text: 'In DSM, open Control Panel, then User & Group. Give the new user access to File Station and only the shared folders you choose. The agent can never reach more than this user can.',
      },
      {
        name: 'Sign in',
        text: 'Use the HTTPS address or a QuickConnect ID. The password is asked for at a prompt. If the user has two-factor sign-in, you are asked for the code as well.',
        code: 'co syno login --name home --url https://nas.example:5001 --username agent\n# or\nco syno login --name home --quickconnect YOUR_ID --username agent',
      },
      { name: 'List and search', text: 'Paths start at a shared folder. Search looks at file names, not contents, and includes subfolders.', code: 'co syno ls\nco syno search invoice --in /home/docs --type file' },
      {
        name: 'Copy files in both directions',
        text: 'The local folder must already exist. Existing files are kept unless you add `--overwrite`. `--dry-run` shows an upload without copying anything.',
        code: 'co syno download /home/docs/invoice.pdf --to ./Downloads/\nco syno upload ./report.pdf /home/docs/ --dry-run\nco syno upload ./report.pdf /home/docs/',
      },
      {
        name: 'Ask your agent',
        text: 'Link the skills, then ask Claude Code or Codex for a job such as "find this year\'s invoices on the NAS and list the totals".',
        code: 'co skills link',
      },
      {
        name: 'Create a share link that expires',
        text: 'Anyone with the link can open the file until that date, unless you add `--password`.',
        code: 'co syno share create /home/docs/report.pdf --expires 2027-01-31',
      },
    ],
    faq: [
      ['Does it work away from home?', 'Yes, with QuickConnect or an HTTPS address you can reach from outside. An address on your home network stops working when you leave it.'],
      ['My NAS uses its own certificate. Can I skip the check?', 'No. Certificates are always verified. For a private certificate authority, pass its file with `--ca-cert`.'],
      ['Can the agent see disk health and storage?', 'Yes, after you set up monitoring. `co syno storage` and `co syno network` need SNMP, and `co syno service list` needs SSH. Both are optional and neither is switched on for you.'],
      ['Do my files pass through OpenOnion?', 'No. Your computer talks to the NAS directly, or through Synology\'s own relay when you use QuickConnect. Whatever the agent reads goes to the AI model you use with it.'],
      ['Can I run Claude Code on a Synology NAS?', 'This guide does not cover that. `co syno` lets Claude Code or Codex on your computer search, download and upload files on the NAS. Nothing is installed on the NAS.'],
    ],
    related: [
      ['Synology MCP server or CLI? Choosing a NAS connection', '/guides/synology-mcp'],
      ['Synology NAS without SSH: Find and transfer files', '/guides/synology-without-ssh'],
      ['Synology QuickConnect CLI: Sign in and verify access', '/guides/synology-quickconnect-cli'],
      ['Codex and Synology NAS: Review files before upload', '/guides/codex-synology'],
      ['Synology NAS CLI', '/cli/synology'],
      ['Connect Claude Code or Codex to Google Drive', '/guides/claude-code-google-drive'],
      ['Give an AI agent a logged-in browser', '/guides/ai-agent-browser'],
    ],
    keywords: ['Claude Code Synology NAS files', 'search Synology NAS with Claude Code', 'Codex Synology download upload', 'Synology NAS AI agent files', 'QuickConnect CLI'],
    updated: UPDATED,
    checked: CHECKED,
  },
]
