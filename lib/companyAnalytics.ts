declare global {
  interface Window {
    __companyAnalytics?: boolean
    dataLayer?: unknown[]
  }
}

type CompanyEvent = 'copy_install_command' | 'copy_prompt' | 'copy_docs_for_ai'
  | 'github_click' | 'book_call' | 'contact_click'

export function trackCompanyEvent(name: CompanyEvent, params: { location?: string; command?: string } = {}) {
  if (typeof window === 'undefined') return
  try {
    if (!window.__companyAnalytics) return
    const layer = window.dataLayer ??= []
    layer.push(['event', name, { site: window.location.hostname, lang: document.documentElement.lang, ...params }])
  } catch {
    // A blocked or frozen analytics queue must never interrupt the action.
  }
}

// Only send the command family. Arguments and subsequent lines may contain private data.
export function trackInstallCopy(text: string, location = 'code_block') {
  const match = text.trimStart().match(/^(?:\$[ \t]*)?(pip[3x]? install|npx skills add|npm install|npm i|\/plugin install)(?=\s|$)/)
  if (match) trackCompanyEvent('copy_install_command', { location, command: match[1] })
}

export function trackLinkClick(event: MouseEvent) {
  if (!(event.target instanceof Element)) return
  const link = event.target.closest<HTMLAnchorElement>('a[href]')
  if (!link) return
  const { hostname, pathname, protocol } = link
  const location = link.closest('footer, nav, aside, header')?.localName ?? 'content'
  if (protocol === 'mailto:') return trackCompanyEvent('contact_click', { location })
  if (protocol !== 'https:' && protocol !== 'http:') return

  if (hostname === 'github.com' && /^\/[^/]+\/[^/]+/.test(pathname)) {
    trackCompanyEvent('github_click', { location })
  } else if (/^(www\.)?(cal\.com|calendly\.com)$/.test(hostname)) {
    trackCompanyEvent('book_call', { location })
  } else if (hostname === 'discord.gg' || (hostname === 'discord.com' && pathname.startsWith('/invite/'))
    || /^\/contact\/?$/.test(pathname)) {
    trackCompanyEvent('contact_click', { location })
  }
}
