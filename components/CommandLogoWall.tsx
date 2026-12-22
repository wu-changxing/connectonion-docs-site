import Link from 'next/link'
import type { IconType } from 'react-icons'
import { SiAsana, SiClaude, SiDiscord, SiGmail, SiGooglecalendar, SiGooglechrome, SiGoogledrive, SiGooglemeet, SiGooglesheets, SiJira, SiLinear, SiNotion, SiObsidian, SiOpenai, SiTelegram, SiTiktok, SiWechat, SiWhatsapp, SiYoutube } from 'react-icons/si'
import { LuAtSign, LuBookOpen, LuBrain, LuClock, LuCloud, LuGlobe, LuHardDrive, LuKeyRound, LuMail, LuMessageCircle, LuMessageSquareHeart, LuMic, LuNotebook, LuPackage, LuServer, LuTerminal, LuWorkflow } from 'react-icons/lu'
import { PiMicrosoftOutlookLogoFill, PiMicrosoftTeamsLogoFill } from 'react-icons/pi'
import { FaSlack } from 'react-icons/fa'

type Connection = {
  name: string
  command: string
  href: string
  icon: IconType
  color: string
}

const GROUPS: { label: string; items: Connection[] }[] = [
  {
    label: 'identity & memory',
    items: [
      { name: '0x address', command: 'co init', href: '/cli/init', icon: LuAtSign, color: '#15803d' },
      { name: 'Agent mailbox', command: 'co email', href: '/guides/ai-agent-email-address', icon: LuMail, color: '#15803d' },
      { name: 'co rem', command: 'co rem', href: '/rem', icon: LuBrain, color: '#15803d' },
      { name: 'Secrets', command: 'co env', href: '/cli/env', icon: LuKeyRound, color: '#15803d' },
    ],
  },
  {
    label: 'mail & calendar',
    items: [
      { name: 'Gmail', command: 'co gmail', href: '/guides/claude-code-gmail', icon: SiGmail, color: '#EA4335' },
      { name: 'Outlook', command: 'co outlook', href: '/guides/claude-code-outlook', icon: PiMicrosoftOutlookLogoFill, color: '#0078D4' },
      { name: 'Google Calendar', command: 'co gcalendar', href: '/guides/claude-code-google-calendar', icon: SiGooglecalendar, color: '#4285F4' },
      { name: 'Google Meet', command: 'co gcalendar meet', href: '/cli/gcalendar', icon: SiGooglemeet, color: '#00897B' },
    ],
  },
  {
    label: 'chat apps',
    items: [
      { name: 'WhatsApp', command: 'co whatsapp', href: '/guides/ai-agent-whatsapp', icon: SiWhatsapp, color: '#128C7E' },
      { name: 'Telegram', command: 'co telegram', href: '/guides/claude-code-telegram', icon: SiTelegram, color: '#0088CC' },
      { name: 'Discord', command: 'co discord', href: '/guides/claude-code-discord', icon: SiDiscord, color: '#5865F2' },
      { name: 'Slack', command: 'co slack', href: '/guides/claude-code-slack', icon: FaSlack, color: '#4A154B' },
      { name: 'Feishu / Lark', command: 'co feishu', href: '/guides/claude-code-feishu', icon: LuMessageCircle, color: '#3370FF' },
      { name: 'WeChat', command: 'co wechat', href: '/guides/claude-code-wechat', icon: SiWechat, color: '#07883D' },
      { name: 'Microsoft Teams', command: 'co teams', href: '/guides/claude-code-microsoft-teams', icon: PiMicrosoftTeamsLogoFill, color: '#4B53BC' },
      { name: 'SMS', command: 'co sms', href: '/cli/sms', icon: LuMail, color: '#15803d' },
    ],
  },
  {
    label: 'browser & files',
    items: [
      { name: 'Your Chrome', command: 'co browser', href: '/guides/ai-agent-browser', icon: SiGooglechrome, color: '#4285F4' },
      { name: 'Google Drive', command: 'co gdrive', href: '/guides/claude-code-google-drive', icon: SiGoogledrive, color: '#188038' },
      { name: 'Google Sheets', command: 'co gsheet', href: '/guides/claude-code-google-sheets', icon: SiGooglesheets, color: '#188038' },
      { name: 'OneDrive', command: 'co onedrive', href: '/guides/claude-code-onedrive', icon: LuCloud, color: '#0364B8' },
      { name: 'YouTube', command: 'co youtube', href: '/guides/claude-code-youtube', icon: SiYoutube, color: '#FF0000' },
      { name: 'TikTok', command: 'co tiktok', href: '/guides/claude-code-tiktok', icon: SiTiktok, color: '#0C1A11' },
      { name: 'Synology NAS', command: 'co syno', href: '/guides/claude-code-synology', icon: LuHardDrive, color: '#0086D1' },
    ],
  },
  {
    label: 'notes & tasks',
    items: [
      { name: 'Notion', command: 'co notion', href: '/guides/claude-code-notion', icon: SiNotion, color: '#0C1A11' },
      { name: 'Obsidian', command: 'co obsidian', href: '/guides/claude-code-obsidian', icon: SiObsidian, color: '#7C3AED' },
      { name: 'OneNote', command: 'co onenote', href: '/guides/claude-code-onenote', icon: LuNotebook, color: '#7719AA' },
      { name: 'Granola', command: 'co granola', href: '/guides/claude-code-granola', icon: LuMic, color: '#15803d' },
      { name: 'Linear', command: 'co linear', href: '/guides/claude-code-linear', icon: SiLinear, color: '#5E6AD2' },
      { name: 'Jira', command: 'co jira', href: '/guides/claude-code-jira', icon: SiJira, color: '#0052CC' },
      { name: 'Asana', command: 'co asana', href: '/guides/claude-code-asana', icon: SiAsana, color: '#C2413B' },
      { name: 'Canny', command: 'co canny', href: '/guides/claude-code-canny', icon: LuMessageSquareHeart, color: '#525DF9' },
    ],
  },
  {
    label: 'coding agents & skills',
    items: [
      { name: 'Claude Code', command: 'co claude', href: '/guides/connect-claude-code-to-apps', icon: SiClaude, color: '#C15F3C' },
      { name: 'Codex', command: 'co skills link', href: '/guides/connect-codex-to-apps', icon: SiOpenai, color: '#0C1A11' },
      { name: 'OpenCode', command: 'opencode run', href: '/guides/connect-opencode-to-apps', icon: LuTerminal, color: '#0C1A11' },
      { name: 'Hermes Agent', command: 'hermes chat', href: '/guides/connect-hermes-agent-to-apps', icon: LuTerminal, color: '#0C1A11' },
      { name: 'Your skills', command: 'co skills', href: '/cli/skills', icon: LuBookOpen, color: '#15803d' },
      { name: 'Shared skills', command: 'co sub', href: '/cli/sub', icon: LuPackage, color: '#15803d' },
    ],
  },
  {
    label: 'agents & servers',
    items: [
      { name: 'Remote agents', command: 'co call', href: '/cli/call', icon: LuWorkflow, color: '#15803d' },
      { name: 'Your internet', command: 'co proxy', href: '/cli/proxy', icon: LuGlobe, color: '#15803d' },
      { name: 'Your servers', command: 'co server', href: '/cli/server', icon: LuServer, color: '#15803d' },
      { name: 'Schedules', command: 'co schedule', href: '/cli/schedule', icon: LuClock, color: '#15803d' },
    ],
  },
]

export function CommandLogoWall() {
  return (
    <section aria-labelledby="connections-heading" className="mt-8 overflow-hidden rounded-2xl border border-gray-200 bg-white text-left shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-gray-200 bg-gray-50 px-4 py-3">
        <h2 id="connections-heading" className="m-0 text-base font-semibold text-gray-900">Choose what to connect</h2>
        <Link href="/cli" className="font-mono text-xs font-medium text-green-700 hover:underline">Browse all commands →</Link>
      </div>
      {GROUPS.map((group) => (
        <div key={group.label} className="border-b border-gray-100 px-3 py-3 last:border-b-0 sm:px-4">
          <h3 className="mb-2 px-1 font-mono text-xs font-medium text-green-700"># {group.label}</h3>
          <ul className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
            {group.items.map(({ name, command, href, icon: Icon, color }) => (
              <li key={command}>
                <Link href={href} className="group flex h-full min-w-0 items-center gap-2 rounded-lg px-2 py-2 transition-colors hover:bg-gray-50 focus-visible:bg-gray-50">
                  <span aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-md" style={{ color, backgroundColor: `color-mix(in srgb, ${color} 10%, white)` }}>
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs font-semibold leading-tight text-gray-900">{name}</span>
                    <span className="block break-words font-mono text-[11px] leading-tight text-gray-600">{command}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  )
}
