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
}

const GROUPS: { label: string; items: Connection[] }[] = [
  {
    label: 'identity & memory',
    items: [
      { name: '0x address', command: 'co init', href: '/cli/init', icon: LuAtSign },
      { name: 'Agent mailbox', command: 'co email', href: '/guides/ai-agent-email-address', icon: LuMail },
      { name: 'co rem', command: 'co rem', href: '/rem', icon: LuBrain },
      { name: 'Secrets', command: 'co env', href: '/cli/env', icon: LuKeyRound },
    ],
  },
  {
    label: 'mail & calendar',
    items: [
      { name: 'Gmail', command: 'co gmail', href: '/guides/claude-code-gmail', icon: SiGmail },
      { name: 'Outlook', command: 'co outlook', href: '/guides/claude-code-outlook', icon: PiMicrosoftOutlookLogoFill },
      { name: 'Google Calendar', command: 'co gcalendar', href: '/guides/claude-code-google-calendar', icon: SiGooglecalendar },
      { name: 'Google Meet', command: 'co gcalendar meet', href: '/cli/gcalendar', icon: SiGooglemeet },
    ],
  },
  {
    label: 'chat apps',
    items: [
      { name: 'WhatsApp', command: 'co whatsapp', href: '/guides/ai-agent-whatsapp', icon: SiWhatsapp },
      { name: 'Telegram', command: 'co telegram', href: '/guides/claude-code-telegram', icon: SiTelegram },
      { name: 'Discord', command: 'co discord', href: '/guides/claude-code-discord', icon: SiDiscord },
      { name: 'Slack', command: 'co slack', href: '/guides/claude-code-slack', icon: FaSlack },
      { name: 'Feishu / Lark', command: 'co feishu', href: '/guides/claude-code-feishu', icon: LuMessageCircle },
      { name: 'WeChat', command: 'co wechat', href: '/guides/claude-code-wechat', icon: SiWechat },
      { name: 'Microsoft Teams', command: 'co teams', href: '/guides/claude-code-microsoft-teams', icon: PiMicrosoftTeamsLogoFill },
      { name: 'SMS', command: 'co sms', href: '/cli/sms', icon: LuMail },
    ],
  },
  {
    label: 'browser & files',
    items: [
      { name: 'Your Chrome', command: 'co browser', href: '/guides/ai-agent-browser', icon: SiGooglechrome },
      { name: 'Google Drive', command: 'co gdrive', href: '/guides/claude-code-google-drive', icon: SiGoogledrive },
      { name: 'Google Sheets', command: 'co gsheet', href: '/guides/claude-code-google-sheets', icon: SiGooglesheets },
      { name: 'OneDrive', command: 'co onedrive', href: '/guides/claude-code-onedrive', icon: LuCloud },
      { name: 'YouTube', command: 'co youtube', href: '/guides/claude-code-youtube', icon: SiYoutube },
      { name: 'TikTok', command: 'co tiktok', href: '/guides/claude-code-tiktok', icon: SiTiktok },
      { name: 'Synology NAS', command: 'co syno', href: '/guides/claude-code-synology', icon: LuHardDrive },
    ],
  },
  {
    label: 'notes & tasks',
    items: [
      { name: 'Notion', command: 'co notion', href: '/guides/claude-code-notion', icon: SiNotion },
      { name: 'Obsidian', command: 'co obsidian', href: '/guides/claude-code-obsidian', icon: SiObsidian },
      { name: 'OneNote', command: 'co onenote', href: '/guides/claude-code-onenote', icon: LuNotebook },
      { name: 'Granola', command: 'co granola', href: '/guides/claude-code-granola', icon: LuMic },
      { name: 'Linear', command: 'co linear', href: '/guides/claude-code-linear', icon: SiLinear },
      { name: 'Jira', command: 'co jira', href: '/guides/claude-code-jira', icon: SiJira },
      { name: 'Asana', command: 'co asana', href: '/guides/claude-code-asana', icon: SiAsana },
      { name: 'Canny', command: 'co canny', href: '/guides/claude-code-canny', icon: LuMessageSquareHeart },
    ],
  },
  {
    label: 'coding agents & skills',
    items: [
      { name: 'Claude Code', command: 'co claude', href: '/guides/connect-claude-code-to-apps', icon: SiClaude },
      { name: 'Codex', command: 'co skills link', href: '/guides/connect-codex-to-apps', icon: SiOpenai },
      { name: 'OpenCode', command: 'opencode run', href: '/guides/connect-opencode-to-apps', icon: LuTerminal },
      { name: 'Hermes Agent', command: 'hermes chat', href: '/guides/connect-hermes-agent-to-apps', icon: LuTerminal },
      { name: 'Your skills', command: 'co skills', href: '/cli/skills', icon: LuBookOpen },
      { name: 'Shared skills', command: 'co sub', href: '/cli/sub', icon: LuPackage },
    ],
  },
  {
    label: 'agents & servers',
    items: [
      { name: 'Remote agents', command: 'co call', href: '/cli/call', icon: LuWorkflow },
      { name: 'Your internet', command: 'co proxy', href: '/cli/proxy', icon: LuGlobe },
      { name: 'Your servers', command: 'co server', href: '/cli/server', icon: LuServer },
      { name: 'Schedules', command: 'co schedule', href: '/cli/schedule', icon: LuClock },
    ],
  },
]

export function CommandLogoWall() {
  return (
    <section aria-labelledby="connections-heading" className="mt-8 overflow-hidden rounded-2xl border border-gray-200 bg-white text-left shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-gray-200 bg-gray-50 px-4 py-3">
        <h2 id="connections-heading" className="m-0 text-base font-semibold text-gray-900">Choose what to connect</h2>
        <Link href="/cli" className="text-sm font-semibold text-[var(--oo-link)] hover:underline">Browse all commands →</Link>
      </div>
      {GROUPS.map((group) => (
        <div key={group.label} className="border-b border-gray-100 px-3 py-3 last:border-b-0 sm:px-4">
          <h3 className="mb-2 px-1 text-sm font-semibold text-[var(--oo-link)]"># {group.label}</h3>
          <ul className="grid grid-cols-1 gap-2 min-[410px]:grid-cols-2 lg:grid-cols-4">
            {group.items.map(({ name, command, href, icon: Icon }) => (
              <li key={command}>
                <Link href={href} className="group flex h-full min-w-0 items-center gap-2 rounded-lg px-2 py-2 transition-colors hover:bg-gray-50 focus-visible:bg-gray-50">
                  <span aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[var(--oo-surface-sunk)] text-[var(--oo-text)]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold leading-tight text-gray-900">{name}</span>
                    <span className="block [overflow-wrap:anywhere] font-mono text-xs leading-tight text-gray-600">{command}</span>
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
