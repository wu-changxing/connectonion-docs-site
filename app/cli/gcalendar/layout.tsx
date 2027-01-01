import { makeMetadata } from '../../metadata'

export const metadata = makeMetadata(
  "Google Calendar CLI with Meet links (co gcalendar) | ConnectOnion",
  "A Google Calendar CLI to list events, find free slots and create events or Google Meet links. Changes show a preview until you confirm.",
  "/cli/gcalendar",
)

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
