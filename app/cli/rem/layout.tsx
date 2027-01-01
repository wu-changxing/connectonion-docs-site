import { makeMetadata } from '../../metadata'

export const metadata = makeMetadata(
  "co rem: Personal AI Notebook Commands | ConnectOnion",
  "Choose sources, check notebook coverage with co rem status, open local notes and configure scheduled updates. Includes recovery steps for interrupted runs.",
  "/cli/rem",
)

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
