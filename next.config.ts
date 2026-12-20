/**
 * @purpose Next.js configuration for the ConnectOnion documentation site
 * @llm-note
 *   Dependencies: imports from [next] | imported by [Next.js build system]
 *   Data flow: exports nextConfig → consumed by Next.js at build/dev time
 *   State/Effects: configuration only | no runtime side effects
 *   Integration: configures images, server actions, React compiler, and performance options
 */
import type { NextConfig } from "next";
import { LOCALES, LOCALE_INFO } from "./lib/i18n";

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
      // Docs are English. A locale prefix on a doc path is not a page.
      // Send /zh/quickstart to /quickstart. Do not match the home (/zh).
      ...LOCALES.filter((locale) => locale !== 'en').map((locale) => ({
        source: `${LOCALE_INFO[locale].path}/:path+`,
        destination: '/:path+',
        permanent: true,
      })),
    ]
  },
};

export default nextConfig;
