import { makeMetadata } from '../../metadata'

export const metadata = makeMetadata(
  "WhatsApp CLI: Send and Receive Messages from the Terminal (co whatsapp) | ConnectOnion",
  "WhatsApp CLI to send, receive and reply to messages from the terminal, with JSON output and QR linking. Use a dedicated number; ban risk applies.",
  "/cli/whatsapp",
)

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
