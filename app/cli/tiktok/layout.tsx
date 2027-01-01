import { makeMetadata } from '../../metadata'

export const metadata = makeMetadata(
  "TikTok CLI: check a post plan before upload (co tiktok) | ConnectOnion",
  "An experimental TikTok CLI. It checks a video file, caption and login, and prints a post plan. It does not upload or publish to TikTok yet.",
  "/cli/tiktok",
)

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
