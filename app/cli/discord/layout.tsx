import { makeMetadata } from '../../metadata'

export const metadata = makeMetadata(
  "Discord CLI: Read, Post, Manage a Server | ConnectOnion",
  "Discord CLI (co discord) for a bot you own: read channels, post messages, and manage roles and members from the terminal. Server changes show a preview first.",
  "/cli/discord",
)

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
