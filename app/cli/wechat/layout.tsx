import { makeMetadata } from '../../metadata'

export const metadata = makeMetadata(
  "WeChat CLI for Mac: read and search chats (co wechat) | ConnectOnion",
  "A read-only WeChat CLI for Mac. List recent chats, read one, search your messages and find contacts from the terminal. It cannot send.",
  "/cli/wechat",
)

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
