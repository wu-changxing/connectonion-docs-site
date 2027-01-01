import { makeMetadata } from '../../metadata'

export const metadata = makeMetadata(
  "Feishu CLI & Lark CLI: Bot Messages in Terminal | ConnectOnion",
  "Feishu CLI and Lark CLI for your bots: scan a QR code to create the bot, read incoming messages as JSON and reply from the terminal or an AI agent.",
  "/cli/feishu",
)

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
