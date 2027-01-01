import { makeMetadata } from '../../metadata'

export const metadata = makeMetadata(
  "Outlook CLI: mail, calendar and Teams (co outlook) | ConnectOnion",
  "An Outlook CLI with no Azure app to register. Read, search, draft, schedule and send mail, and manage your calendar and Teams meetings.",
  "/cli/outlook",
)

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
