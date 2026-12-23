import { ReleaseCliGuide } from '../../../components/ReleaseCliGuide'

export const metadata = {
  "title": "Synology CLI & NAS CLI: Search, Transfer, Share | ConnectOnion",
  "description": "Synology CLI for your NAS (co syno): connect over HTTPS or QuickConnect without SSH, search, download and upload files, and create share links that expire.",
  "alternates": {
    "canonical": "/cli/synology"
  }
}

export default function Page() {
  return (
    <ReleaseCliGuide
      name="synology"
      intro={<p className="mb-6 leading-7">After signing in, run <code>co syno status --json</code> to check the active NAS profile. Use <code>co syno ls /home/docs --json</code> with a folder you can access, then copy the exact file path from the listing into your download command.</p>}
    />
  )
}
