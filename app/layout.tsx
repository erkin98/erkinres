import type { Metadata, Viewport } from 'next'
import { Arimo, PT_Mono } from 'next/font/google'

import { LOOKING_FOR, PULL_REQUESTS, ROLE } from '@/lib/content'

import './globals.css'
// After globals.css, so that they win.
import './desk.css'
import './print.css'

// The same letter widths as Arial.
const sans = Arimo({
  subsets: ['latin'],
  variable: '--font-sans',
})

const mono = PT_Mono({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-mono',
})

export const metadata: Metadata = {
  metadataBase: new URL('https://erkinres.netlify.app'),
  title: { default: 'Erkin Qarayev | Software Engineer', template: '%s | Erkin Qarayev' },
  description:
    `${ROLE}. ${PULL_REQUESTS.length} merged pull requests in Jupyter projects. ${LOOKING_FOR}`,
  twitter: { card: 'summary_large_image' },
  openGraph: { type: 'website' },
}

export const viewport: Viewport = {
  themeColor: '#c0c0c0',
  colorScheme: 'light',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-[90] focus:bg-accent focus:px-4 focus:py-2 focus:font-bold focus:text-light"
        >
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  )
}
