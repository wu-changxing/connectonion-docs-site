import { makeMetadata } from '../../metadata'

export const metadata = makeMetadata(
  "YouTube CLI: upload and edit videos (co youtube) | ConnectOnion",
  "A YouTube CLI for uploads, titles and descriptions. Sign in with Google once, preview each upload, then confirm. Works with Claude Code and Codex.",
  "/cli/youtube",
)

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
