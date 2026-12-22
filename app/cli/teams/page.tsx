import { ReleaseCliGuide } from '../../../components/ReleaseCliGuide'

export const metadata = {
  title: "Microsoft Teams CLI: read and send chats (co teams) | ConnectOnion",
  description: "A Microsoft Teams CLI for work and school accounts. Read chats, list teams and channels, and send a message after a preview.",
  alternates: { canonical: '/cli/teams' },
}

export default function Page() {
  return <ReleaseCliGuide name="teams" />
}
