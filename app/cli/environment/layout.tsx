import { makeMetadata } from '../../metadata'

export const metadata = makeMetadata(
  "Select global or project configuration | ConnectOnion",
  "Choose global keys.env or an explicit project file with co --env-file. Understand process overrides and whole-account provider credentials.",
  "/cli/environment",
)

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
