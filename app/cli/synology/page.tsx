import { ReleaseCliGuide } from '../../../components/ReleaseCliGuide'

export const metadata = {
  "title": "Synology NAS CLI for file search, transfers and sharing | ConnectOnion",
  "description": "Connect with co syno, list NAS folders, search for files, download a document and manage expiring share links from the terminal.",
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
