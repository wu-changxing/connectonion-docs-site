import { ReleaseCliGuide } from '../../../components/ReleaseCliGuide'

export const metadata = {
  "title": "Gmail CLI: Read, Search, Send from Terminal | ConnectOnion",
  "description": "A Gmail CLI with no Google Cloud project to set up. Read, search, draft, send and reply from the terminal, or let Claude Code or Codex do it.",
  "alternates": {
    "canonical": "/cli/gmail"
  }
}

const comparison = `## How it compares with other Gmail command-line tools

\`co gmail\` needs no Google Cloud project and no app password: you sign in to Google in the browser once. The other tools here need a project, an app password or a token that you supply.

| Tool | Reads mail | What you set up first | Choose it when |
| --- | --- | --- | --- |
| \`co gmail\` | Yes | \`co auth google\`, in the browser | You want Gmail in the terminal, or in Claude Code or Codex, with a review step before a draft is sent |
| [\`gwscli\`](https://developers.google.com/workspace/guides/workspace-cli), Google's official Workspace CLI | Yes | A Google Cloud project and an OAuth client | You want Google's own tool |
| [\`gog\`](https://github.com/openclaw/gogcli) | Yes | A Google Cloud project and a Desktop OAuth client | You want one command for most of Google Workspace, with a read-only mode |
| [Himalaya](https://github.com/pimalaya/himalaya) | Yes | An app password, or a token from another program | You also read mail from other providers, over IMAP, JMAP or Microsoft Graph |
| [\`msmtp\`](https://marlam.de/msmtp/) | No, it only sends | An app password, or an OAuth token | A server or a script only has to send mail |

An app password works only on an account with 2-Step Verification, and Google says that [app passwords aren't recommended](https://support.google.com/accounts/answer/185833).

The other tools are described from their own documentation, read on January 1, 2027.

`

/** The release guide, without the notes on which old version brought what, plus the comparison. */
function gmailMarkdown(source: string) {
  const edits: [RegExp, string][] = [
    [/^(### Structured pages and mailbox actions) \(1\.8\.4 candidate\)$/m, '$1'],
    [/The provider-preserved marker fallback shipped in[\s\S]*?Message-ID lookup\. (?=The live acceptance)/, ''],
    [/The 1\.8\.4 implementation\s+defaults to global settings/, 'The default is\n  global settings'],
  ]
  // Each edit is skipped once the synced guide no longer has the old wording.
  const text = edits.reduce((md, [from, to]) => md.replace(from, to), source)
  const at = text.indexOf('\n## Commands\n')
  if (at < 0) throw new Error('Missing Commands section in the co gmail guide')
  return text.slice(0, at + 1) + comparison + text.slice(at + 1)
}

export default function Page() {
  return <ReleaseCliGuide name="gmail" transformMarkdown={gmailMarkdown} />
}
