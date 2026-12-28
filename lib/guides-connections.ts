/**
 * Two comparison guides (Linear, Google Drive from the command line) and one guide for each
 * experimental connector people already search for. Every command here is in the help of the
 * version named in `checked`. A page says "experimental" and where to report a problem. It does
 * not say how the connector was tested: that goes stale, so it is not a claim for a page.
 */
import type { Guide } from './guides'

const UPDATED = '2026-12-25'

export const CONNECTION_GUIDES: Guide[] = [
  {
    slug: 'linear-cli-for-ai-agents',
    title: 'Which Linear CLI should your AI agent use?',
    seoTitle: 'Linear CLI for AI Agents: co linear, linear-cli or MCP | ConnectOnion',
    description:
      'Compare three ways to give Claude Code, Codex or another agent your Linear issues: co linear, the open-source linear-cli, and Linear\'s own MCP server.',
    answer:
      'Linear\'s own way in for agents is an MCP server. For a command, there are open-source tools. Pick `co linear` if you want the agent to show every change before it happens: creating, updating and commenting only print a preview until the command includes `--yes`. Pick [schpet/linear-cli](https://github.com/schpet/linear-cli) if you want branches and pull requests tied to issues. Pick [Linear\'s MCP server](https://linear.app/docs/mcp) if your client has no shell or you want OAuth instead of an API key.',
    steps: [
      {
        name: 'Compare the three',
        text: '| | `co linear` | `linear-cli` by schpet | Linear MCP server |\n|---|---|---|---|\n| Made by | ConnectOnion | Open-source project | Linear |\n| Sign-in | Personal API key | API key or OAuth | OAuth or API key |\n| Preview before a change | Every create, update and comment | Not described as a general mode | Your client\'s approval prompt |\n| Git branches and pull requests | No | Yes | No |\n| Projects, cycles, documents | Lists projects only | Yes | Projects |\n| Works in a script or cron job | Yes | Yes | Needs an MCP client |',
      },
      { name: 'Set up co linear', text: 'In Linear, open Settings, then Security & access, then Personal API keys. `--secret` stores the key encrypted. `check` shows the workspace and the person the key acts as.', code: 'pip install connectonion\nco init\nco env set LINEAR_API_KEY lin_api_... --secret\nco linear check' },
      { name: 'Give the agent a read it can check', text: 'Issues have the names you already use, such as `ENG-123`. Add `--json` when a script reads the result.', code: 'co linear issues --mine\nco linear issues --team ENG --state "In Progress" --json\nco linear issue ENG-123' },
      { name: 'Let it propose a change', text: 'Without `--yes` nothing changes in Linear. A team, label or person that does not exist stops the command and lists the valid names, so the agent can correct itself.', code: 'co linear update ENG-123 --state Done\nco linear comment ENG-123 "Fixed in #42"' },
      { name: 'Approve it', text: 'Read the preview, then run the same command with `--yes`. Linear notifies the people who follow the issue.', code: 'co linear update ENG-123 --state Done --yes' },
    ],
    faq: [
      ['Does Linear have an official CLI?', 'Linear\'s documentation describes an MCP server for agents and does not mention a CLI of its own. The Linear CLIs you find are made by others, `co linear` included.'],
      ['Linear CLI vs MCP: which costs less context?', 'It depends on your client. A CLI adds nothing until the agent runs `co linear --help`. Some MCP clients load every tool definition first, and others load them on demand. See [CLI vs MCP](/guides/cli-vs-mcp).'],
      ['What can co linear not do?', 'It cannot delete or archive an issue, edit labels or handle cycles. Listings return at most 250 records.'],
      ['Can OpenClaw or another agent use it?', 'Any agent that can run a shell command can use it. `co skills link` adds the bundled skill to Claude Code and Codex only.'],
    ],
    related: [
      ['Connect Claude Code or Codex to Linear', '/guides/claude-code-linear'],
      ['Linear CLI reference', '/cli/linear'],
      ['Turn meeting notes into Linear issues', '/guides/meeting-notes-to-linear-issues'],
      ['CLI vs MCP', '/guides/cli-vs-mcp'],
    ],
    keywords: ['linear cli', 'linear cli for agents', 'linear cli for claude code', 'linear cli vs mcp', 'linear command line tool'],
    updated: UPDATED,
    checked: 'co linear checked against the help text of ConnectOnion 1.9.8. The other two are described from their own documentation, read on 9 and 24 December 2026.',
  },
  {
    slug: 'google-drive-command-line',
    title: 'How to upload and download Google Drive files from the command line on Linux and Mac',
    seoTitle: 'Google Drive Command Line: Upload and Download on Linux, Mac | ConnectOnion',
    description:
      'Upload and download Google Drive files from a Linux or Mac terminal without creating a Google Cloud project. Compare co gdrive with rclone and Google\'s gwscli.',
    answer:
      'Run `co auth google` once, then `co gdrive get` downloads a file and `co gdrive put` uploads one. You do not create a Google Cloud project. Use it for single files, by hand or from an agent such as Claude Code. To keep whole folders in sync, use [rclone](https://rclone.org/drive/).',
    steps: [
      {
        name: 'Pick the right tool',
        text: '| | `co gdrive` | `rclone` | Google\'s `gwscli` |\n|---|---|---|---|\n| Your own Google Cloud project | Not needed | Needed: its shared client ID is being retired | Needed |\n| Sync a folder | No | Yes | No sync command in its guide |\n| Resume a download | Yes | Its Drive page does not say | Not described |\n| Google Docs become | Markdown | docx by default | The format you choose |\n| Machine with no browser | No: sign in on the computer that has the browser | Yes, with its remote setup | Yes, with a token you supply |',
      },
      { name: 'Install and sign in', text: 'You need Python 3.11 or newer. The sign-in page opens in the browser of the same computer.', code: 'pip install connectonion\nco init\nco auth google' },
      { name: 'Find the file', text: 'Search matches the start of words in a file name. Each result shows a row number, and the list has its own ID.', code: 'co gdrive\nco gdrive search "Q3 budget"' },
      { name: 'Download it', text: 'Use the full file ID, or a row number with its listing ID. The file is written to disk as it arrives and its size and checksum are compared with Drive\'s. If the connection drops, run the same command again and it continues.', code: 'co gdrive get <file-id> --to ~/Downloads\nco gdrive get 1 --listing <listing-id>' },
      { name: 'Upload a file', text: 'The upload starts at once and goes to the top level of your Drive. Run the command once per file.', code: 'co gdrive put report.pdf --name "Q3 report.pdf"' },
      { name: 'Use it in a script', text: 'Progress goes to stderr, so stdout stays clean. `--quiet` turns the progress lines off.', code: 'co gdrive get <file-id> --to ./data --quiet' },
    ],
    faq: [
      ['Is there an official Google Drive client for Linux?', 'Google\'s [Workspace command-line tool](https://developers.google.com/workspace/guides/workspace-cli) runs on Linux and covers Drive. It needs your own Google Cloud project and OAuth client. It does not sync folders the way the desktop app does on Mac and Windows.'],
      ['Can I use co gdrive on a server over SSH?', 'Not for the sign-in: `co auth google` has to run on the same computer as the browser. For a server, rclone\'s remote setup is the better choice.'],
      ['Can it upload a folder?', 'No. `co gdrive put` takes one file. Pack the folder first with `tar`, or use rclone.'],
      ['Why does rclone ask for my own client ID now?', 'Its documentation says the shared client ID is being retired during 2026 and that you now have to create your own.'],
      ['Can Claude Code run these commands?', 'Yes. See [Google Drive CLI for Claude Code or Codex](/guides/claude-code-google-drive).'],
    ],
    related: [
      ['Google Drive CLI for Claude Code or Codex', '/guides/claude-code-google-drive'],
      ['Google Drive CLI reference', '/cli/gdrive'],
      ['Google Workspace CLI', '/guides/google-workspace-cli'],
      ['Synology NAS files from the terminal', '/guides/claude-code-synology'],
    ],
    keywords: ['google drive command line', 'google drive cli linux', 'google drive command line upload', 'google drive download from terminal', 'google drive upload from terminal'],
    updated: UPDATED,
    checked: 'co gdrive checked against the help text of ConnectOnion 1.9.8. rclone and gwscli are described from their own documentation, read on 23 and 24 December 2026.',
  },

]
