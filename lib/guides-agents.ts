import type { Guide } from './guides'

/**
 * One guide per coding agent, plus the apps that had no guide.
 *
 * The agent pages exist because the agents differ: where they look for skills,
 * what they block, and how they run without a person. Do not copy an app guide
 * and swap the agent's name; add the difference to the agent's page instead.
 * Screenshots in public/guides-img are real runs that show public or preview data.
 */

const UPDATED = '2026-12-22'
const RAN = 'Screenshots are from ConnectOnion 1.9.9a5 on a Mac. Commands were checked against the stable 1.9.8 help.'
const INSTALL = 'pip install connectonion\nco init\nco skills link'
const img = (name: string, alt: string) => ({ src: `/guides-img/${name}.png`, alt })

export const AGENT_GUIDES: Guide[] = [
  {
    slug: 'connect-claude-code-to-apps',
    title: 'How to connect Claude Code to Gmail, Slack, Notion and other apps',
    seoTitle: 'Connect Claude Code to your apps from the CLI | ConnectOnion',
    description:
      'Give Claude Code one command line for Gmail, Slack, Notion, YouTube and more. Install co, link its skills, then allow only the commands you trust.',
    answer:
      'Install ConnectOnion, run `co skills link`, and Claude Code can use your apps through its normal Bash tool. There is no MCP server to add. Connect each app once, for example with `co auth google`. Claude Code asks before it runs a command; for unattended runs, allow only the exact commands you need with `--allowedTools`.',
    steps: [
      { name: 'Install co and link its skills', text: '`co skills link` puts ConnectOnion\'s skills in `~/.claude/skills`. They tell Claude Code which `co` command to use for a job.', code: INSTALL },
      { name: 'Connect an app', text: 'One Google sign-in covers Gmail, Calendar, Drive and YouTube. See [all app guides](/guides) for the others.', code: 'co auth google' },
      { name: 'Ask in plain words', text: 'Open Claude Code and ask for a result, not a command: "Use co to list my unread Gmail and tell me what needs a reply." Claude Code shows each command and waits for your approval.' },
      {
        name: 'Allow reading, keep approval for sending',
        text: 'Add rules to `.claude/settings.json` for commands that only read. Anything else, such as sending mail, still asks.',
        lang: 'json',
        code: '{\n  "permissions": {\n    "allow": ["Bash(co gmail inbox *)", "Bash(co gmail read *)", "Bash(co gmail search *)"]\n  }\n}',
      },
      {
        name: 'Run it without a person',
        text: 'With `claude -p` there is nobody to approve, so a command that is not allowed is refused. Allow the one it needs.',
        code: 'claude -p "Use co to find how many subscribers the YouTube channel @YouTube has. One sentence." --allowedTools "Bash(co youtube *)"',
        image: img('claude-code', 'Claude Code in print mode runs co youtube and answers that the channel has about 46.9 million subscribers'),
      },
    ],
    faq: [
      ['Do I need an MCP server?', 'No. Claude Code already has a shell, and `co` is a program it can run. Your existing MCP servers can stay; see [CLI vs MCP](/guides/cli-vs-mcp).'],
      ['Can Claude Code send email without asking me?', 'Only if you allow it. A rule such as `Bash(co gmail *)` covers sending as well as reading, so list the read commands one by one.'],
      ['Does this use my Claude subscription?', 'Claude Code uses your own Claude account as usual. Most `co` commands call the app directly and use no model.'],
      ['Does it work in the Claude app or on claude.ai?', 'No. It needs an agent that can run commands on your computer.'],
    ],
    related: [
      ['Connect Claude Code or Codex to Gmail', '/guides/claude-code-gmail'],
      ['Connect Claude Code or Codex to Slack Without an MCP Server', '/guides/claude-code-slack'],
      ['Connect Codex to your apps', '/guides/connect-codex-to-apps'],
      ['Google Search CLI for coding agents', '/guides/google-search-cli'],
    ],
    keywords: ['connect Claude Code to apps', 'Claude Code CLI tools', 'Claude Code without MCP', 'Claude Code Gmail Slack Notion', 'claude -p allowedTools'],
    updated: UPDATED,
    checked: RAN,
  },
  {
    slug: 'connect-codex-to-apps',
    title: 'How to connect Codex to Gmail, Slack, Notion and other apps',
    seoTitle: 'Connect Codex to your apps from the CLI | ConnectOnion',
    description:
      'Codex can use Gmail, Slack, Notion and YouTube through the co command, but its sandbox blocks the network. One narrow rule fixes that. Tested steps.',
    answer:
      'Install ConnectOnion and run `co skills link`, which also links the skills into `~/.codex/skills`. The step people miss is the sandbox: in our test with a clean Codex setup, `co` failed with a network error until we added a rule. Add a `prefix_rule` for the `co` commands you trust, and Codex runs those outside the sandbox while everything else stays inside.',
    steps: [
      { name: 'Install co and link its skills', text: 'Connect the app you want as well, for example with `co auth google`.', code: INSTALL + '\nco auth google' },
      {
        name: 'Recognise the sandbox error',
        text: 'Without a rule, a command that needs the internet fails inside Codex even though it works in your own terminal. We saw "YouTube request failed" from `co youtube` and "could not connect" from `co search`. Signing in again does not help.',
      },
      {
        name: 'Allow the commands you trust',
        text: 'Create `~/.codex/rules/default.rules`. Each rule matches the start of a command, so the first one covers only `co youtube`. Restart Codex afterwards. Rules are an [experimental Codex feature](https://developers.openai.com/codex/rules).',
        lang: 'python',
        code: 'prefix_rule(pattern=["co", "youtube"], decision="allow")\nprefix_rule(pattern=["co", "gmail", "inbox"], decision="allow")\nprefix_rule(pattern=["co", "gmail", "read"], decision="allow")\nprefix_rule(pattern=["co", "gmail", "send"], decision="prompt")',
      },
      {
        name: 'Check a rule before you rely on it',
        text: 'This prints the decision and the rule that matched, without running the command.',
        code: 'codex execpolicy check --rules ~/.codex/rules/default.rules -- co youtube channel @YouTube',
      },
      {
        name: 'Ask Codex',
        text: '`codex exec` runs one request and exits, which suits scripts and scheduled jobs.',
        code: 'codex exec "Use co to find how many subscribers the YouTube channel @YouTube has. One sentence."',
        image: img('codex', 'codex exec runs co and answers that the YouTube channel has 46.9 million subscribers'),
      },
    ],
    faq: [
      ['Why does co work in my terminal but fail in Codex?', 'Codex runs commands in a sandbox that can block network access. A `prefix_rule` with `decision="allow"` runs the matching command outside it.'],
      ['Should I turn the sandbox off instead?', 'No. That removes the protection for every command. A narrow rule changes only the command you name.'],
      ['Can ChatGPT in a browser use this?', 'No. It cannot run a program on your computer. Codex can.'],
      ['Can co use the connectors I added in Codex?', 'Yes. [`co mcp`](/guides/codex-mcp-from-terminal) calls them from any terminal.'],
    ],
    related: [
      ['Connect Codex to WeChat', '/guides/codex-wechat'],
      ['Connect Codex to Feishu', '/guides/codex-feishu'],
      ['Connect Codex to Gmail', '/guides/codex-gmail'],
      ['Use your Codex MCP servers from the terminal', '/guides/codex-mcp-from-terminal'],
      ['Connect Claude Code or Codex to Gmail', '/guides/claude-code-gmail'],
      ['Connect Claude Code to your apps', '/guides/connect-claude-code-to-apps'],
      ['Google Search CLI for coding agents', '/guides/google-search-cli'],
    ],
    keywords: ['connect Codex to apps', 'Codex CLI Gmail', 'Codex sandbox network error', 'Codex prefix_rule', 'codex exec tools'],
    updated: UPDATED,
    checked: RAN + ' The sandbox test used codex-cli 0.179.0.',
  },
  {
    slug: 'connect-opencode-to-apps',
    title: 'How to connect OpenCode to Gmail, Slack, Notion and other apps',
    seoTitle: 'Connect OpenCode to your apps from the CLI | ConnectOnion',
    description:
      'OpenCode finds the co skills on its own, so it can use Gmail, Slack, Notion and YouTube with no plugin or MCP server. Tested with a free model.',
    answer:
      'Install ConnectOnion and run `co skills link`. OpenCode also reads `~/.claude/skills`, the folder that command fills, so it finds the skills with no OpenCode setting. In our test OpenCode listed the `co` skills and ran `co youtube` with one of its free models. You need no plugin and no MCP server.',
    steps: [
      { name: 'Install co and link its skills', text: 'The link goes to the Claude Code and Codex folders. OpenCode reads the Claude Code one, whether or not you use Claude Code.', code: INSTALL },
      { name: 'Connect an app', text: 'For example, one Google sign-in for Gmail, Calendar, Drive and YouTube.', code: 'co auth google' },
      { name: 'Check that OpenCode sees the skills', text: 'You should get names such as co-google, co-slack and co-notion.', code: 'opencode run "List the names of the available skills that start with co-. Names only."' },
      {
        name: 'Ask for something',
        text: '`opencode run` answers one request and exits. Choose a model with `-m`; `opencode models` lists yours.',
        code: 'opencode run -m opencode/deepseek-v4.1-flash-free "Use co to find how many subscribers the YouTube channel @YouTube has. One sentence."',
        image: img('opencode', 'opencode run uses co youtube and answers that the channel has 46,900,000 subscribers'),
      },
      {
        name: 'Decide what it may run',
        text: 'Set shell permissions in `opencode.json` so that sending and deleting always ask. The setting names changed between OpenCode versions 1 and 2, so copy the form for your version from the [OpenCode permission docs](https://opencode.ai/docs/permissions).',
      },
    ],
    faq: [
      ['Do I need Claude Code installed?', 'No. Only the `~/.claude/skills` folder matters, and `co skills link` fills it.'],
      ['OpenCode does not find the skills. What should I check?', 'Run `co skills link` again and look for folders that start with `co-` in `~/.claude/skills`. Then start a new OpenCode session.'],
      ['Can a free model do this?', 'It handled our one-step test. Try it on your own task before you let it send anything.'],
      ['Which apps work?', 'Every app in the [guides](/guides), because OpenCode runs the same `co` commands.'],
    ],
    related: [
      ['Connect OpenCode to WeChat', '/guides/opencode-wechat'],
      ['Connect OpenCode to Feishu', '/guides/opencode-feishu'],
      ['Connect OpenCode to Gmail', '/guides/opencode-gmail'],
      ['Connect Codex to your apps', '/guides/connect-codex-to-apps'],
      ['DeepSeek Harness with Telegram and GitHub', '/guides/deepseek-harness-integrations'],
      ['Connect Hermes Agent to your apps', '/guides/connect-hermes-agent-to-apps'],
      ['All app guides', '/guides'],
    ],
    keywords: ['connect OpenCode to Gmail', 'OpenCode CLI tools', 'OpenCode skills', 'OpenCode without MCP', 'opencode run'],
    updated: UPDATED,
    checked: RAN + ' Tested with OpenCode 1.19.6.',
  },
  {
    slug: 'connect-hermes-agent-to-apps',
    title: 'How to connect Hermes Agent to Gmail, Slack, Notion and other apps',
    seoTitle: 'Connect Hermes Agent to your apps from the CLI | ConnectOnion',
    description:
      'Point Hermes Agent at the co skills with one setting, so it can use Gmail, Slack, Notion and more from its shell. Includes what to know before running cron jobs.',
    answer:
      'Hermes Agent keeps its skills in `~/.hermes/skills` and does not look in the Claude Code folder. Install ConnectOnion, run `co skills link`, then add `~/.claude/skills` to `skills.external_dirs` in `~/.hermes/config.yaml`. Hermes then lists the `co` skills and can run `co` for your apps from its terminal tool.',
    steps: [
      { name: 'Install co and link its skills', text: 'Connect an app too, for example with `co auth google`.', code: INSTALL + '\nco auth google' },
      {
        name: 'Tell Hermes where the skills are',
        text: 'Add this to `~/.hermes/config.yaml`. If the file already has a `skills:` section, add only the last two lines to it.',
        lang: 'yaml',
        code: 'skills:\n  external_dirs:\n    - ~/.claude/skills',
      },
      {
        name: 'Check that they appear',
        text: 'The source column says `external` for skills that Hermes reads from another folder.',
        code: 'hermes skills list | grep co-',
        image: img('hermes', 'hermes skills list shows sixteen co skills with source external and status enabled'),
      },
      { name: 'Ask for something', text: 'On a terminal, `-q` opens a chat with your question. Add `--oneshot` to answer and exit.', code: 'hermes chat --oneshot -q "Use co to list my unread Gmail and tell me what needs a reply."' },
      {
        name: 'Keep scheduled jobs careful',
        text: 'Hermes can run jobs on a schedule. By default it refuses commands it considers dangerous when nobody is there to approve them. That check looks for risky shell commands, so do not count on it to stop an email. Give a scheduled job read-only instructions.',
      },
    ],
    faq: [
      ['Can Hermes change the co skills?', 'Yes. Its docs say an external folder is not protected from writing. If it edits one, run `co skills link` again or reinstall ConnectOnion to get the original back.'],
      ['Hermes already connects to WhatsApp and Slack. Why use co?', 'Hermes\' own messaging lets you talk to Hermes from those apps. `co` lets Hermes work with your accounts: search your mail, read a Drive file or check your calendar.'],
      ['Which model does it need?', 'Any model you have set up in Hermes that can use its terminal tool.'],
    ],
    related: [
      ['DeepSeek Harness with Telegram and GitHub', '/guides/deepseek-harness-integrations'],
      ['Connect Hermes Agent to WeChat', '/guides/hermes-agent-wechat'],
      ['Connect Hermes Agent to Feishu', '/guides/hermes-agent-feishu'],
      ['Connect Hermes Agent to Gmail', '/guides/hermes-agent-gmail'],
      ['Connect OpenCode to your apps', '/guides/connect-opencode-to-apps'],
      ['All app guides', '/guides'],
      ['What is an agent CLI harness?', '/guides/what-is-an-agent-cli-harness'],
    ],
    keywords: ['connect Hermes Agent to Gmail', 'Hermes Agent skills', 'Hermes external_dirs', 'Hermes Agent CLI tools', 'Nous Research Hermes Agent apps'],
    updated: UPDATED,
    checked: 'Skill discovery was checked with Hermes Agent 0.23.4. We have not yet recorded a full model run on Hermes.',
  },

  {
    slug: 'wechat-ai-agent',
    title: 'How to connect WeChat to Codex, Claude Code, Hermes or OpenClaw',
    seoTitle: 'Connect WeChat to Codex, Claude Code, Hermes or OpenClaw',
    description:
      'Two ways to connect WeChat to an AI agent: message Codex, Claude Code, Hermes or OpenClaw from WeChat, or let the agent read your chats. What each needs.',
    answer:
      'People mean two different things by this. **To message an agent from WeChat**, use WeChat\'s ClawBot channel, also called iLink. OpenClaw and Hermes connect to it with a QR code. Codex and Claude Code need an open-source bridge such as cc-connect. **To let an agent read your WeChat history**, use `co wechat` on a Mac. It is read-only. ConnectOnion does only the second one today: you can\'t talk to it from WeChat yet.',
    steps: [
      {
        name: 'Pick the one you need',
        text: '| You want to | Use | Good to know |\n| --- | --- | --- |\n| Message OpenClaw from WeChat | Tencent\'s OpenClaw plugin | Direct chats only, no groups |\n| Message Hermes from WeChat | The Weixin option in `hermes gateway setup` | Personal WeChat; WeCom is a separate setup |\n| Give Codex or Claude Code work from WeChat | cc-connect or a similar bridge | Direct chats only; limit who may use it |\n| [Let WorkBuddy read your WeChat history](/guides/workbuddy-wechat) | `co wechat` on a Mac if WorkBuddy can run local commands (untested) | Read-only |\n| Let Codex or Claude Code read your WeChat history | `co wechat` | Mac only, read-only |\n| Put an agent in a group chat | A Feishu or Lark bot | Works in groups, no public address |',
      },
      {
        name: 'OpenClaw: message it from WeChat',
        text: 'The plugin is maintained by Tencent\'s Weixin team. Run this on the machine where OpenClaw runs, then scan the code with WeChat. The [OpenClaw WeChat page](https://docs.openclaw.ai/channels/wechat) lists the version limits and explains who can reach your bot.',
        code: 'npx -y @tencent-weixin/openclaw-weixin-cli install\nopenclaw channels login --channel openclaw-weixin',
      },
      {
        name: 'Hermes: message it from WeChat',
        text: 'Choose **Weixin** in the setup and scan the code. This is personal WeChat. See the [Hermes Weixin page](https://hermesagent.com/docs/user-guide/messaging/weixin).',
        code: 'hermes gateway setup',
      },
      {
        name: 'Codex or Claude Code: add a bridge',
        text: 'Neither has a WeChat channel built in, so a program on your computer passes the messages along. [cc-connect](https://github.com/chenhg5/cc-connect) is one that supports both. Install it and set up a project for your agent, then link WeChat with the command below. Set `allow_from` to your own user ID: its [WeChat guide](https://github.com/chenhg5/cc-connect/blob/main/docs/weixin.md) says an empty value lets anyone in.',
        code: 'cc-connect weixin setup --project my-project',
      },
      {
        name: 'Let Codex or Claude Code read your WeChat history',
        text: 'The bridges above only see messages sent to the bot. To search your own chats or summarise a group, use `co wechat` on a Mac. The first run asks for Full Disk Access and captures the database keys, which runs a re-signed copy of WeChat. Read [the risks and the full steps](/guides/claude-code-wechat) first.',
        code: 'pip install connectonion\nco init\nco skills link\nco wechat',
      },
      {
        name: 'Need it in a group? Use Feishu or Lark',
        text: 'The WeChat channel has no way to add the bot to a group. `co feishu` creates a bot in your Feishu workspace that you can add to one, and Codex or Claude Code answers there. See the [Feishu guide](/guides/claude-code-feishu).',
        code: 'co auth feishu\nco feishu consume --once -- codex exec -',
      },
    ],
    faq: [
      ['Can I message ConnectOnion from WeChat?', 'Not yet. `co wechat` only reads. The request is public in [issue #3266](https://github.com/openonion/connectonion/issues/3266), "talk to your ConnectOnion agent from WeChat through the ClawBot plugin".'],
      ['Can the agent join a WeChat group?', 'Not through this channel. The OpenClaw and cc-connect docs both say it handles direct chats only.'],
      ['Can my WeChat account be banned?', 'Nobody can promise it won\'t. ClawBot is WeChat\'s own channel. Tools that imitate the WeChat app are not. `co wechat` never sends anything, but its key step runs a re-signed copy of WeChat, which Tencent does not support.'],
      ['Is there a WeChat MCP server in ConnectOnion?', 'No. `co wechat` is a command, so an agent with a shell can use it with no server to set up. See [CLI vs MCP](/guides/cli-vs-mcp).'],
      ['Can Doubao read my WeChat chats with this?', 'We have not tested Doubao. `co wechat` works with an agent that can run commands on your Mac, such as Codex or Claude Code.'],
    ],
    related: [
      ['中文版：微信怎么接入 Codex、Claude Code、Hermes 和 OpenClaw', '/zh/guides/wechat-ai-agent'],
      ['Let Claude Code or Codex read your WeChat chats', '/guides/claude-code-wechat'],
      ['Connect Claude Code or Codex to Feishu or Lark', '/guides/claude-code-feishu'],
      ['Connect an AI agent to WhatsApp', '/guides/ai-agent-whatsapp'],
    ],
    keywords: ['connect WeChat to Codex', 'Claude Code WeChat', 'Codex WeChat channel', 'Hermes Agent WeChat', 'OpenClaw WeChat', 'WeChat ClawBot', 'WeChat AI agent'],
    updated: '2026-12-23',
    checked: 'The co commands were checked against the ConnectOnion 1.9.8 help. The OpenClaw, Hermes and cc-connect steps come from their public docs, and we have not run them ourselves.',
  },
  {
    slug: 'claude-code-wechat',
    title: 'How to let Claude Code or Codex read your WeChat chats on a Mac',
    seoTitle: 'WeChat CLI for Codex and Claude Code: read chats on a Mac',
    description:
      'Read and summarise your own WeChat for Mac chat history with Claude Code, Codex, OpenCode or Hermes. Read-only on a Mac: it cannot send, reply, or act as a WeChat bot.',
    answer:
      'On a Mac, `co wechat` reads your own WeChat chat history from the files WeChat keeps on your computer. Claude Code, Codex and other agents can then search it, read a chat and summarise it. It is read-only: it cannot send a message, auto-reply, or let you control Claude Code from WeChat. Setup needs Full Disk Access and one key capture, which runs a re-signed copy of WeChat, so read that step before you start.',
    steps: [
      { name: 'Install co', text: 'WeChat for Mac must be installed and signed in.', code: INSTALL, image: img('wechat', 'co wechat --help lists read, search and contacts, and states that nothing is sent') },
      { name: 'Give your terminal access', text: 'macOS protects WeChat\'s folder. In System Settings, open Privacy & Security, then Full Disk Access, and switch on your terminal app. `doctor` tells you what is still missing.', code: 'co wechat doctor' },
      {
        name: 'Capture the database keys',
        text: 'WeChat encrypts each chat database. This command asks first, then quits WeChat and opens a temporary re-signed copy under Apple\'s debugger. You sign in to that copy with your phone, the keys are saved to `~/.co/wechat/keys.json`, and the copy is deleted. **Tencent does not support this, and its terms may not allow it.** Decide whether you accept that risk for your account.',
        code: 'co wechat key capture',
      },
      { name: 'Read and search yourself first', text: 'The first command lists recent chats with numbers. The number works for 15 minutes; a chat name also works.', code: 'co wechat\nco wechat read 1 --limit 50\nco wechat search invoice' },
      { name: 'Ask your agent', text: 'For example: "Use co wechat to read the last 100 messages in the group called Project Lantern and list the open tasks." What the agent reads is sent to the AI model you use, so choose chats you are allowed to share.' },
      { name: 'Summarise a group chat', text: 'Ask for a summary of one named chat, such as "summarise today\'s messages in Project Lantern and list the open questions." The agent reads that history with `co wechat` and writes the summary. It still cannot post the summary back into WeChat.' },
    ],
    faq: [
      ['Can I control Codex or Claude Code from WeChat with this?', 'No. `co wechat` only reads and never replies. To message an agent from WeChat, see [how to connect WeChat to Codex, Claude Code, Hermes or OpenClaw](/guides/wechat-ai-agent).'],
      ['Can my account be banned for this?', 'We can\'t promise it won\'t. `co wechat` reads files on your Mac and sends nothing. The risk is the key capture, which runs a re-signed copy of WeChat that Tencent does not support.'],
      ['Does it work on Windows, iPhone or Android?', 'No. It reads the files of WeChat for Mac.'],
      ['Why are some messages missing?', '`co wechat` reads only the databases it has a key for, so a search can be incomplete. WeChat adds new databases, for example after you move history from your phone. The last line of the list says how many it could open. Run `co wechat key capture` again if one has no key.'],
      ['Do my chats go to OpenOnion?', 'The files are read on your Mac. The text your agent reads goes to that agent\'s AI model, which is OpenOnion\'s service only if you use a `co/` model.'],
    ],
    related: [
      ['中文版：让 Codex、Claude Code 读取微信聊天记录', '/zh/guides/claude-code-wechat'],
      ['Choosing an agent framework for forward deployed engineers', '/guides/fde-agent-framework'],
      ['Claude Code and Codex session handoff', '/guides/claude-code-codex-handoff'],
      ['WorkBuddy and WeChat history', '/guides/workbuddy-wechat'],
      ['Connect WeChat to Codex, Claude Code, Hermes or OpenClaw', '/guides/wechat-ai-agent'],
      ['Connect an AI agent to WhatsApp', '/guides/ai-agent-whatsapp'],
      ['WeChat CLI', '/cli/wechat'],
    ],
    keywords: ['read WeChat chat history Claude Code', 'summarise WeChat chat history', 'Codex WeChat chat history', 'WeChat CLI Mac', 'read WeChat history Mac'],
    updated: UPDATED,
    checked: 'Commands and effects were checked against the help text of ConnectOnion 1.9.8 and 1.9.9a5. We have not repeated the key capture for this page.',
  },
  {
    slug: 'claude-code-google-calendar',
    title: 'How to connect Claude Code or Codex to Google Calendar',
    seoTitle: 'Connect Claude Code or Codex to Google Calendar | ConnectOnion',
    description:
      'Let Claude Code or Codex read your Google Calendar, find free time and create events or Meet links. Every change shows a preview until you confirm it.',
    answer:
      'Run `co auth google` once. Claude Code or Codex can then use `co gcalendar` to read today\'s events, find free time and create events with a Google Meet link. Creating, changing and deleting only show a preview until the command includes `--yes`, so you can check the date and time zone first.',
    steps: [
      { name: 'Install co and connect Google', text: 'The same sign-in covers Gmail, Drive and YouTube.', code: INSTALL + '\nco auth google' },
      { name: 'Read your calendar', text: 'These commands change nothing. `co gcalendar` works with your primary calendar only.', code: 'co gcalendar today\nco gcalendar list --days 7' },
      {
        name: 'Preview an event',
        text: 'A time without an offset means UTC. Add your own, such as `+11:00` for Sydney in summer, or the event lands at the wrong hour.',
        code: 'co gcalendar create "Design review" 2027-01-12T11:00:00+11:00 2027-01-12T12:00:00+11:00',
        image: img('google-calendar', 'co gcalendar create prints a preview with the title and UTC times and says no changes were made'),
      },
      { name: 'Create it', text: 'Run the same command with `--yes`. For a video call, use `meet`, which emails an invitation to every attendee.', code: 'co gcalendar meet "Design review" 2027-01-12T11:00:00+11:00 2027-01-12T12:00:00+11:00 --attendees sam@example.com --yes' },
      { name: 'Ask your agent', text: 'State the time zone in your request: "Find 30 free minutes on Tuesday afternoon, Sydney time, and show me the event before you create it."' },
    ],
    faq: [
      ['Why does free time look wrong?', '`co gcalendar free` checks 09:00 to 17:00 UTC, which is evening and night in Sydney. For local hours, have the agent list the day\'s events and work out the gaps.'],
      ['Can it see other people\'s calendars?', 'No. It reads your primary calendar, so it cannot tell whether an attendee is free.'],
      ['Can it delete events?', 'Yes, with `co gcalendar delete` and `--yes`. Without `--yes` you see a preview.'],
      ['Does it support Outlook calendars?', 'Use `co outlook calendar`; see the [Outlook guide](/guides/claude-code-outlook).'],
      ['How is this different from Google Calendar\'s MCP server?', 'An MCP server is set up in each client. `co gcalendar` is one command that any agent with a shell can run. See [CLI vs MCP](/guides/cli-vs-mcp).'],
    ],
    related: [
      ['Google Calendar CLI', '/cli/gcalendar'],
      ['Connect Claude Code or Codex to Gmail', '/guides/claude-code-gmail'],
      ['Connect Claude Code or Codex to Outlook', '/guides/claude-code-outlook'],
    ],
    keywords: ['connect Claude Code to Google Calendar', 'Codex Google Calendar', 'Google Calendar CLI', 'AI agent schedule meeting', 'create Google Meet link CLI'],
    updated: UPDATED,
    checked: RAN,
  },
  {
    slug: 'claude-code-youtube',
    title: 'How to upload to YouTube with Claude Code or Codex',
    seoTitle: 'Upload to YouTube with Claude Code or Codex | ConnectOnion',
    description:
      'Use co youtube to upload videos, edit titles and read channel numbers from the terminal. Each upload needs a preview code, so nothing goes out by accident.',
    answer:
      'Run `co auth google`, then ask Claude Code or Codex to prepare an upload with `co youtube put --dry-run`. It prints the exact plan and a confirmation code. The upload happens only when the command is repeated with that code, and new videos are private by default. The same command reads channel details and edits titles and descriptions.',
    steps: [
      { name: 'Install co and connect Google', text: 'If you connected Google before YouTube was added, run `co auth google` again.', code: INSTALL + '\nco auth google' },
      { name: 'Find your channel ID', text: 'It is the `id` that starts with `UC`. Uploads need it, so a video cannot go to the wrong channel.', code: 'co youtube channel @yourhandle' },
      {
        name: 'Preview the upload',
        text: 'Nothing is sent. Check the file, title, channel and privacy in the plan.',
        code: 'co youtube put clip.mp4 --title "Demo" --channel UCxxxxxxxxxxxxxxxxxxxxxx --dry-run',
        image: img('youtube', 'co youtube shows channel details, then an upload preview with privacy set to private and a confirmation code'),
      },
      { name: 'Upload it', text: 'Copy the command that the preview prints. It ends with `--confirm` and a code. If you change the title or the file, the old code stops working and you preview again.' },
      { name: 'Ask your agent', text: 'Try "Write three titles for clip.mp4, let me choose one, then show me the upload preview." Make the video public yourself in YouTube Studio after you have watched it.' },
    ],
    faq: [
      ['Can it publish a video as public?', 'The upload has a `--privacy` option, and private is the default. Google can limit uploads from apps it has not verified to private, so check the result in YouTube Studio.'],
      ['Can it upload Shorts?', 'It uploads the file as it is. YouTube decides whether a video counts as a Short from its shape and length.'],
      ['Can it upload to TikTok as well?', 'No. [co tiktok](/cli/tiktok) can check a post plan but does not upload.'],
      ['Can it read another channel?', 'Yes, public details and recent uploads: `co youtube list @YouTube`.'],
    ],
    related: [
      ['co youtube reference', '/cli/youtube'],
      ['co tiktok reference', '/cli/tiktok'],
      ['Connect Claude Code or Codex to Google Drive', '/guides/claude-code-google-drive'],
    ],
    keywords: ['YouTube CLI upload', 'upload YouTube video from terminal', 'Claude Code YouTube', 'Codex YouTube', 'AI agent YouTube upload'],
    updated: UPDATED,
    checked: RAN,
  },
  {
    slug: 'claude-code-notion',
    title: 'Connect Claude Code or Codex to Notion Without an MCP Server',
    seoTitle: 'Connect Claude Code or Codex to Notion Without an MCP Server | ConnectOnion',
    description:
      'Choose which Notion pages your agent may see, then let Claude Code or Codex search, read and query databases with co notion. No MCP server needed.',
    answer:
      'Run `co auth notion` and choose the pages you want to share. Claude Code or Codex can then search page titles, read pages and query databases with `co notion`. It sees only what you selected and the pages under them. The stable release reads Notion; creating and editing pages is in the 1.9.9 preview.',
    steps: [
      { name: 'Install co and choose pages', text: 'Notion opens in your browser. Pick a workspace, choose Select pages, and allow access. Run the command again later to share more.', code: INSTALL + '\nco auth notion' },
      { name: 'Check what it can see', text: 'An empty list usually means no page was shared, not that something is broken.', code: 'co notion check\nco notion pages' },
      {
        name: 'Search and read',
        text: 'Search looks at titles, not page text. Use the row number, a link or an ID to open a result.',
        code: 'co notion search "roadmap"\nco notion page 1',
        image: img('notion', 'co notion --help in the 1.9.9 preview lists read commands and write commands that preview until --yes'),
      },
      { name: 'Query a database', text: '`columns` shows the real column names. Give those to your agent so that it filters correctly.', code: 'co notion pages --type database\nco notion columns 1\nco notion db 1' },
      { name: 'Ask your agent', text: 'For example: "Use co notion to read the project database and list everything due this week without an owner."' },
    ],
    faq: [
      ['Can it search inside pages?', 'No. Notion\'s search matches titles. Have the agent find likely pages by title and then read them.'],
      ['Can it write to Notion?', 'In the 1.9.9 preview, yes. `create`, `append`, `add` and `update` show a preview and change Notion only with `--yes`.'],
      ['I would rather paste a token. Can I?', 'Yes. `co auth notion --paste` accepts an internal connection token. An internal connection sees nothing until you give it pages in Notion.'],
      ['How is this different from Notion\'s MCP server?', 'An MCP server is set up in each client. `co notion` is one command that any agent with a shell can run. See [CLI vs MCP](/guides/cli-vs-mcp).'],
    ],
    related: [
      ['Notion CLI', '/cli/notion'],
      ['CLI vs MCP', '/guides/cli-vs-mcp'],
      ['Connect Claude Code to your apps', '/guides/connect-claude-code-to-apps'],
    ],
    keywords: ['connect Claude Code to Notion', 'Codex Notion', 'Notion CLI', 'Notion without MCP', 'AI agent Notion database'],
    updated: UPDATED,
    checked: RAN,
  },
  {
    slug: 'claude-code-feishu',
    title: 'How to connect Claude Code or Codex to Feishu or Lark',
    seoTitle: 'Connect Claude Code or Codex to Feishu or Lark | ConnectOnion',
    description:
      'Scan one QR code to create a Feishu or Lark bot, then let Claude Code or Codex receive and answer its messages from your computer. No public URL.',
    answer:
      'Run `co auth feishu` and scan the QR code. That creates a bot in your own Feishu or Lark workspace and saves its credentials on your computer. Add the bot to a group, and Claude Code or Codex can receive its messages and reply with `co feishu`. It is for conversations with a bot. For documents, calendars and approvals, Lark\'s own [lark-cli](https://github.com/larksuite/cli) does more.',
    steps: [
      { name: 'Install co and create the bot', text: 'Scan the code with Feishu or Lark and approve. To use a bot you already have, add `--app-id cli_…`.', code: INSTALL + '\nco auth feishu', image: img('feishu', 'co feishu --help lists listen, receive, send, reply and consume, and says edit, delete and react are not implemented') },
      { name: 'Add the bot to a group and check it', text: 'Mention the bot in the group or send it a direct message. If something is missing, `check` names it.', code: 'co feishu check' },
      { name: 'Receive and reply', text: '`receive` prints the next message as one line of JSON. Use its `id` to reply in the same chat.', code: 'co feishu receive\nco feishu reply <message-id> "On it."' },
      { name: 'Let an agent answer', text: '`consume` runs a command for each message and sends back what it prints. Start with `--once`, which handles a single message.', code: 'co feishu consume --once claude -p\nco feishu consume -- codex exec -' },
    ],
    faq: [
      ['Do I need a server or a public address?', 'No. The bot connects out from your computer, so it stops answering when the computer is off or asleep.'],
      ['Should I use co feishu or lark-cli?', 'Use `co feishu` when you want an agent to hold a conversation with the same commands it uses for WhatsApp, Slack and Telegram. Use lark-cli to work with documents, sheets, calendars and tasks.'],
      ['Can it edit or delete messages?', 'Not on Feishu or Lark yet. Those commands refuse and send nothing.'],
      ['Who can make the agent do things?', 'Anyone who can message the bot. Run `consume` with an agent that has only the access those people should have.'],
    ],
    related: [
      ['中文版：Codex、Claude Code 怎么接入飞书', '/zh/guides/claude-code-feishu'],
      ['co feishu and co lark reference', '/cli/feishu'],
      ['Connect Claude Code or Codex to Slack Without an MCP Server', '/guides/claude-code-slack'],
    ],
    keywords: ['connect Claude Code to Feishu', 'Codex Feishu bot', 'Lark CLI bot', 'Feishu CLI', 'AI agent Lark bot'],
    updated: UPDATED,
    checked: RAN,
  },
  {
    slug: 'codex-mcp-from-terminal',
    title: 'How to call your Codex MCP servers from the terminal',
    seoTitle: 'Call Codex MCP servers from the terminal | ConnectOnion',
    description:
      'Use the MCP servers and connectors you already have in Codex from any shell, script or agent with co mcp. No second login and no model call.',
    answer:
      'Run `co mcp ls` to see the MCP servers and connectors you already set up in Codex, and `co mcp call` to run one of their tools from any terminal. Codex keeps the credentials, so you don\'t sign in again, and no model runs. Tools that only read run at once. Tools that change something print a preview and need `--yes`. `co mcp` is experimental.',
    steps: [
      { name: 'Install co and sign in to Codex', text: 'You need the `codex` command and at least one connector or MCP server in Codex.', code: 'pip install connectonion\nnpm install -g @openai/codex\ncodex login' },
      { name: 'List your servers', text: '`codex_apps` holds the connectors you enabled in Codex or ChatGPT. Servers you added yourself appear under their own names.', code: 'co mcp ls' },
      { name: 'Find a tool', text: 'Each line says `read-only` or `acts`.', code: 'co mcp tools codex_apps | grep google_calendar' },
      {
        name: 'Call it',
        text: 'Arguments are JSON. The first command reads and runs at once. The second would send an email, so it shows what it would do and stops.',
        code: 'co mcp call codex_apps gmail.search_emails \'{"query": "newer_than:7d"}\'\nco mcp call codex_apps gmail.send_email \'{"to": ["bo@example.com"], "subject": "Deck", "body": "Attached."}\'',
        image: img('mcp', 'co mcp lists Google Calendar tools marked read-only or acts, then previews an email instead of sending it'),
      },
      { name: 'Use it from another agent', text: 'Claude Code, OpenCode or a shell script can run the same command, so a connector you set up in Codex works outside it.' },
    ],
    faq: [
      ['Can it call the MCP servers I set up in Claude Code?', 'No. It reads the servers Codex has. Add the server with `codex mcp add` to use it here.'],
      ['Does it cost model tokens?', 'No. It starts Codex\'s app server and runs one tool without a model turn.'],
      ['A server shows notLoggedIn. What now?', 'Run `codex mcp login <server>`.'],
      ['Should I use co mcp or co gmail?', 'Use `co gmail` when a `co` command exists for the app; it needs no Codex. Use `co mcp` for a connector that `co` does not cover.'],
    ],
    related: [
      ['co mcp reference', '/cli/mcp'],
      ['CLI vs MCP', '/guides/cli-vs-mcp'],
      ['Connect Codex to your apps', '/guides/connect-codex-to-apps'],
    ],
    keywords: ['MCP CLI', 'call MCP server from terminal', 'Codex MCP servers', 'co mcp', 'MCP tools shell script'],
    updated: UPDATED,
    checked: RAN,
  },
]
