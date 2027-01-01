import { makeMetadata } from '../../metadata'

export const metadata = makeMetadata(
  "Telegram CLI: send and answer messages (co telegram) | ConnectOnion",
  "A Telegram CLI for a bot you own. Send messages from a script, or let Claude Code or Codex receive and answer them. No webhook needed.",
  "/cli/telegram",
)

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
