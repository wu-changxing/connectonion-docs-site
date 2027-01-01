import { makeMetadata } from '../../metadata'

export const metadata = makeMetadata(
  "Slack CLI: read, search and reply (co slack) | ConnectOnion",
  "An experimental Slack CLI for reading channel history, searching messages and replying in threads through an app you own. No public URL.",
  "/cli/slack",
)

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
