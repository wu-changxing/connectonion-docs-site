import { makeMetadata } from '../../metadata'

export const metadata = makeMetadata(
  "SMS CLI: read texts from an Android phone (co sms) | ConnectOnion",
  "Pair an Android phone and read its text messages from the command line. Messages are decrypted on your computer, for you or an AI agent.",
  "/cli/sms",
)

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
