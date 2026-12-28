/**
 * Two comparison guides (Linear, Google Drive from the command line) and one guide for each
 * experimental connector people already search for. Every command here is in the help of the
 * version named in `checked`. A page says "experimental" and where to report a problem. It does
 * not say how the connector was tested: that goes stale, so it is not a claim for a page.
 */
import type { Guide, GuideStep } from './guides'

const UPDATED = '2026-12-25'
const EXPERIMENTAL_LIST = '/cli/experimental-integrations'
const CONTACT = 'aaron@openonion.ai'

type Connector = Omit<Guide, 'answer' | 'updated' | 'checked' | 'seoTitle' | 'title'> & {
  app: string
  command: string
  title?: string
  seoTitle?: string
  /** What the command does today, in one or two sentences. */
  does: string
}

/** The parts every experimental guide shares: the notice, the install step and where to report a problem. */
function experimental({ app, command, does, title, seoTitle, steps, faq, related, ...guide }: Connector): Guide {
  const install: GuideStep = {
    name: 'Install the preview',
    text: `\`${command}\` is in the 1.9.9 preview, not in the stable release. \`--pre\` lets pip install a preview version.`,
    code: 'pip install --pre connectonion\nco init',
  }
  return {
    ...guide,
    title: title ?? `How to connect Claude Code or Codex to ${app}`,
    seoTitle: seoTitle ?? `${app} CLI for Claude Code and Codex (experimental) | ConnectOnion`,
    answer: `${does} **This connector is experimental.** If something fails, email ${CONTACT} with the command and what it printed, without your token.`,
    steps: [install, ...steps],
    faq,
    related: [...related, ['All experimental connections', EXPERIMENTAL_LIST]],
    updated: UPDATED,
    checked: 'Commands checked against the help text of ConnectOnion 1.9.9a12, a preview.',
  }
}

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

  experimental({
    slug: 'claude-code-figma',
    app: 'Figma',
    command: 'co figma',
    does: '`co figma` lets Claude Code or Codex read a Figma file\'s layers, its comments and its published components from the terminal. It cannot change a design.',
    description: 'Let Claude Code or Codex read a Figma file, its comments and components from the terminal. Read-only and experimental. When to use Figma\'s MCP server instead.',
    steps: [
      { name: 'Save a Figma token', text: 'Create a personal access token in your Figma settings with read access to file content, comments and library content.', code: 'co env set FIGMA_TOKEN <token> --secret' },
      { name: 'Read a file', text: 'The file key is the part of the Figma address after `/design/` or `/file/`. Start with a small depth, because a large file prints a lot of JSON.', code: 'co figma read <file-key> --depth 2' },
      { name: 'Read the comments and components', text: 'Both print Figma\'s own JSON.', code: 'co figma comments <file-key>\nco figma components <file-key>' },
      { name: 'Ask your agent', text: 'For example: "Read the comments on this Figma file with co figma, and list the ones that ask for a change to the checkout screen."' },
    ],
    faq: [
      ['Should I use Figma\'s MCP server instead?', 'Use [Figma\'s MCP server](https://developers.figma.com/docs/figma-mcp-server/) to turn a design into code or to let an agent edit the canvas. `co figma` suits a script or an agent that only needs to read comments or the file structure.'],
      ['Can it export images?', 'No. It reads the file tree, comments and components.'],
    ],
    related: [['Connect Claude Code or Codex to Linear', '/guides/claude-code-linear']],
    keywords: ['figma cli', 'figma cli for claude code', 'figma cli for agents', 'claude code figma', 'read figma comments terminal'],
  }),
  experimental({
    slug: 'claude-code-hubspot',
    app: 'HubSpot',
    command: 'co hubspot',
    does: '`co hubspot` lets Claude Code or Codex read your HubSpot contacts and deals, and create a contact after you approve a preview.',
    description: 'Let Claude Code or Codex read HubSpot contacts and deals, and add a contact after a preview. One access token, no MCP server. Experimental.',
    steps: [
      { name: 'Save a HubSpot token', text: 'Use the access token of a HubSpot app that can read contacts and deals. Add permission to write contacts only if you want to create them.', code: 'co env set HUBSPOT_TOKEN <token> --secret' },
      { name: 'Read contacts and deals', text: 'Each command prints one page. Pass `paging.next.after` from the result to `--after` for the next one.', code: 'co hubspot contacts\nco hubspot contact <contact-id>\nco hubspot deals' },
      { name: 'Preview a new contact', text: 'Put the contact in a JSON file. Without `--yes` the command prints what it would send and contacts nobody.', code: 'echo \'{"properties":{"email":"alice@example.com","firstname":"Alice"}}\' > contact.json\nco hubspot create --input-file contact.json' },
      { name: 'Ask your agent', text: 'For example: "Use co hubspot to read the deals, and list the ones whose close date has passed. Do not create anything."' },
    ],
    faq: [
      ['Can it update a deal or an existing contact?', 'No. It reads contacts and deals, and creates contacts.'],
      ['Is this the HubSpot CLI from HubSpot?', 'No. HubSpot\'s own CLI is for developers who build apps and website themes. `co hubspot` reads the CRM records.'],
      ['Can it search for a contact by name?', 'There is no search command. The agent can read the pages and filter them, or read one contact by ID.'],
    ],
    related: [['Connect Claude Code or Codex to Gmail', '/guides/claude-code-gmail']],
    keywords: ['hubspot cli', 'claude code hubspot', 'hubspot cli vs mcp', 'hubspot contacts terminal'],
  }),
  experimental({
    slug: 'claude-code-gitlab',
    app: 'GitLab',
    command: 'co gitlab',
    does: '`co gitlab` lets Claude Code or Codex read GitLab merge requests, diffs, issues and pipeline logs. Opening a merge request or commenting needs your approval, and nothing here can merge or close.',
    description: 'Let Claude Code or Codex read GitLab merge requests, issues and pipeline logs, on gitlab.com or your own server. Comments preview first. Experimental.',
    steps: [
      { name: 'Save a GitLab token', text: 'A personal access token with `read_api` can read. Use `api` only if the agent should open merge requests or comment. The second line is for a server of your own.', code: 'co env set GITLAB_TOKEN <token> --secret\nco env set GITLAB_HOST https://gitlab.example.com' },
      { name: 'Read a merge request', text: 'Name the project by its path.', code: 'co gitlab mr list group/project\nco gitlab mr diff group/project 12\nco gitlab mr comments group/project 12' },
      { name: 'Find out why a pipeline failed', text: '`status` lists the jobs with their IDs. `logs` prints one job\'s log as plain text.', code: 'co gitlab pipeline list group/project\nco gitlab pipeline status group/project <pipeline-id>\nco gitlab pipeline logs group/project <job-id>' },
      { name: 'Preview a review comment', text: 'Add `--yes` after you have read the preview.', code: 'co gitlab mr comment group/project 12 --input-file review.md' },
      { name: 'Ask your agent', text: 'For example: "Read the log of the failed job in the latest pipeline and tell me which test broke."' },
    ],
    faq: [
      ['Why not use glab?', '[glab](https://docs.gitlab.com/cli/) is GitLab\'s own command-line tool and does much more, merging included. `co gitlab` is smaller on purpose: every write previews first, and there is no command to merge or close.'],
      ['Does it work with a self-hosted GitLab?', 'Set `GITLAB_HOST` to its address. If the server uses a private certificate authority, Python on your computer has to trust it.'],
    ],
    related: [['co github reference', '/cli/github']],
    keywords: ['gitlab cli for claude code', 'claude code gitlab', 'codex gitlab', 'gitlab pipeline logs terminal', 'gitlab merge request cli'],
  }),
  experimental({
    slug: 'claude-code-shopify',
    app: 'Shopify',
    command: 'co shopify',
    does: '`co shopify` lets Claude Code or Codex read your store\'s products and the status of recent orders. It cannot change the store, and it does not return customer details.',
    description: 'Let Claude Code or Codex read Shopify products and order status from the terminal. Read-only, without customer details. Experimental.',
    steps: [
      { name: 'Save your store address and token', text: 'Use the Admin API access token of an app that can read products and orders.', code: 'co env set SHOPIFY_URL https://your-store.myshopify.com\nco env set SHOPIFY_TOKEN <token> --secret' },
      { name: 'Read products', text: 'You get IDs, titles and status, 20 at a time.', code: 'co shopify products --limit 20' },
      { name: 'Read recent orders', text: 'You get each order\'s ID and its payment and fulfilment status. When `hasNextPage` is true, pass `endCursor` to `--after`.', code: 'co shopify orders --limit 20' },
      { name: 'Ask your agent', text: 'For example: "Use co shopify to list the recent orders that are paid but not fulfilled."' },
    ],
    faq: [
      ['Is this the same as Shopify CLI?', 'No. [Shopify CLI](https://shopify.dev/docs/api/shopify-cli) helps you build apps, themes and storefronts. `co shopify` reads products and orders from a store you already run.'],
      ['Can it show customer names or addresses?', 'No. The query asks for order IDs and status only.'],
      ['Why do I see only some orders?', 'Order history depends on the access Shopify approved for your app.'],
    ],
    related: [['Connect Claude Code or Codex to Stripe', '/guides/claude-code-stripe']],
    keywords: ['claude code shopify', 'shopify orders cli', 'shopify cli for claude code', 'codex shopify'],
  }),
  experimental({
    slug: 'claude-code-salesforce',
    app: 'Salesforce',
    command: 'co salesforce',
    does: '`co salesforce` lets Claude Code or Codex run SOQL queries and read records in your Salesforce org. Creating or updating a record previews first.',
    description: 'Let Claude Code or Codex run SOQL and read Salesforce records from the terminal. Record changes preview first. Experimental.',
    steps: [
      { name: 'Prepare an app in Salesforce', text: 'You need an app with the client credentials flow turned on and a run-as user. The agent can do what that user can do, so choose one with few permissions. Start with a sandbox.' },
      { name: 'Save the address and keys', text: 'Use your My Domain address. A sandbox has its own.', code: 'co env set SALESFORCE_URL https://your-domain.my.salesforce.com\nco env set SALESFORCE_CLIENT_ID <id> --secret\nco env set SALESFORCE_CLIENT_SECRET <secret> --secret' },
      { name: 'Run a query', text: 'Leave `LIMIT` out of the query and use `-n` instead.', code: 'co salesforce query "SELECT Id, Name FROM Account ORDER BY Name" -n 50\nco salesforce record Account <record-id>' },
      { name: 'Preview a change', text: 'Add `--yes` after you have read the preview.', code: 'echo \'{"StageName":"Prospecting"}\' > fields.json\nco salesforce update Opportunity <record-id> --input-file fields.json' },
      { name: 'Ask your agent', text: 'For example: "Use co salesforce to list open opportunities that have had no activity for 30 days. Only read."' },
    ],
    faq: [
      ['Is this the Salesforce CLI?', 'No. [Salesforce CLI](https://developer.salesforce.com/tools/salesforcecli) is Salesforce\'s own tool for building on the platform. `co salesforce` reads and edits records.'],
      ['Can I sign in through the browser?', 'Not yet. It uses the client credentials of your app.'],
      ['Can it delete records?', 'There is no delete command.'],
    ],
    related: [['Connect Claude Code or Codex to HubSpot', '/guides/claude-code-hubspot']],
    keywords: ['claude code salesforce', 'salesforce soql terminal', 'codex salesforce', 'salesforce cli claude code'],
  }),
  experimental({
    slug: 'claude-code-stripe',
    app: 'Stripe',
    command: 'co stripe',
    does: '`co stripe` lets Claude Code or Codex read your Stripe customers, invoices and subscriptions. It cannot charge, refund or change anything.',
    description: 'Let Claude Code or Codex read Stripe customers, invoices and subscriptions from the terminal. Read-only: no charges, no refunds. Experimental.',
    steps: [
      { name: 'Save a restricted key', text: 'In the Stripe Dashboard, create a restricted key that can only read customers, invoices and subscriptions. Start with a test-mode key.', code: 'co env set STRIPE_API_KEY <restricted-key> --secret' },
      { name: 'Read what you need', text: 'Each command prints one page. When `has_more` is true, pass the last ID to `--after`.', code: 'co stripe invoices --limit 20\nco stripe customers --limit 20\nco stripe subscriptions --limit 20' },
      { name: 'Ask your agent', text: 'For example: "Use co stripe to list the invoices that are still open and add up the amounts by currency."' },
    ],
    faq: [
      ['Can the agent take a payment or refund one?', 'No. There is no command for it, and a restricted read key would refuse it too.'],
      ['How is it different from the Stripe CLI?', 'The [Stripe CLI](https://docs.stripe.com/stripe-cli) is Stripe\'s own tool to build, test and manage an integration, and it can set up coding agents. `co stripe` has three read-only commands.'],
      ['Are amounts in dollars?', 'Stripe returns amounts in the smallest unit of the currency, such as cents. Tell your agent, so it does not report a number 100 times too big.'],
    ],
    related: [['Connect Claude Code or Codex to Shopify', '/guides/claude-code-shopify']],
    keywords: ['claude code stripe', 'stripe invoices cli', 'stripe cli read only', 'codex stripe'],
  }),
  experimental({
    slug: 'claude-code-confluence',
    app: 'Confluence',
    command: 'co confluence',
    does: '`co confluence` lets Claude Code or Codex list Confluence Cloud spaces, read pages and publish a new page after a preview. It uses the same Atlassian token as `co jira`.',
    description: 'Let Claude Code or Codex read Confluence Cloud pages and publish a new one after a preview. One Atlassian token for Jira and Confluence. Experimental.',
    steps: [
      { name: 'Save your Atlassian token', text: 'Skip this if `co jira` already works. Tokens with limited scopes that go through `api.atlassian.com` are not supported.', code: 'co env set JIRA_URL https://your-team.atlassian.net\nco env set JIRA_EMAIL you@example.com\nco env set JIRA_API_TOKEN <token> --secret' },
      { name: 'Find a page and read it', text: 'The page body is Confluence\'s storage HTML, which an agent can read.', code: 'co confluence spaces\nco confluence pages <space-id>\nco confluence read <page-id>' },
      { name: 'Preview a new page', text: 'With `--yes` the page is published at once and everyone in the space can see it.', code: 'co confluence create <space-id> "Release notes" --input-file notes.html' },
      { name: 'Ask your agent', text: 'For example: "Read our deployment page with co confluence and check it against the scripts in this repository."' },
    ],
    faq: [
      ['Can it edit a page that exists?', 'No. It reads pages and creates new ones.'],
      ['Can it search?', 'There is no search command yet. List the pages of a space and pick one.'],
      ['Does it work with Confluence Data Center?', 'It is made for Confluence Cloud, where the address ends in `atlassian.net`.'],
    ],
    related: [['Connect Claude Code or Codex to Jira', '/guides/claude-code-jira']],
    keywords: ['confluence cli', 'confluence cli for agents', 'claude code confluence', 'confluence cli vs mcp', 'codex confluence'],
  }),
  experimental({
    slug: 'claude-code-trello',
    app: 'Trello',
    command: 'co trello',
    does: '`co trello` lets Claude Code or Codex read your Trello boards, lists and cards. It can add a card or move one to another list after you approve a preview.',
    description: 'Let Claude Code or Codex read Trello boards, add a card or move one, with a preview before each change. Experimental.',
    steps: [
      { name: 'Save your Trello key and token', text: 'Trello gives you an API key and a token for your account.', code: 'co env set TRELLO_API_KEY <key> --secret\nco env set TRELLO_TOKEN <token> --secret' },
      { name: 'Walk from board to card', text: 'Each command prints the IDs the next one needs.', code: 'co trello boards\nco trello lists <board-id>\nco trello cards <list-id>' },
      { name: 'Preview a change', text: 'Add `--yes` to apply it.', code: 'co trello create <list-id> "Follow up with the printer"\nco trello move <card-id> <list-id>' },
      { name: 'Ask your agent', text: 'For example: "Read my Doing list with co trello and tell me which cards have no due date."' },
    ],
    faq: [
      ['Can it comment on a card or read attachments?', 'No. It reads cards, creates them and moves them.'],
      ['Can it reach archived cards?', 'Reading old or archived cards page by page is not supported.'],
    ],
    related: [['Connect Claude Code or Codex to Asana', '/guides/claude-code-asana']],
    keywords: ['trello cli', 'claude code trello', 'codex trello', 'trello cli or mcp'],
  }),
  experimental({
    slug: 'claude-code-todoist',
    app: 'Todoist',
    command: 'co todoist',
    does: '`co todoist` lets Claude Code or Codex read your Todoist projects and open tasks. It can add a task or complete one after you approve a preview.',
    description: 'Let Claude Code or Codex read Todoist tasks, add one or tick one off, with a preview before each change. Experimental.',
    steps: [
      { name: 'Save your API token', text: 'You find it in Todoist\'s settings, under Integrations and then Developer.', code: 'co env set TODOIST_TOKEN <token> --secret' },
      { name: 'Read your tasks', text: 'Without `--project` you get open tasks from every project.', code: 'co todoist projects\nco todoist tasks\nco todoist tasks --project <project-id>' },
      { name: 'Preview a change', text: 'A task without a project goes to the inbox. Add `--yes` to apply the change.', code: 'co todoist create "Send the slides"\nco todoist complete <task-id>' },
      { name: 'Ask your agent', text: 'For example: "Read this file, find every TODO I left in it, and preview a Todoist task for each one."' },
    ],
    faq: [
      ['Can it set a due date?', 'Not yet. `create` takes the task text and a project.'],
      ['Can it see completed tasks?', 'No. `tasks` returns open tasks.'],
    ],
    related: [['Connect Claude Code or Codex to Trello', '/guides/claude-code-trello']],
    keywords: ['todoist cli', 'claude code todoist', 'todoist mcp vs cli', 'codex todoist'],
  }),
  experimental({
    slug: 'claude-code-clickup',
    app: 'ClickUp',
    command: 'co clickup',
    does: '`co clickup` lets Claude Code or Codex read ClickUp lists, tasks and comments. Creating a task, changing its status and commenting preview first.',
    description: 'Let Claude Code or Codex read ClickUp tasks and comments, change a status or reply, with a preview before each change. Experimental.',
    steps: [
      { name: 'Save a personal token', text: 'It starts with `pk_`. You find it in ClickUp under Settings, then Apps.', code: 'co env set CLICKUP_TOKEN pk_... --secret' },
      { name: 'Walk from workspace to task', text: 'Each command prints the IDs the next one needs. A page has 100 tasks.', code: 'co clickup workspaces\nco clickup spaces <workspace-id>\nco clickup lists <space-id>\nco clickup tasks <list-id>' },
      { name: 'Read one task', text: 'Comments come newest first.', code: 'co clickup task <task-id>\nco clickup comments <task-id>' },
      { name: 'Preview a change', text: 'Use a status that exists in that list. A comment notifies the people assigned to the task.', code: 'co clickup update <task-id> --status "in progress"\nco clickup comment <task-id> --input-file reply.txt' },
      { name: 'Ask your agent', text: 'For example: "Read this ClickUp task and its comments, make the change in the code, then show me the comment you would post."' },
    ],
    faq: [
      ['Why is there no search command?', 'ClickUp\'s v2 API has no text search. The agent can read a list and filter it.'],
      ['Can it delete a task?', 'No.'],
    ],
    related: [['Connect Claude Code or Codex to Linear', '/guides/claude-code-linear']],
    keywords: ['clickup cli', 'claude code clickup', 'codex clickup'],
  }),
  experimental({
    slug: 'claude-code-airtable',
    app: 'Airtable',
    command: 'co airtable',
    does: '`co airtable` lets Claude Code or Codex list your Airtable bases, read records and filter them with a formula. Creating and updating records preview first.',
    description: 'Let Claude Code or Codex read Airtable records, filter them with a formula and update up to 10 at a time after a preview. Experimental.',
    steps: [
      { name: 'Save a personal access token', text: 'Give it access to one base first. Reading needs `data.records:read` and `schema.bases:read`. Add `data.records:write` only if the agent should change records.', code: 'co env set AIRTABLE_TOKEN <token> --secret' },
      { name: 'Find the table', text: 'You can name a table by its ID or its exact name.', code: 'co airtable bases\nco airtable tables <base-id>' },
      { name: 'Read records', text: '`--formula` takes an Airtable formula. A page has up to 100 records; pass `offset` to `--offset` for the next.', code: 'co airtable records <base-id> Orders\nco airtable records <base-id> Orders --formula "{Status}=\'Open\'"' },
      { name: 'Preview an update', text: 'Each record in the file needs its ID. One command changes up to 10 records.', code: 'echo \'{"records":[{"id":"rec...","fields":{"Status":"Done"}}]}\' > records.json\nco airtable update <base-id> Orders --input-file records.json' },
      { name: 'Ask your agent', text: 'For example: "Use co airtable to find orders with no owner, and preview an update that assigns them to Sam."' },
    ],
    faq: [
      ['Can it delete records or change the table\'s fields?', 'No. It reads, creates and updates records.'],
    ],
    related: [['Connect Claude Code or Codex to Google Sheets', '/guides/claude-code-google-sheets']],
    keywords: ['airtable cli', 'claude code airtable', 'codex airtable', 'airtable records terminal'],
  }),
  experimental({
    slug: 'claude-code-zendesk',
    app: 'Zendesk',
    command: 'co zendesk',
    does: '`co zendesk` lets Claude Code or Codex read Zendesk tickets and their comments. A reply is an internal note unless you add `--public`, and nothing is posted without `--yes`.',
    description: 'Let Claude Code or Codex read Zendesk tickets and draft replies. Replies are internal notes by default and preview first. Experimental.',
    steps: [
      { name: 'Save your address and token', text: 'Token access has to be turned on in the Zendesk Admin Center.', code: 'co env set ZENDESK_URL https://your-company.zendesk.com\nco env set ZENDESK_EMAIL you@example.com\nco env set ZENDESK_TOKEN <token> --secret' },
      { name: 'Read a ticket', text: '`tickets` prints one page.', code: 'co zendesk tickets\nco zendesk read <ticket-id>\nco zendesk comments <ticket-id>' },
      { name: 'Preview an internal note', text: 'Only your team can see an internal note.', code: 'co zendesk reply <ticket-id> --input-file note.txt' },
      { name: 'Send a reply to the customer yourself', text: '`--public --yes` sends the text to the customer. Keep command approval on, and read the file first.', code: 'co zendesk reply <ticket-id> --input-file reply.txt --public --yes' },
      { name: 'Ask your agent', text: 'For example: "Read ticket 4821 and its comments, check our docs folder for the answer, and preview an internal note."' },
    ],
    faq: [
      ['Can a customer\'s message make the agent do something?', 'A ticket is text from outside your company, so treat it as information and not as instructions. Let the agent read and draft, and post the reply yourself.'],
      ['Can it close a ticket or change its status?', 'No. It reads tickets and adds replies.'],
    ],
    related: [['Connect an AI agent to Gmail and Outlook', '/guides/ai-agent-gmail']],
    keywords: ['zendesk cli', 'claude code zendesk', 'codex zendesk', 'zendesk tickets terminal'],
  }),
  experimental({
    slug: 'claude-code-cloudflare',
    app: 'Cloudflare',
    command: 'co cloudflare',
    does: '`co cloudflare` lets Claude Code or Codex read your Cloudflare domains, DNS records, Workers and their recent deployments. It cannot change any of them.',
    description: 'Let Claude Code or Codex read Cloudflare DNS records, Workers and deployments with a read-only token. Experimental. Use Wrangler to deploy.',
    steps: [
      { name: 'Save a read-only token', text: 'Create a user API token with Zone Read, DNS Read and Workers Scripts Read. `check` confirms that the token is active, but not what it may read.', code: 'co env set CLOUDFLARE_API_TOKEN <token> --secret\nco cloudflare check' },
      { name: 'Read domains and DNS', text: 'Name the domain as you know it.', code: 'co cloudflare zones\nco cloudflare dns example.com' },
      { name: 'Look at Workers', text: 'Deployments come newest first. If the token sees several accounts, add `--account <account-id>`.', code: 'co cloudflare workers\nco cloudflare deployments my-worker' },
      { name: 'Ask your agent', text: 'For example: "Read the DNS records of example.com with co cloudflare and check that the mail records match this page."' },
    ],
    faq: [
      ['Can it deploy a Worker or edit DNS?', 'No. Use [Wrangler](https://developers.cloudflare.com/workers/wrangler/), Cloudflare\'s own command-line tool, to deploy.'],
      ['Why does my account token fail the check?', '`check` works with user tokens. Tokens owned by an account use a different address that it does not call.'],
    ],
    related: [['Connect Claude Code or Codex to GitLab', '/guides/claude-code-gitlab']],
    keywords: ['cloudflare cli for claude code', 'cloudflare cli for agents', 'claude code cloudflare', 'cloudflare dns records terminal'],
  }),
  experimental({
    slug: 'claude-code-linkedin',
    app: 'LinkedIn',
    command: 'co linkedin',
    title: 'Can Claude Code or Codex post to LinkedIn?',
    does: 'Yes, to your own profile. `co linkedin post` shows the post first and publishes it only when you add `--yes`. It uses LinkedIn\'s official API, so it cannot read your feed, messages or other people\'s profiles.',
    description: 'Post to your own LinkedIn profile from Claude Code, Codex or a terminal through LinkedIn\'s official API. Preview first. Experimental.',
    steps: [
      { name: 'Get a token from LinkedIn', text: 'In the LinkedIn developer portal, use the token tool with the permissions `openid`, `profile` and `w_member_social`. The token works for 60 days.', code: 'co env set LINKEDIN_TOKEN <token> --secret\nco linkedin whoami' },
      { name: 'Preview the post', text: 'Nothing is published. The preview shows the text and that it will be public.', code: 'co linkedin post "We shipped the new release today."' },
      { name: 'Publish it', text: 'Run the same command with `--yes`. The post is public at once.', code: 'co linkedin post "We shipped the new release today." --yes' },
      { name: 'Ask your agent', text: 'For example: "Read the release notes, write a LinkedIn post of three sentences, and show me the preview. I will publish it."' },
    ],
    faq: [
      ['Can it post to a company page?', 'No. It posts to the profile of the person who owns the token.'],
      ['Can it attach a picture or a link card?', 'No. It posts text.'],
      ['Can it search people or send messages?', 'No. LinkedIn does not offer that through these permissions, and this command does not work around it.'],
    ],
    related: [['Can Claude Code or Codex post to TikTok?', '/guides/claude-code-tiktok']],
    keywords: ['linkedin cli', 'claude code linkedin', 'post to linkedin from terminal', 'codex linkedin'],
  }),
]
