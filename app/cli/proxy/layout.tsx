import { makeMetadata } from '../../metadata'

export const metadata = makeMetadata(
  "co proxy: route a cloud browser through your home connection | ConnectOnion",
  "Lend this computer's internet connection to an agent you authorize, so a browser on a server reaches sites from your home network, not a data-centre address.",
  "/cli/proxy",
)

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
