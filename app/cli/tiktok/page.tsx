import { ReleaseCliGuide } from '../../../components/ReleaseCliGuide'

export const metadata = {
  "title": "TikTok CLI: check a post plan before upload (co tiktok) | ConnectOnion",
  "description": "An experimental TikTok CLI. It checks a video file, caption and login, and prints a post plan. It does not upload or publish to TikTok yet.",
  "alternates": {
    "canonical": "/cli/tiktok"
  }
}

export default function Page() {
  return <ReleaseCliGuide name="tiktok" />
}
