/** Alpha, beta and rc release notes stay online but out of search: there are
 *  hundreds, and they crowd out the guides. Stable notes are indexed. */
export const isPrerelease = (version: string) => /^\d+\.\d+\.\d+(?:a|b|rc)\d+$/.test(version)

export const PRERELEASE_ROBOTS = { index: false, follow: true } as const
