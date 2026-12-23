/**
 * @purpose Next.js configuration for the ConnectOnion documentation site
 * @llm-note
 *   Dependencies: imports from [next] | imported by [Next.js build system]
 *   Data flow: exports nextConfig → consumed by Next.js at build/dev time
 *   State/Effects: configuration only | no runtime side effects
 *   Integration: configures images, server actions, React compiler, and performance options
 */
import type { NextConfig } from "next";
import translatedDocs from "./lib/translated-docs.json";

const LOCALE_PREFIXES = ['/zh', '/ja', '/ko', '/es', '/fr', '/de', '/pt-br'] as const

/** Locale-prefixed docs redirect to English, except the real translated pages. */
function localeDocRedirects() {
  return LOCALE_PREFIXES.map((prefix) => {
    const kept = translatedDocs
      .filter((doc) => doc.path.startsWith(prefix + '/'))
      .flatMap(({ path }) => [path, path + '.md'])
      .map((path) => path.slice(prefix.length + 1).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    if (kept.length === 0) {
      return { source: `${prefix}/:path+`, destination: '/:path+', permanent: true as const }
    }
    return {
      source: `${prefix}/:path((?!${kept.join('|')}$).*)`,
      destination: '/:path',
      permanent: true as const,
    }
  })
}

const pages = process.env.CF_PAGES === '1';
const nextConfig: NextConfig = {
  ...(pages ? { output: "export" as const } : {}),
  // Strict mode for catching bugs early
  reactStrictMode: true,

  // Remove x-powered-by header for security
  poweredByHeader: false,

  // Image optimization configuration
  images: {
    unoptimized: pages,
    formats: ['image/avif', 'image/webp'],
    localPatterns: [
      {
        pathname: '/**',
      },
    ],
  },

  experimental: {
    // Optimize package imports for faster builds
    optimizePackageImports: [
      'react-icons',
      'framer-motion',
      'react-syntax-highlighter',
    ],
    // Server Actions body size limit (default 1mb, increased for doc copy features)
    serverActions: {
      bodySizeLimit: '2mb',
    },
  },

  async redirects() {
    if (pages) return []
    return [
      { source: '/cli/wiki', destination: '/cli/rem', permanent: true },
      { source: '/cli/wiki.md', destination: '/cli/rem.md', permanent: true },
      { source: '/cli/browser', destination: '/cli/browser-command', permanent: true },
      { source: '/concepts/models', destination: '/models', permanent: true },
      { source: '/concepts/agent', destination: '/agent', permanent: true },
      {
        source: '/blog/one-mailbox-two-limits',
        destination: '/blog/a-page-should-not-become-a-wall',
        permanent: true,
      },
      // One canonical MCP comparison. Alias URLs must not become a second page.
      { source: '/guides/connectonion-vs-mcp', destination: '/guides/cli-vs-mcp', permanent: true },
      { source: '/vs/mcp', destination: '/guides/cli-vs-mcp', permanent: true },
      // Docs stay English except the translated comparison pages listed in
      // lib/translated-docs.json. Send /zh/quickstart to /quickstart. Do not
      // match the home (/zh) or a translated comparison URL.
      ...localeDocRedirects(),
    ]
  },
};

export default nextConfig;
