import { typescriptTui } from './guides-typescript-tui'
import { playwrightDetection } from './guides-playwright-detection'
import { fdeEn } from './guides-forward-deployed-engineer'
import { transformationEn } from './guides-ai-native-enterprise-transformation'
import { caseStudies } from './guides-case-studies'
import { fdeGuide } from './guides-fde'
import { MUSE_GUIDES } from './guides-muse'
import type { Guide } from './guides'

/**
 * Search-intent guides that sit beside the main catalog. Kept in this file so
 * a parallel SEO edit to lib/guides.ts does not have to merge the same objects.
 *
 * Product facts about Grok Bot, Meta Muse and Claude Duet come from those
 * products' public pages, linked on each guide. We have not run those agents
 * against `co` for these pages. Do not add prices, scores or user counts.
 */

const UPDATED = '2026-12-23'
const INSTALL = 'pip install connectonion\nco init'
const CHECKED =
  'ConnectOnion commands were checked against public/cli on this site (WeChat, Drive, Outlook) and the stable 1.9.8 help. Grok Bot, Muse and Claude Duet are described from their public pages, linked below. We have not run those agents with co for this page. This page does not compare price, speed or answer quality.'

const WECHAT_LIMIT =
  '`co wechat` reads your own WeChat for Mac chats from the terminal: list, read, search and contacts. It is read-only. It cannot send, reply or delete, and it works only on macOS.'

export const SEARCH_GUIDES: Guide[] = [
  caseStudies,
  typescriptTui,
  playwrightDetection,
  fdeEn,
  transformationEn,
  fdeGuide,
  ...MUSE_GUIDES,
  {
    slug: 'grok-bot-vs-muse',
    title: 'Grok Bot vs Muse: what each agent is for',
    seoTitle: 'Grok Bot vs Muse | ConnectOnion',
    description:
      'Grok Bot vs Muse from each product’s public pages: who makes it, where you talk to it, and how work runs. Neither is a ConnectOnion product. Either can use the same CLI when it can run a command.',
    answer:
      'Grok Bot and Muse are two different products, and neither one is ConnectOnion. Grok Bot’s docs describe a proactive teammate: named Bots share one persistent cloud computer with a browser, filesystem and terminal, and you talk to them on desktop, mobile, Slack or X. Meta’s Muse pages describe a personal AI agent that runs on Muse Secure VM; you chat with it in the Muse app or in WhatsApp. This page does not rank them, and it does not quote a price. The practical overlap is narrower: an agent that can run a terminal command can use the same ConnectOnion CLI to read apps such as WeChat on a Mac.',
    steps: [
      {
        name: 'Read each product from its own docs',
        text: 'Grok Bot’s [overview](https://docs.grok.com/grok-bot/overview) says Bots hand work to each other, share one cloud computer, and meet you on desktop, mobile, Slack or X. The same page lists Slack, Notion, Google Drive and Teams as everyday connections. Muse’s [product page](https://ai.meta.com/muse/) and Meta’s [announcement](https://about.fb.com/news/2026/09/introducing-muse-personal-ai-agent/) describe a personal agent for tasks across the apps you connect, with approval before actions such as sending email or buying. Those pages are the source for positioning. Third-party reviews are not.',
      },
      {
        name: 'Keep the jobs separate',
        text: '| Question | What the public pages say |\n| --- | --- |\n| Who makes it? | Grok Bot: documented by SpaceXSI. Muse: Meta. |\n| Where do you talk to it? | Grok Bot: desktop, mobile, Slack, X. Muse: Muse app, or WhatsApp. |\n| Where does the work run? | Grok Bot: a cloud computer shared by your Bots. A Bot runs a command on your own computer only if you allow it. Muse: Muse Secure VM. The Mac app can use files and apps you permit. |\n| Is WeChat a documented native connector? | We did not find WeChat on the Grok Bot overview or on Muse’s public product pages. Muse’s pages name WhatsApp. |\n\nPlans, regions and connector lists change. Check the vendor page before you rely on a detail this table does not quote.',
      },
      {
        name: 'What this comparison does not claim',
        text: 'It does not say which agent is faster, cheaper or more accurate. It does not invent a user count. It does not treat Grok Bot, Muse, Dots, Claude or Hermes as ConnectOnion products. ConnectOnion is a CLI for connecting agents to apps, used in enterprise internal development and by forward-deployed engineers. An agent you already run can call `co` if that agent can execute a command.',
      },
      {
        name: 'The shared CLI, when a command can run',
        text: 'Install ConnectOnion on the machine where the command will run. `co gdrive` lists, downloads and uploads Drive files. `co wechat` is different: it reads WeChat for Mac on that Mac, and only if the agent is allowed to run a command there. ' + WECHAT_LIMIT,
        code: INSTALL + '\nco auth google\nco gdrive\nco wechat doctor',
      },
      {
        name: 'If the job is WeChat history',
        text: 'Use the WeChat pages for the agent you have: [Grok Bot and WeChat](/guides/grok-bot-wechat), [Muse and WeChat](/guides/muse-wechat), or [Claude Duet and WeChat](/guides/claude-duet-wechat). Each one separates “message the agent from WeChat” from “read my own chats”. `co wechat` only does the second.',
      },
    ],
    faq: [
      [
        'Is Grok Bot vs Muse a ConnectOnion product comparison?',
        'No. Grok Bot and Muse belong to their makers. ConnectOnion is the `co` CLI. This page compares the two agents only by what their public pages say, then shows the CLI either agent can use when it can run a command.',
      ],
      [
        'Which one should I pick?',
        'Pick from the job and from each vendor’s current docs. Grok Bot’s docs describe several Bots sharing one computer. Muse’s pages describe one personal agent, including WhatsApp. This page does not score them.',
      ],
      [
        'Can both read WeChat?',
        'Only in the read-only sense, and only when the agent can run `co wechat` on the Mac where WeChat for Mac is signed in. The cloud computer of either product does not hold those Mac files. See the WeChat guides linked above.',
      ],
      [
        'Does this page include prices or benchmarks?',
        'No. Prices and limits change, and this site has not measured either agent. Use the vendor pages for billing.',
      ],
    ],
    related: [
      ['Muse integrations', '/guides/muse-integrations'],
      ['Muse and WhatsApp', '/guides/muse-whatsapp'],
      ['Grok Bot and WeChat', '/guides/grok-bot-wechat'],
      ['Muse and WeChat', '/guides/muse-wechat'],
      ['Grok Bot and Google Drive', '/guides/grok-bot-google-drive'],
      ['中文版：Grok Bot 和 Muse 怎么选', '/zh/guides/grok-bot-vs-muse'],
    ],
    keywords: ['grok bot vs muse', 'muse vs grok bot', 'grok bot vs muse vs dots', 'grok bot vs muse vs hermes', 'Grok Bot Muse comparison'],
    updated: UPDATED,
    checked: CHECKED,
  },
  {
    slug: 'grok-bot-wechat',
    title: 'Can Grok Bot connect to WeChat?',
    seoTitle: 'Grok Bot WeChat: read chats on a Mac | ConnectOnion',
    description:
      'Grok Bot has no WeChat connector in its public docs. On a Mac, co wechat can list, read and search your own WeChat chats. Read-only: it cannot send, reply or delete.',
    answer:
      'Grok Bot’s public docs do not list a WeChat connector. What you can do today is narrower. ' +
      WECHAT_LIMIT +
      ' Grok Bot’s FAQ says a Bot runs a command on your desktop only if you allow Execution on this computer. The Bot’s cloud computer is a different machine, so it cannot see WeChat for Mac files. This is not a way to message Grok Bot from WeChat, and it is not a WeChat bot.',
    steps: [
      {
        name: 'Separate the two WeChat jobs',
        text: '“Grok Bot 接入微信” can mean messaging the Bot from WeChat, or letting the Bot read chats you already have. Grok Bot’s [overview](https://docs.grok.com/grok-bot/overview) lists Slack, Notion, Google Drive, Teams and custom tooling. We did not find WeChat there. Third-party WeChat bridges are not Grok Bot’s documented connector, and this page does not set one up. To read your own history on a Mac, use `co wechat`.',
      },
      {
        name: 'Install co on the Mac that has WeChat',
        text: 'WeChat for Mac must be installed and signed in. Python 3.11 or newer.',
        code: INSTALL,
      },
      {
        name: 'Allow the Bot to run a command on this Mac',
        text: 'Grok Bot’s [FAQ](https://docs.grok.com/grok-bot/faq) says Bots work on their cloud computer, and a Bot runs a command on your desktop only if you allow it under Settings → Computer → Your computer. The default asks each time. Keep that approval on. Do not paste chat text into a cloud computer and expect `co wechat` there to see your Mac.',
      },
      {
        name: 'Prepare WeChat for reading',
        text: 'macOS protects WeChat’s folder. Give the terminal Full Disk Access, then capture the database keys. Key capture quits WeChat and opens a temporary re-signed copy. Tencent does not support that step. Read [the WeChat CLI risks](/guides/claude-code-wechat) before you run it.',
        code: 'co wechat doctor\nco wechat key capture',
      },
      {
        name: 'List, read and search',
        text: 'A row number works for 15 minutes. A chat name also works. Ask the Bot to run these commands and summarise the text they print. The text goes to the model that Bot uses.',
        code: 'co wechat\nco wechat read 1 --limit 50\nco wechat search invoice\nco wechat contacts --search Ada',
      },
    ],
    faq: [
      ['Can Grok Bot connect to WeChat?', 'Not as a native WeChat connector in the public Grok Bot docs we checked. If you allow the Bot to run commands on your Mac, it can run `co wechat` and read chats. It still cannot send, reply or delete.'],
      ['Can Grok Bot reply on WeChat with this?', 'No. `co wechat` cannot send, reply or delete.'],
      ['Does it work on Windows or a phone?', 'No. `co wechat` works only on macOS, against WeChat for Mac.'],
      ['Can the cloud computer read my WeChat?', 'No. Those chats live in WeChat for Mac on your Mac. The cloud computer does not have that folder.'],
    ],
    related: [
      ['Grok Bot vs Muse', '/guides/grok-bot-vs-muse'],
      ['Read WeChat with Claude Code or Codex', '/guides/claude-code-wechat'],
      ['co wechat reference', '/cli/wechat'],
      ['中文版：Grok Bot 如何接入微信', '/zh/guides/grok-bot-wechat'],
    ],
    keywords: ['grok bot 接入微信', 'grok bot 连接微信', 'can grok bot connect to wechat', 'Grok Bot WeChat', 'co wechat'],
    updated: UPDATED,
    checked: CHECKED,
  },
  {
    slug: 'muse-wechat',
    title: 'Can Muse connect to WeChat?',
    seoTitle: 'Muse WeChat: read chats on a Mac | ConnectOnion',
    description:
      'Meta’s Muse pages name WhatsApp, not WeChat. On a Mac, co wechat can list, read and search your own chats. Read-only: it cannot send, reply or delete.',
    answer:
      'Meta’s public Muse pages say you can chat with Muse in the Muse app or in WhatsApp. We did not find a native WeChat connector on those pages. Community “Muse WeChat link” skills are not Meta’s documented connector, and this page does not install one. ' +
      WECHAT_LIMIT +
      ' Muse’s Mac help describes files, local apps, and clicking and typing. It does not document a terminal. We have not verified that Muse can run `co wechat`. If an agent can run that command on the Mac where WeChat for Mac is signed in, the same read-only CLI applies.',
    steps: [
      {
        name: 'Check what Muse documents',
        text: 'Muse’s [product page](https://ai.meta.com/muse/) says you chat in the Muse app on mobile or desktop, or in WhatsApp. [How Muse works with your Mac](https://www.meta.com/help/superintelligence/1126304576638594/) lists files, Apple Messages, Notes, Reminders, Mail and Calendar, plus clicking and typing. Neither page lists WeChat. A search for “muse wechat link skill” finds community projects. Those are not a Muse connector we verified.',
      },
      {
        name: 'Know the limit of co wechat',
        text: WECHAT_LIMIT + ' It does not turn Muse into a WeChat contact, and it does not read chats from an iPhone.',
      },
      {
        name: 'Install co on that Mac',
        text: 'WeChat for Mac must be installed and signed in.',
        code: INSTALL + '\nco wechat doctor',
      },
      {
        name: 'Capture keys only after you accept the risk',
        text: 'The first read needs Full Disk Access and `co wechat key capture`, which runs a re-signed copy of WeChat. Tencent does not support that. Full steps: [read WeChat chats on a Mac](/guides/claude-code-wechat).',
        code: 'co wechat key capture\nco wechat\nco wechat read 1 --limit 50\nco wechat search invoice',
      },
      {
        name: 'Use a terminal agent if Muse cannot run the command',
        text: 'Claude Code, Codex, or another agent with a shell on that Mac can run the same commands. Muse can still be the agent you talk to for other work. Do not assume the Muse Mac app will type `co wechat` into Terminal unless you have seen it do that on your machine.',
      },
    ],
    faq: [
      ['Can Muse connect to WeChat?', 'Meta’s public Muse pages we checked name WhatsApp, not WeChat. `co wechat` can read your WeChat for Mac history when a command can run on that Mac. It cannot send.'],
      ['What is a Muse WeChat link skill?', 'Community skills and bridges advertise a WeChat link for Muse. They are not listed as a native Muse connector on Meta’s product pages, and we have not tested them.'],
      ['Can Muse reply on WeChat with co wechat?', 'No. `co wechat` cannot send, reply or delete.'],
      ['Does this work without a Mac?', 'No. `co wechat` works only on macOS.'],
    ],
    related: [
      ['Muse integrations', '/guides/muse-integrations'],
      ['Muse and WhatsApp', '/guides/muse-whatsapp'],
      ['Grok Bot vs Muse', '/guides/grok-bot-vs-muse'],
      ['Grok Bot and WeChat', '/guides/grok-bot-wechat'],
      ['Read WeChat with Claude Code or Codex', '/guides/claude-code-wechat'],
      ['中文版：Muse 如何接入微信', '/zh/guides/muse-wechat'],
    ],
    keywords: ['muse接入微信', 'muse接入微信教程', 'can muse connect to wechat', 'muse wechat link skill', 'Muse WeChat'],
    updated: UPDATED,
    checked: CHECKED,
  },
  {
    slug: 'claude-code-codex-handoff',
    title: 'Move a Claude Code Conversation to Codex (and Back) with One CLI Handoff',
    description: 'Transfer a Codex session to Claude Code or go the other way. Review the redacted draft, send it to yourself or a teammate and resume in the project folder.',
    seoTitle: 'Move a Claude Code Conversation to Codex (and Back) with One CLI Handoff | ConnectOnion',
    answer: '**To continue a Codex session in Claude Code, send it to yourself.** Review the redacted draft, approve it, then paste the line that `send` prints into a new Claude Code conversation in the same project folder. To go the other way, start in Claude Code and paste into Codex. Even on one machine, experimental `co handoff` uses the [encrypted handoff service](https://handoff.openonion.ai). There is no offline import.',
    steps: [
      {
        name: 'Install the skill and CLI',
        text: 'Install the [handoff skill](https://github.com/openonion/handoff) in your coding agent and update the ConnectOnion CLI. The pip command allows prereleases. The recipient needs network access and either Codex or Claude Code.',
        code: 'npx skills add openonion/handoff\npip install --upgrade --pre connectonion',
      },
      {
        name: 'Preview the session in the project folder',
        text: 'In the original session, ask “Prepare a handoff for bob@example.com and show me the preview.” Or use the terminal example below to send to yourself. Replace `you@example.com` with your own email or saved contact. A recipient is required and can also be a full `0x` agent address.\n\nUse `--agent claude` to start from Claude Code instead. Without `--agent`, co picks the newest supported session here. Use `--session` with an ID or path to select an older one.',
        code: 'co handoff send you@example.com "Continue the slugify tests in Claude Code" --agent codex',
      },
      {
        name: 'Check the redactions and approve the exact draft',
        text: 'The first command only previews. Check the recipient, your messages, quoted replies (long ones may be shortened), report, code location and any attached changes. To revise, preview again with `--edit`. Use `--no-code` to omit unpushed commits and uncommitted changes. The report and notification support only `--lang en` or `--lang zh`.\n\nOnly when satisfied, use the same recipient and replace the example ID with the reviewed draft ID. Sending requires `--draft <id> --yes`.',
        code: 'co handoff send you@example.com --draft ho-1a2b3c4d --yes',
      },
      {
        name: 'Paste the line and resume the conversation',
        text: 'Copy the line printed by `send` or included in the notification. In the same folder, open a new conversation in the other tool and paste it. A teammate should open their own project folder. The agent runs `co handoff accept <code>` with the code from the prompt. Acceptance tells the sender your agent address.\n\nLook for `Handoff from <sender>: <title>` in the Codex sidebar or `/resume`, or run `claude --resume` in Claude Code. If the conversation is missing, run `co handoff thread <id> --agent claude` in the project folder with the accepted handoff ID. Use `--agent codex` for Codex.',
      },
      {
        name: 'Ask a question or return the result',
        text: 'The recipient uses the prompt code for `co handoff ask <code> "Should we keep underscores?"` and `co handoff done <code> "Added slugify tests"`. Add `--file result.patch` to return a patch. The sender uses the handoff ID for `co handoff status <id>` and `co handoff answer <id> "Yes, keep them"`.',
      },
      {
        name: 'Protect the handoff link',
        text: 'Review the preview even after automatic redaction. Detected credentials block sending. Tool calls and their output stay local. The handoff is encrypted on your machine, but the notification is ordinary email. The link contains the key, so keep it and the paste line private. Retention is limited. Use `co handoff withdraw <id>` to remove the page and disable pickup early. Delivered mail and downloaded copies remain.',
      },
    ],
    faq: [
      ['Can I move a Claude Code conversation to Codex?', 'Yes. In the project folder, run `co handoff send you@example.com "Continue in Codex" --agent claude` with your own address. Review the redacted preview, then send it with `co handoff send you@example.com --draft <id> --yes` using the same address and the draft ID. Paste the line it prints into a new Codex chat in that folder. The handoff transfers context through the online service. Tool calls and their output stay local.'],
      ['Can I import a Codex session into Claude Code on another computer?', 'Yes. Send to yourself, then paste the line into Claude Code in the project folder on the second computer. Both devices need access to the service when sending or receiving.'],
      ['How do I share a Claude Code session with a colleague?', 'Run `co handoff send bob@example.com "Review the slugify tests" --agent claude` with their address. Review the preview and approve that draft for the same address. They can paste the line into Codex or Claude Code.'],
      ['Can I export a Claude Code conversation to Markdown?', 'There is no Markdown export command. You can copy the Markdown preview without sending it.'],
    ],
    related: [
      ['co handoff command reference', '/cli/handoff'],
    ],
    keywords: ['import Codex session to Claude Code', 'transfer Codex session to Claude Code', 'Claude Code handoff to Codex', 'share Claude Code session with colleague', 'co handoff'],
    updated: UPDATED,
    checked: 'Commands checked against co 1.9.8a26+rempages.1 help.',
  },
  {
    slug: 'workbuddy-wechat',
    title: 'WorkBuddy and WeChat: assign tasks or read chat history',
    seoTitle: 'WorkBuddy and WeChat history on Mac | ConnectOnion',
    description: 'Use Claw to assign tasks from WeChat. Learn what it takes to read your own chats on a Mac, the account risks, and how REM handles approved chats.',
    answer:
      '**To assign tasks from WeChat**, scan the QR code in Claw (微信助理) in WorkBuddy desktop. We have not tried this setup ourselves. The channel sees only messages you send to the assistant.\n\n' +
      '**To read existing chats**, you need a separate tool. WorkBuddy has no built-in way to read personal WeChat history. Most third-party options are MCP tools or skills for Windows. On macOS, WorkBuddy could use the read-only `co wechat` CLI if it can run terminal commands on that Mac. We have not tested whether it can.',
    steps: [
      {
        name: 'Scan the QR code to assign tasks',
        text: 'In WorkBuddy desktop, click your avatar at the bottom left, open Claw settings and choose the WeChat channel. Scan the code with WeChat. [Tencent’s launch tutorial](https://ithome.com/0/931/431.htm) specified WeChat 8.0.70 or later on iOS and said the ClawBot plugin was rolling out gradually. Stop here if you only want to assign tasks.',
      },
      {
        name: 'Install ConnectOnion',
        text: 'For chat history, sign in to WeChat on your own Mac. ' + WECHAT_LIMIT + ' Only messages stored on this Mac are available. Any text an agent reads goes to the model it uses. Choose only material you have permission to share.',
        code: 'pip install connectonion',
      },
      {
        name: 'Check access in your local terminal',
        text: 'Review [what co init sets up](/cli/init) first, including REM. In System Settings → Privacy & Security → Full Disk Access, enable your terminal. Use `doctor` to check access and saved keys.',
        code: 'co init\nco skills link\nco wechat doctor',
      },
      {
        name: 'Consider the account risk before capturing missing keys',
        text: 'Key capture quits WeChat and runs a temporary re-signed copy. Tencent does not support this and its terms may prohibit it. Read the [account risk details](/guides/claude-code-wechat) first. If you accept the risk, sign in to the copy with your phone when prompted. You may need to capture keys again after migrating history from your phone.',
        code: 'co wechat key capture',
      },
      {
        name: 'Check the group and message range yourself',
        text: 'Run one command at a time. List recent chats, then replace 1 with the group number to read the latest 50 messages. Numbers last 15 minutes. The final command searches across chats for 合同 (contract). Skip it to stay within one group.',
        code: 'co wechat\nco wechat read 1 --limit 50\nco wechat search 合同',
      },
      {
        name: 'Ask WorkBuddy for a group summary',
        text: 'If WorkBuddy can run commands on this Mac, try asking “Read only the latest 50 messages in Contract Review. List agreed edits, owners and deadlines. Include message times and mark missing details as unconfirmed.” Otherwise, review the output yourself and share only authorized, redacted excerpts.',
      },
      {
        name: 'REM and WeChat',
        text: 'Experimental [REM](https://rem.openonion.ai/zh/) (`co rem`) uses WeChat as a source to build a page for each contact. At night or on demand it reads authorized chats and saves local notes with references back to the messages. It includes only groups you explicitly select and approve, and only messages synced to this Mac.\n\nCheck sources first. If WeChat is already approved, preview pending message metadata with the second command. The preview reads no message bodies, makes no model calls and writes no notes.',
        code: 'co rem sources\nco rem collect --source wechat --dry-run',
      },
      {
        name: 'Update notes on demand',
        text: 'After reviewing permissions, run one night of work. This processes approved sources beyond WeChat too, calls the configured model and saves notes.',
        code: 'co rem catchup --nights 1',
      },
    ],
    faq: [
      ['Why is WeChat missing when I try to add a source?', 'REM commands vary by version. The `co rem sources --help` output we checked lists WeChat, but `co rem sources add --help` omits it. Check the supported sources and approval options in your installed version.'],
      ['Why are messages from my phone missing?', 'Check that the messages have synced to WeChat for Mac. After migration, use the [WeChat CLI reference](/cli/wechat) to check for new databases with missing keys.'],
    ],
    related: [
      ['Ways to connect WeChat to AI agents', '/guides/wechat-ai-agent'],
      ['Read WeChat with Claude Code or Codex', '/guides/claude-code-wechat'],
      ['REM command reference', '/cli/rem'],
      ['WeChat group brief case study', '/guides/case-studies'],
    ],
    keywords: ['WorkBuddy WeChat', 'WeChat history', 'WorkBuddy Claw', 'co wechat', 'REM'],
    updated: UPDATED,
    checked: 'Commands checked against ConnectOnion docs and REM help. We have not tested QR pairing or local command execution with WorkBuddy.',
  },
  {
    slug: 'claude-duet-wechat',
    title: 'Can Claude Duet connect to WeChat?',
    seoTitle: 'Claude Duet WeChat: read chats on a Mac | ConnectOnion',
    description:
      'Claude Duet’s public pages list connected apps such as email, calendar and files, not WeChat. On a Mac, co wechat can read your chats. Read-only.',
    answer:
      'Claude Duet’s public pages describe a proactive work agent with connected apps, a cloud computer, and a Mac app that can use apps and folders you allow. We did not find a native WeChat connector on those pages. ' +
      WECHAT_LIMIT +
      ' Claude Duet’s help says the Mac app can use apps and read folders you allow. It does not document a terminal for `co wechat`. We have not verified that Duet can run that command. Claude Code is a different app: it can run commands on your computer, which is the path in the [Claude Code WeChat guide](/guides/claude-code-wechat).',
    steps: [
      {
        name: 'Read Duet’s own description',
        text: 'The [Claude Duet product page](https://claude.com/product/claude-duet) says Duet works in apps you connect, such as email, calendar, chat and files, and can browse the web. [Get started with Claude Duet](https://support.claude.com/en/articles/17631495-get-started-with-claude-duet) names Gmail, Google Calendar, Google Drive, Slack and other connectors, and says Duet runs on its own computer in the cloud. WeChat is not in those lists.',
      },
      {
        name: 'Do not treat Duet as Claude Code',
        text: 'Claude Code runs in a terminal and can execute `co wechat` on a Mac. Duet is a separate app. Its help says it can start a Claude Code session. That is not the same as Duet itself shipping a WeChat connector.',
      },
      {
        name: 'Install co on the Mac with WeChat',
        text: WECHAT_LIMIT,
        code: INSTALL + '\nco wechat doctor',
      },
      {
        name: 'Read only after key capture',
        text: 'Follow the risk notes on the [WeChat CLI guide](/guides/claude-code-wechat) before `co wechat key capture`. Then list, read and search.',
        code: 'co wechat key capture\nco wechat\nco wechat read 1 --limit 50\nco wechat search invoice\nco wechat contacts',
      },
      {
        name: 'If Duet cannot run the command',
        text: 'Run the commands yourself, or ask an agent that already has a shell on that Mac. Do not expect the Duet cloud computer to see WeChat for Mac files.',
      },
    ],
    faq: [
      ['Can Claude Duet connect to WeChat?', 'Not as a native WeChat connector in the Claude Duet pages we checked. Reading your own chats is a different job, and it needs `co wechat` on a Mac.'],
      ['Can Duet send a WeChat message with this?', 'No. `co wechat` cannot send, reply or delete.'],
      ['Is this the same as Claude Code and WeChat?', 'The CLI is the same. The agent is not. Claude Code can run terminal commands. We have not verified that Claude Duet can.'],
      ['Does it work on Windows?', 'No. `co wechat` works only on macOS.'],
    ],
    related: [
      ['Read WeChat with Claude Code or Codex', '/guides/claude-code-wechat'],
      ['Grok Bot and WeChat', '/guides/grok-bot-wechat'],
      ['Muse and WeChat', '/guides/muse-wechat'],
      ['中文版：Claude Duet 如何接入微信', '/zh/guides/claude-duet-wechat'],
    ],
    keywords: ['Claude Duet WeChat', 'can Claude Duet connect to WeChat', 'Claude Duet 接入微信', 'co wechat'],
    updated: UPDATED,
    checked: CHECKED,
  },
  {
    slug: 'grok-bot-google-drive',
    title: 'How Grok Bot can use Google Drive with co gdrive',
    seoTitle: 'Grok Bot Google Drive CLI | ConnectOnion',
    description:
      'Grok Bot’s docs list Google Drive as a connected app. co gdrive downloads and uploads files on disk, so a large file does not have to pass through the model context.',
    answer:
      'Grok Bot’s overview lists Google Drive among the tools a Bot can connect. Separately, `co gdrive` lists, searches, downloads and uploads Drive files from a terminal after `co auth google`. The download lands on disk. A Google Doc becomes Markdown, a Sheet becomes CSV, and other files keep their bytes. The file does not have to be pasted into the model context, so context size is not the limit on the transfer. The agent still reads only what it chooses to open. This page does not claim a chunked upload retry: `co gdrive put` uploads a local file, and the Drive CLI docs do not document resumable upload retry.',
    steps: [
      {
        name: 'Know which Drive path you are using',
        text: 'Grok Bot’s [overview](https://docs.grok.com/grok-bot/overview) says Bots work best when you connect Slack, Notion, Google Drive, Teams and more. That connector is Grok Bot’s. `co gdrive` is ConnectOnion’s CLI. Use the CLI when the Bot can run a command on a machine where `co` is installed and Google is signed in. Grok Bot’s FAQ says a command on your own computer runs only if you allow it. The cloud computer can run a command too, but Google sign-in has to exist on the machine that runs `co`.',
      },
      {
        name: 'Install co and connect Google',
        text: 'If you signed in before Drive was added to the scopes, run `co auth google` again. A token refresh cannot add Drive.',
        code: INSTALL + '\nco auth google',
      },
      {
        name: 'Find a file',
        text: 'Search matches the start of words in the file name. It does not search inside the document.',
        code: 'co gdrive\nco gdrive search "Q3 budget"',
      },
      {
        name: 'Download to disk, then read locally',
        text: 'Pass the listing ID printed with the rows, or a full file ID. The bytes are written to a file. The model sees the command output, not the whole file, until something reads that file. An existing local name is not overwritten.',
        code: 'co gdrive get 1 --listing <listing-id> --to ./notes/',
      },
      {
        name: 'Upload a local file',
        text: '`co gdrive put` uploads to the root of Drive and prints the link. Check the file first. If an upload response is lost, list Drive before you upload again, so you do not create a duplicate. This is not a documented chunked upload retry.',
        code: 'co gdrive put report.pdf --name "Q3 report.pdf"',
      },
    ],
    faq: [
      ['Does Grok Bot already connect to Google Drive?', 'Yes. Grok Bot’s public overview lists Google Drive as a tool to connect. This page is the CLI path, for when a command can run and you want the file on disk.'],
      ['Why download instead of pasting the file into the chat?', 'A download writes the file locally. The model context does not have to hold the whole file for the transfer to finish. The agent still needs to read the local file if the task requires the contents.'],
      ['Does upload retry in chunks?', 'The Drive CLI docs describe resumable download for files that have their own bytes. They do not document chunked upload retry. Do not assume `put` resumes an interrupted upload.'],
      ['What do Google Docs download as?', 'Markdown. Sheets become CSV of the first sheet. Slides and Drawings become PDF.'],
    ],
    related: [
      ['Connect Claude Code or Codex to Google Drive', '/guides/claude-code-google-drive'],
      ['co gdrive reference', '/cli/gdrive'],
      ['Grok Bot vs Muse', '/guides/grok-bot-vs-muse'],
      ['中文版：Grok Bot 和 Google Drive', '/zh/guides/grok-bot-google-drive'],
    ],
    keywords: ['Grok Bot Google Drive', 'grok bot google drive', 'co gdrive', 'Google Drive CLI', 'download Drive file terminal'],
    updated: UPDATED,
    checked: CHECKED,
  },
  {
    slug: 'send-outlook-email-cli',
    title: 'How to send Outlook email from the CLI or an AI agent',
    seoTitle: 'Send Outlook email from the CLI | ConnectOnion',
    description:
      'Sign in with co auth microsoft, then send, draft, schedule or reply with co outlook. An AI agent uses the same commands. Start with --draft if you want to send it yourself.',
    answer:
      'Run `co auth microsoft`, then `co outlook send` with the recipient, subject and body. Add `--draft` to save the message in Outlook Drafts without sending it. `--at` schedules a send. `co outlook reply` answers in the thread. An AI agent that can run a terminal command uses those same commands. `co outlook send` without `--draft` sends as you.',
    steps: [
      {
        name: 'Install co and sign in',
        text: '`--core` asks only for mail, calendar, contacts and people. The full sign-in also asks for OneNote, OneDrive, Teams and To Do. Sending a draft or a scheduled message needs the Mail.ReadWrite scope from `co auth microsoft`.',
        code: INSTALL + '\nco auth microsoft --core',
      },
      {
        name: 'Send a message',
        text: 'All three arguments are required: recipient, subject, body. `--cc` and `--bcc` take comma-separated addresses. `--attach` can be repeated. Graph’s send limit is about 3 MB across attachments.',
        code: 'co outlook send bob@example.com "Subject line" "Body text"\nco outlook send bob@example.com "Report" "See attached." --attach report.pdf',
      },
      {
        name: 'Save a draft instead',
        text: '`--draft` puts the message in Outlook Drafts and prints a link. It is never sent by that command. `--draft` with `--at` is refused. List drafts, then send or delete by the number from `co outlook drafts`.',
        code: 'co outlook send bob@example.com "Intro" "Draft for me to edit" --draft\nco outlook drafts\nco outlook send-draft 1\nco outlook delete-draft 2',
      },
      {
        name: 'Schedule or cancel',
        text: '`--at` accepts `+30m`, `+2h`, or a UTC ISO time. The message waits in scheduled sends until you cancel it or Exchange sends it.',
        code: 'co outlook send bob@example.com "Reminder" "Standup in 30." --at +30m\nco outlook scheduled\nco outlook cancel 1',
      },
      {
        name: 'Reply in the thread',
        text: 'A row number needs the listing ID from `inbox` or `search`. `--all` replies to everyone on the original To and Cc. `reply --draft` keeps the reply unsent.',
        code: 'co outlook inbox\nco outlook reply 3 "Sounds good, see you then." --listing <listing-id>\nco outlook reply 3 "Draft reply" --listing <listing-id> --draft',
      },
      {
        name: 'Let an agent draft, and keep send behind approval',
        text: 'Ask the agent to use `--draft` and to show you the command. A long body can be passed as `-` so the command reads stdin: `co outlook send alice@example.com "Weekly update" - < body.txt`.',
      },
    ],
    faq: [
      ['How do I send Outlook email from the terminal?', 'After `co auth microsoft`, run `co outlook send` with the recipient, subject and body. That sends immediately unless you add `--draft` or `--at`.'],
      ['Can an AI agent send the mail?', 'Yes, if it can run `co outlook send`. The mail goes out as the signed-in account. Prefer `--draft` until you have checked the text.'],
      ['How do I send a saved draft?', '`co outlook drafts` lists unsent drafts. `co outlook send-draft 1` sends draft 1 as it now reads in Outlook. Add `--at +2h` to schedule that draft.'],
      ['Does a personal Outlook.com account work?', 'Yes, for mail. Teams meetings are the exception and need a work or school account. See the [Outlook guide](/guides/claude-code-outlook).'],
    ],
    related: [
      ['Connect Claude Code or Codex to Outlook', '/guides/claude-code-outlook'],
      ['co outlook reference', '/cli/outlook'],
      ['Connect an AI agent to Gmail and Outlook', '/guides/ai-agent-gmail'],
      ['中文版：命令行发送 Outlook 邮件', '/zh/guides/send-outlook-email-cli'],
    ],
    keywords: ['send Outlook email CLI', 'co outlook send', 'Outlook CLI AI agent', 'outlook send email terminal', 'co outlook draft'],
    updated: UPDATED,
    checked: 'Commands were checked against public/cli/outlook.md and the Outlook guide on this site. We did not send a live message for this page.',
  },
  {
    slug: 'grok-bot-gmail',
    title: 'How to connect Grok Bot to Gmail',
    seoTitle: 'Connect Grok Bot to Gmail | ConnectOnion',
    description:
      'Grok Bot has its own Gmail app. co gmail is a separate CLI path: sign in with co auth google, then list, read, search and draft. Prefer a draft before anything is sent.',
    answer:
      'Grok Bot’s docs say its Gmail app can search and read mail, draft and send, and apply labels, one mailbox at a time. Connect Grok Bot to Gmail that way if you want the Bot’s own connector. `co gmail` is a different path: after `co auth google`, any agent that can run a command can list, read and search the mailbox, and can create a draft. `co gmail send` sends immediately. Use `co gmail draft` when a person should review the message first. Grok Bot runs a command on your computer only if you allow it.',
    steps: [
      {
        name: 'Choose the Gmail path',
        text: 'Grok Bot’s [computer and apps](https://docs.grok.com/grok-bot/computer-and-apps) page describes the Gmail app: search, read, draft, send, labels, and one connected mailbox at a time. That connector is Grok Bot’s. This page is the CLI. Use it when the Bot, or you, can run `co` on a machine where Google is signed in. The [FAQ](https://docs.grok.com/grok-bot/faq) says a Bot runs a command on your desktop only if you allow Execution on this computer.',
      },
      {
        name: 'Install co and connect Google',
        text: 'Consent runs through OpenOnion’s Google app. You do not create a Google Cloud project. Credentials stay on the machine that ran the command.',
        code: INSTALL + '\nco auth google',
      },
      {
        name: 'List and read',
        text: 'A row number works only with the listing ID printed above the rows. Reading leaves the message unread unless you add `--mark-read`.',
        code: 'co gmail inbox --unread\nco gmail read 1 --listing <listing-id>\nco gmail search "from:billing@example.com newer_than:7d"',
      },
      {
        name: 'Draft, review, then send',
        text: '`co gmail send` sends at once. The draft path does not send until `draft send` gets a review token or a terminal confirmation.',
        code: 'co gmail draft create alice@example.com "Hello" "Thanks for the meeting today!"\nco gmail draft review <draft-id> --json\nco gmail draft send <draft-id> --confirm <review-token> --json',
      },
      {
        name: 'Ask the Bot for a read, not a send',
        text: 'For example: "Run co gmail inbox --unread and summarise what needs a reply. Do not send anything." Keep command approval on.',
      },
    ],
    faq: [
      ['Does Grok Bot already have a Gmail integration?', 'Yes. Grok Bot’s docs describe a Gmail app that can search, read, draft, send and label one mailbox. `co gmail` is the ConnectOnion CLI, not that app.'],
      ['Can co gmail send mail?', 'Yes. `co gmail send` sends immediately. Prefer `co gmail draft create`, then review, then `co gmail draft send`.'],
      ['Do I need a Google Cloud project?', 'No. `co auth google` uses OpenOnion’s Google app.'],
      ['Can the Bot use Gmail from its cloud computer?', 'Only if `co` is installed and Google is signed in on the machine that runs the command. A sign-in on your laptop is not automatically on the cloud computer.'],
    ],
    related: [
      ['Connect Claude Code or Codex to Gmail', '/guides/claude-code-gmail'],
      ['Give any AI agent Gmail and Outlook', '/guides/ai-agent-gmail'],
      ['co gmail reference', '/cli/gmail'],
      ['中文版：Grok Bot 接入 Gmail', '/zh/guides/grok-bot-gmail'],
    ],
    keywords: ['grok bot gmail', 'grok bot gmail integration', 'connect grok bot to gmail', 'Grok Bot Gmail CLI', 'co gmail'],
    updated: UPDATED,
    checked: 'Gmail commands were checked against public/cli/gmail.md. Grok Bot’s Gmail app is described from its public computer-and-apps page. We have not run Grok Bot with co gmail for this page.',
  },
  {
    slug: 'grok-bot-feishu',
    title: 'How Grok Bot can connect to Feishu or Lark',
    seoTitle: 'Grok Bot Feishu and Lark | ConnectOnion',
    description:
      'We did not find a Feishu or Lark app in Grok Bot’s public docs. co feishu and co lark create a bot, receive messages and reply. The listener runs on the machine that holds the connection.',
    answer:
      'We did not find Feishu or Lark in the Grok Bot app docs we checked. Those docs list apps such as Gmail, Slack, Notion, Google Drive and Teams. `co feishu` is the ConnectOnion CLI for a Feishu bot: `co auth feishu` prints a QR code, `co feishu listen` holds the connection, `receive` prints the next message, and `reply` answers it. `co lark` is the same tool for Lark, with its own credentials. An agent can use these commands only if it can run them on the machine where the bot is signed in and the listener can stay up. This does not read Feishu docs, calendars or approvals.',
    steps: [
      {
        name: 'Check what Grok Bot documents',
        text: 'Grok Bot’s [overview](https://docs.grok.com/grok-bot/overview) and [computer and apps](https://docs.grok.com/grok-bot/computer-and-apps) pages describe connected apps and a cloud computer. Feishu and Lark are not named there. This page does not add a custom connector. It shows the CLI, which needs a shell on the machine that runs `co`.',
      },
      {
        name: 'Create the bot',
        text: 'Scan the QR code with Feishu or Lark. The app is created in your tenant. To reuse a bot you already have, add `--app-id cli_…`. For Lark outside China, the same auth can move to Lark, and later commands use `co lark`.',
        code: INSTALL + '\nco auth feishu\nco feishu check',
      },
      {
        name: 'Listen, receive, reply',
        text: 'Add the bot to a group and mention it, or send it a direct message. `listen` holds the connection. The computer must stay awake. `receive` prints one JSON line. Reply with the message `id`.',
        code: 'co feishu listen\nco feishu receive\nco feishu reply <message-id> "On it."',
      },
      {
        name: 'Let a command answer one message',
        text: '`consume --once` receives one message, runs the command, and sends back what it prints. Anyone who can message the bot can trigger that command, so give it only the access those people should have.',
        code: 'co feishu consume --once -- ./answer.sh',
      },
      {
        name: 'Use co lark for Lark',
        text: '`co lark` uses the same verbs and its own `LARK_APP_ID` and `LARK_APP_SECRET`. Edit, delete and react are not implemented for Feishu or Lark.',
        code: 'co lark check\nco lark receive',
      },
    ],
    faq: [
      ['Does Grok Bot have a native Feishu connector?', 'We did not find one in the public Grok Bot docs checked for this page. `co feishu` is a separate CLI.'],
      ['Do I need a public URL?', 'No. The listener dials out. It stops when that computer is off or asleep.'],
      ['Can it edit Feishu docs?', 'No. `co feishu` is for bot messages. Use Lark’s own tools for docs, sheets and calendars.'],
      ['Can the Bot run this on its cloud computer?', 'Only if ConnectOnion is installed there, the bot is authorised there, and the listener can keep running there. A login on your laptop does not move with the Bot.'],
    ],
    related: [
      ['Connect Claude Code or Codex to Feishu or Lark', '/guides/claude-code-feishu'],
      ['co feishu and co lark reference', '/cli/feishu'],
      ['Connect Grok Bot to Gmail', '/guides/grok-bot-gmail'],
      ['中文版：Grok Bot 接入飞书和 Lark', '/zh/guides/grok-bot-feishu'],
    ],
    keywords: ['Grok Bot Feishu', 'Grok Bot Lark', 'connect Grok Bot to Feishu', 'co feishu', 'co lark'],
    updated: UPDATED,
    checked: 'Feishu and Lark commands were checked against public/cli/feishu.md. We have not run Grok Bot with co feishu for this page.',
  },
  {
    slug: 'mistral-models',
    title: 'How to use Mistral models with ConnectOnion',
    seoTitle: 'Use Mistral models in ConnectOnion | ConnectOnion',
    description:
      'Mistral is a model provider, not an app CLI. Set MISTRAL_API_KEY and pass model="mistral/mistral-large-latest" to Agent. Managed co/ keys are not available for Mistral.',
    answer:
      'Mistral is a model provider. ConnectOnion does not ship a `co mistral` app command. The models docs say to set your own `MISTRAL_API_KEY` and pass a model name with the `mistral/` prefix, for example `Agent("assistant", model="mistral/mistral-large-latest")`. The same docs say managed keys with the `co/` prefix are not available for Mistral. This page is about which model an agent calls. It is not a WeChat, Drive or Gmail integration.',
    steps: [
      {
        name: 'Install the package',
        text: 'The model choice lives in Python, on `Agent` or another call that takes `model=`.',
        code: 'pip install connectonion',
      },
      {
        name: 'Set your Mistral key',
        text: 'The models docs list `MISTRAL_API_KEY`. Use a key from your Mistral account. Do not commit it.',
        code: 'export MISTRAL_API_KEY="..."',
      },
      {
        name: 'Name the model with the mistral/ prefix',
        text: 'The documented names are `mistral/mistral-large-latest`, `mistral/mistral-small-latest` and `mistral/mistral-medium-latest`. The docs treat Mistral as an OpenAI-compatible provider.',
        lang: 'python',
        code: 'from connectonion import Agent\n\nagent = Agent("assistant", model="mistral/mistral-large-latest")\nprint(agent.input("Hello!"))',
      },
      {
        name: 'Keep app access separate',
        text: 'Reading Gmail or Drive is still a `co` command, such as `co gmail` or `co gdrive`. Changing the model does not connect those apps. See the [models reference](/models).',
      },
    ],
    faq: [
      ['Is there a co mistral command?', 'No. Mistral is selected with `model="mistral/..."` and `MISTRAL_API_KEY`.'],
      ['Can I use a managed co/ Mistral model?', 'The models docs say managed keys are not yet available for Mistral. Use your own key.'],
      ['Does this connect Mistral to WeChat or Gmail?', 'No. Those are app commands. The model only decides which provider answers the agent.'],
      ['Where is the full model list?', 'On the [models page](/models) and in the framework models docs.'],
    ],
    related: [
      ['Models', '/models'],
      ['Use OpenRouter models', '/guides/openrouter-models'],
      ['Quick Start', '/quickstart'],
      ['中文版：用 Mistral 模型', '/zh/guides/mistral-models'],
    ],
    keywords: ['Mistral ConnectOnion', 'mistral/mistral-large-latest', 'MISTRAL_API_KEY', 'use Mistral models', 'ConnectOnion Mistral'],
    updated: UPDATED,
    checked: 'Model names and the MISTRAL_API_KEY requirement were checked against public/concepts/models.md on this site and docs/concepts/models.md in openonion/connectonion. We did not call the Mistral API for this page.',
  },
  {
    slug: 'openrouter-models',
    title: 'How to use OpenRouter models with ConnectOnion',
    seoTitle: 'Use OpenRouter models in ConnectOnion | ConnectOnion',
    description:
      'OpenRouter is a model provider, not an app CLI. Set OPENROUTER_API_KEY and pass model="openrouter/openai/gpt-4o-mini". Optional referer and title headers are documented.',
    answer:
      'OpenRouter is a model provider. ConnectOnion does not ship a `co openrouter` app command. The models docs say to set `OPENROUTER_API_KEY` and prefix the model with `openrouter/`, for example `Agent("assistant", model="openrouter/openai/gpt-4o-mini")`. Optional headers `OPENROUTER_HTTP_REFERER` and `OPENROUTER_X_TITLE` are recommended for attribution. This page is about which model an agent calls. It is not an app integration.',
    steps: [
      {
        name: 'Install the package',
        text: 'Pick the model in Python. There is no separate OpenRouter login inside `co gmail` or the other app commands.',
        code: 'pip install connectonion',
      },
      {
        name: 'Set the OpenRouter key',
        text: 'The docs also list two optional attribution variables.',
        code: 'export OPENROUTER_API_KEY="sk-or-..."\nexport OPENROUTER_HTTP_REFERER="https://your-app.example"\nexport OPENROUTER_X_TITLE="Your App Name"',
      },
      {
        name: 'Prefix the model with openrouter/',
        text: 'The documented example is `openrouter/openai/gpt-4o-mini`. The docs treat OpenRouter as an OpenAI-compatible provider. Use a model id that OpenRouter itself lists; this page does not invent other ids.',
        lang: 'python',
        code: 'from connectonion import Agent\n\nagent = Agent("assistant", model="openrouter/openai/gpt-4o-mini")\nprint(agent.input("Hello!"))',
      },
      {
        name: 'Keep app access separate',
        text: 'A model prefix does not sign in to Gmail, Drive or WeChat. Those stay `co` commands. See the [models reference](/models).',
      },
    ],
    faq: [
      ['Is there a co openrouter command?', 'No. OpenRouter is selected with `model="openrouter/..."` and `OPENROUTER_API_KEY`.'],
      ['What does the openrouter/ prefix look like?', 'The models docs use `openrouter/openai/gpt-4o-mini`: the prefix, then the provider and model id OpenRouter expects.'],
      ['Are the referer and title required?', 'The docs call them optional and recommended for attribution.'],
      ['Does this connect OpenRouter to an app?', 'No. It only chooses the model provider for the agent.'],
    ],
    related: [
      ['Models', '/models'],
      ['Use Mistral models', '/guides/mistral-models'],
      ['Quick Start', '/quickstart'],
      ['中文版：用 OpenRouter 模型', '/zh/guides/openrouter-models'],
    ],
    keywords: ['OpenRouter ConnectOnion', 'openrouter/openai/gpt-4o-mini', 'OPENROUTER_API_KEY', 'use OpenRouter models', 'ConnectOnion OpenRouter'],
    updated: UPDATED,
    checked: 'The openrouter/ prefix, OPENROUTER_API_KEY, and the optional attribution variables were checked against public/concepts/models.md on this site and docs/concepts/models.md in openonion/connectonion. We did not call OpenRouter for this page.',
  },
]

export function getSearchGuide(slug: string): Guide {
  const g = SEARCH_GUIDES.find((x) => x.slug === slug)
  if (!g) throw new Error(`Unknown search guide: ${slug}`)
  return g
}
