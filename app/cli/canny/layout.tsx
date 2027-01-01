import { makeMetadata } from '../../metadata'

export const metadata = makeMetadata(
  "Canny CLI: feedback, votes and changelog (co canny) | ConnectOnion",
  "A Canny CLI to find top-voted requests, read comments, change a status, reply and write changelog entries. Writes preview first.",
  "/cli/canny",
)

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
