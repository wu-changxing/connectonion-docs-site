/** Official X account. One place so cards, JSON-LD, and footer links stay the same. */
export const X_HANDLE = '@Aaron_OpenOnion'
export const X_URL = 'https://x.com/Aaron_OpenOnion'

export const OFFICIAL_SAME_AS = [
  'https://github.com/openonion/connectonion',
  'https://www.connectonion.com',
  'https://pypi.org/project/connectonion/',
  'https://www.linkedin.com/company/openonion',
  X_URL,
  'https://discord.gg/4xfD9k8AUF',
  'https://www.youtube.com/@openonionai',
  'https://github.com/openonion',
]

export function twitterMeta(fields: { title: string; description: string; images?: string[] }) {
  return {
    card: 'summary_large_image' as const,
    site: X_HANDLE,
    creator: X_HANDLE,
    ...fields,
  }
}
