import { makeMetadata } from '../../metadata'

export const metadata = makeMetadata(
  "Synology NAS CLI: Manage files without SSH | ConnectOnion",
  "Use co syno over HTTPS or QuickConnect to search, download, upload and share Synology NAS files from your terminal. No SSH login or NAS package required.",
  "/cli/synology",
)

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
