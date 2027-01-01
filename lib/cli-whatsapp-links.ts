/** Site-owned links that survive scripts/sync-from-release.py. */

export function commandsMarkdown(source: string) {
  if (source.includes('[WhatsApp CLI](/cli/whatsapp)')) return source
  return source.replace(
    '| [`co sms`](/cli/sms) | Pair a phone and read the Agent\'s encrypted SMS inbox | pair · inbox · devices |\n',
    '| [`co sms`](/cli/sms) | Pair a phone and read the Agent\'s encrypted SMS inbox | pair · inbox · devices |\n\nSend, read and reply to WhatsApp messages with the [WhatsApp CLI](/cli/whatsapp). Link a dedicated number; `co whatsapp` is an unofficial client.\n',
  )
}

export function telegramMarkdown(source: string) {
  return source.replace(
    'To send messages from WhatsApp, see [send a WhatsApp message from the command line](/guides/send-whatsapp-message-command-line).',
    'To send or read WhatsApp messages from the terminal, use the [WhatsApp CLI](/cli/whatsapp).',
  )
}

export function slackMarkdown(source: string) {
  return source.replace(
    'To send messages from WhatsApp, see [send a WhatsApp message from the command line](/guides/send-whatsapp-message-command-line).',
    'To send or read WhatsApp messages from the terminal, use the [WhatsApp CLI](/cli/whatsapp).',
  )
}

export function discordMarkdown(source: string) {
  if (source.includes('[WhatsApp CLI](/cli/whatsapp)')) return source
  return source.replace(
    '## Read messages already on this computer\n',
    'WhatsApp uses a different client. See the [WhatsApp CLI](/cli/whatsapp) to link a dedicated number and read messages as JSON.\n\n## Read messages already on this computer\n',
  )
}

export function feishuMarkdown(source: string) {
  if (source.includes('[WhatsApp CLI](/cli/whatsapp)')) return source
  return `${source.trimEnd()}\n\nWhatsApp is a separate inbox. The [WhatsApp CLI](/cli/whatsapp) links a dedicated number and prints each message as JSON.\n`
}
