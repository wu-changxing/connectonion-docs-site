import { makeMetadata } from '../../metadata'

export const metadata = makeMetadata(
  "Microsoft Teams CLI: read and send chats (co teams) | ConnectOnion",
  "A Microsoft Teams CLI for work and school accounts. Read chats, list teams and channels, and send a message after a preview.",
  "/cli/teams",
)

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
