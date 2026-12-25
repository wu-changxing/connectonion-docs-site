import Link from 'next/link'
import { ReleaseCliGuide } from '../../../components/ReleaseCliGuide'

export const metadata = {
  "title": "Synology NAS CLI: Manage files without SSH | ConnectOnion",
  "description": "Use co syno over HTTPS or QuickConnect to search, download, upload and share Synology NAS files from your terminal. No SSH login or NAS package required.",
  "alternates": {
    "canonical": "/cli/synology"
  }
}

export default function Page() {
  return (
    <ReleaseCliGuide
      name="synology"
      intro={
        <div className="blog-prose mb-6">
          <p>Manage Synology NAS files from your computer over HTTPS or QuickConnect. File transfers work without SSH. Sign in with a DSM account that can open File Station, then run <code>co syno ls --json</code> to see your shared folders.</p>
          <ul>
            <li><Link href="/guides/synology-mcp">Synology MCP server or CLI? Choosing a NAS connection</Link></li>
            <li><Link href="/guides/synology-without-ssh">Synology NAS without SSH: Find and transfer files</Link></li>
            <li><Link href="/guides/synology-quickconnect-cli">Synology QuickConnect CLI: Sign in and verify access</Link></li>
            <li><Link href="/guides/codex-synology">Codex and Synology NAS: Review files before upload</Link></li>
            <li><Link href="/guides/claude-code-synology">Claude Code and Synology NAS</Link></li>
          </ul>
        </div>
      }
    />
  )
}
