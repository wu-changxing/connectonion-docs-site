import type { Metadata } from "next";
import { Bricolage_Grotesque, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import ClientLayout from "../components/ClientLayout";
import GitHubStarBanner from "../components/GitHubStarBanner";
import { STABLE_VERSION } from "../lib/version";
import { LOCALES, LOCALE_INFO } from "../lib/i18n";
import { TRANSLATED_DOCS } from "../lib/translated-docs";
import { OFFICIAL_SAME_AS, twitterMeta } from "../lib/social";

/* The OpenOnion design system's three faces (openonion/design): Bricolage
   Grotesque for headings, with the width axis so headings can be condensed;
   Plus Jakarta Sans for everything else; JetBrains Mono only for code,
   commands, addresses and IDs. globals.css points --oo-font-* at these. */
const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  display: "swap",
  axes: ["wdth", "opsz"],
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jbmono",
  display: "swap",
});

/* Follow the reader's light or dark setting the way tokens.css expects:
   data-system-dark on <html> flips every --oo- role (data-theme, set by
   ?theme=light|dark, overrides it). Translated homes (/zh, /ja, …) and
   translated docs in lib/translated-docs.json get that locale's lang.
   Untranslated prefixes such as /zh/quickstart stay English and redirect.
   The prerendered attribute is rewritten by scripts/stamp-html-lang.mjs,
   because this one root layout is shared and headers() would drop the
   static HTML the SEO gate reads. */
const HOME_LANGS = JSON.stringify({
  ...Object.fromEntries(LOCALES.filter((l) => l !== 'en').map((l) => [LOCALE_INFO[l].path, LOCALE_INFO[l].hreflang])),
  ...Object.fromEntries(TRANSLATED_DOCS.map((doc) => [doc.path, doc.hreflang])),
});
const THEME_SCRIPT = `(function(){try{var m=window.matchMedia('(prefers-color-scheme: dark)');var r=document.documentElement;var L=${HOME_LANGS};var p=location.pathname.replace(/\\/+$/,'')||'/';r.setAttribute('lang',Object.prototype.hasOwnProperty.call(L,p)?L[p]:'en');var q=new URLSearchParams(location.search).get('theme');if(q==='dark'||q==='light'){r.setAttribute('data-theme',q)}var s=function(){if(m.matches){r.setAttribute('data-system-dark','')}else{r.removeAttribute('data-system-dark')}};s();m.addEventListener('change',s)}catch(e){}})();`;

const BASE_URL = 'https://docs.connectonion.com'

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  alternates: { canonical: BASE_URL },
  title: {
    default: "ConnectOnion Docs | Agent CLI for Claude Code and Codex",
    template: "%s",
  },
  description: "Install the ConnectOnion CLI and connect Claude Code or Codex to Gmail, Google Drive, WhatsApp and a browser. Follow setup guides and try co commands.",
  keywords: "ConnectOnion, Python agent framework, AI agents, LLM tools, OpenAI agents, build AI agents, Python AI framework, agent framework, function calling, tool use",
  authors: [{ name: "ConnectOnion Team" }],
  creator: "ConnectOnion",
  publisher: "ConnectOnion",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    title: "ConnectOnion Docs | Agent CLI for Claude Code and Codex",
    description: "Install the ConnectOnion CLI and connect Claude Code or Codex to Gmail, Google Drive, WhatsApp and a browser. Follow setup guides and try co commands.",
    url: BASE_URL,
    siteName: "ConnectOnion Docs",
    type: "website",
    locale: "en_US",
    images: [
      {
        url: `${BASE_URL}/og-image.png`,
        width: 1200,
        height: 630,
        alt: "ConnectOnion Docs | Agent CLI for Claude Code and Codex",
      },
    ],
  },
  twitter: twitterMeta({
    title: "ConnectOnion Docs | Agent CLI for Claude Code and Codex",
    description: "Install the ConnectOnion CLI and connect Claude Code or Codex to Gmail, Google Drive, WhatsApp and a browser. Follow setup guides and try co commands.",
    images: [`${BASE_URL}/og-image.png`],
  }),
  icons: {
    icon: '/onion-logo.png',
    shortcut: '/onion-logo.png',
    apple: '/onion-logo.png',
  },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#e9ecf0' },
    { media: '(prefers-color-scheme: dark)', color: '#0f1411' },
  ],
};

// Structured data for the software application
const structuredData = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "name": "ConnectOnion",
  "alternateName": ["connectonion", "co", "ConnectOnion CLI"],
  "applicationCategory": "DeveloperApplication",
  "applicationSubCategory": "AI Agent CLI Harness and Python Framework",
  "operatingSystem": "macOS, Linux, Windows",
  "runtimePlatform": "Python 3.11+",
  "softwareRequirements": "Python >= 3.11",
  "description": "ConnectOnion is the open-source Agent CLI harness (co) and Python AI agent framework. One co command each connects an AI agent, Claude Code, Codex, or Cursor to Gmail, Outlook, Google Calendar, WhatsApp, Telegram, Slack, Feishu, SMS, a persistent logged-in Chrome browser, Google Drive, Synology NAS, and local source-linked Markdown memory (co rem).",
  "url": BASE_URL,
  "codeRepository": "https://github.com/openonion/connectonion",
  "author": {
    "@type": "Organization",
    "name": "ConnectOnion",
    "url": BASE_URL
  },
  "offers": {
    "@type": "Offer",
    "price": "0",
    "priceCurrency": "USD"
  },
  "softwareVersion": STABLE_VERSION,
  "softwareHelp": {
    "@type": "WebPage",
    "url": `${BASE_URL}/quickstart`
  },
  "downloadUrl": "https://pypi.org/project/connectonion/",
  "releaseNotes": "https://github.com/openonion/connectonion/releases",
  "license": "https://opensource.org/licenses/Apache-2.0",
  "programmingLanguage": "Python",
  "sameAs": OFFICIAL_SAME_AS,
};

// Organization structured data
const organizationData = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${BASE_URL}/#organization`,
  "name": "ConnectOnion",
  "alternateName": ["OpenOnion", "ConnectOnion Team"],
  "url": BASE_URL,
  "logo": `${BASE_URL}/onion-logo.png`,
  "sameAs": OFFICIAL_SAME_AS,
  "description": "ConnectOnion — the open-source agent CLI harness and Python AI agent framework. Apache-2.0, Python 3.11+."
};

// Describe the documentation collection without advertising a nonexistent search endpoint.
const websiteData = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${BASE_URL}/#website`,
  "name": "ConnectOnion Documentation",
  "url": BASE_URL,
  "publisher": { "@id": `${BASE_URL}/#organization` },
  "inLanguage": "en"
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`scroll-smooth ${bricolage.variable} ${jakarta.variable} ${jetbrainsMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        {/* Structured Data */}
        <script
          id="structured-data"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        <script
          id="organization-data"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationData) }}
        />
        <script
          id="website-data"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteData) }}
        />
        {/* AI crawler hints */}
        <link rel="describedby" href="/llms.txt" />
        <link rel="alternate" type="text/plain" href="/llms.txt" title="LLM-friendly content index" />
      </head>
      <body className={jakarta.className}>
        <ClientLayout>
          {children}
        </ClientLayout>
        <GitHubStarBanner />
        <script id="company-ga4" dangerouslySetInnerHTML={{ __html: `(function () {
  const hosts = ["docs.connectonion.com"];
  const id = 'G-S6CX198REL';
  const host = location.hostname;
  if (!hosts.includes(host) || window.__companyAnalytics || navigator.globalPrivacyControl ||
      navigator.doNotTrack === '1' || window['ga-disable-' + id]) return;
  window.__companyAnalytics = true;

  function start() {
    const target = window;
    const layer = target.dataLayer = target.dataLayer || [];
    function track() { layer.push(arguments); }
    track('js', new Date());
    track('config', id, {
      page_location: location.origin + location.pathname,
      page_title: document.title,
      page_referrer: !document.referrer ? '' : new URL(document.referrer).origin,
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });
    const script = target.document.createElement('script');
    script.async = true;
    script.referrerPolicy = 'no-referrer';
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    target.document.head.appendChild(script);
  }
  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start, { once: true });
})();` }} />
      </body>
    </html>
  );
}
