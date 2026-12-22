import { ReleaseCliGuide } from '../../../components/ReleaseCliGuide'

export const metadata = {
  "title": "SMS CLI: read texts from an Android phone (co sms) | ConnectOnion",
  "description": "Pair an Android phone and read its text messages from the command line. Messages are decrypted on your computer, for you or an AI agent.",
  "alternates": {
    "canonical": "/cli/sms"
  }
}

export default function Page() {
  return <ReleaseCliGuide name="sms" />
}
