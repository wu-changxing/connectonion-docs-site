import { makeMetadata } from '../../metadata'

export const metadata = makeMetadata(
  "co server: register, check and deploy onto servers you own | ConnectOnion",
  "Register a machine, preflight it and name the requirement that failed, then deploy onto it with co deploy --to.",
  "/cli/server",
)

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
