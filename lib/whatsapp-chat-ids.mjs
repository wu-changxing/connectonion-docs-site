/** WhatsApp chat IDs look like emails (`…@g.us`, `…@s.whatsapp.net`).
 *  Cloudflare Email Obfuscation rewrites those strings in raw HTML.
 *  Wrap them so the CDN leaves the sample IDs alone. HTML comments are not
 *  copied, so clipboard text stays the exact chat ID. */
const CHAT_ID = /[\w.+…-]+@(?:g\.us|s\.whatsapp\.net)\b/g

export function protectWhatsAppChatIds(html) {
  return String(html).replace(CHAT_ID, (id, offset, source) => {
    const before = source.slice(Math.max(0, offset - 16), offset)
    if (before.endsWith('<!--email_off-->')) return id
    return `<!--email_off-->${id}<!--/email_off-->`
  })
}
