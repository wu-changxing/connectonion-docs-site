import { makeMetadata } from '../../metadata'

export const metadata = makeMetadata(
  "co schedule: an agent's recurring work | ConnectOnion",
  "Write recurring work in .co/schedule.yaml, then see, check, run now, pause and resume it with co schedule.",
  "/cli/schedule",
)

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
