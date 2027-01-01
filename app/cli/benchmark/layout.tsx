import { makeMetadata } from '../../metadata'

export const metadata = makeMetadata(
  "co benchmark and co eval: test a skill before you change it | ConnectOnion",
  "Write the standard before editing a skill with co benchmark, then run every case on the real agent and read scored reports with co eval.",
  "/cli/benchmark",
)

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
