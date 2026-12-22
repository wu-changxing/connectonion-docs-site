import { ReleaseCliGuide } from '../../../components/ReleaseCliGuide'

export const metadata = {
  title: "WeChat CLI for Mac: read and search chats (co wechat) | ConnectOnion",
  description: "A read-only WeChat CLI for Mac. List recent chats, read one, search your messages and find contacts from the terminal. It cannot send.",
  alternates: { canonical: '/cli/wechat' },
}

export default function Page() {
  return <ReleaseCliGuide name="wechat" />
}
