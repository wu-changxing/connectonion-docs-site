import { makeMetadata } from '../../metadata'

export const metadata = makeMetadata(
  "co env: inspect and edit environment settings | ConnectOnion",
  "Inspect configuration sources with values redacted, set or remove settings, and diagnose malformed keys.env files with co env.",
  "/cli/env",
)

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
