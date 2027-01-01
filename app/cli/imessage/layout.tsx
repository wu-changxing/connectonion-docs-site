import { makeMetadata } from '../../metadata'

export const metadata = makeMetadata(
  "iMessage CLI for Mac: listen, reply, send (co imessage) | ConnectOnion",
  "An iMessage CLI for Mac. Wait for a message, reply in the same chat or send a new one from the terminal or an AI agent. Experimental, in the 1.9.9 preview.",
  "/cli/imessage",
)

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
