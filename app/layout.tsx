import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import './globals.css'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'

const geistSans = Geist({ subsets: ['latin'], variable: '--font-geist-sans', display: 'swap' })
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono', display: 'swap' })

export const metadata: Metadata = {
  title: {
    default: 'underfit · AI Cybersecurity Research & Engineering',
    template: '%s | underfit',
  },
  description:
    'underfit is an AI cybersecurity practice: AI and security strategy, adversarial audits and reviews, and security engineering built inside your environment. We also build and deploy Pylos, a self-hosted AI control plane.',
  metadataBase: new URL('https://underfit.io'),
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://underfit.io',
    siteName: 'underfit',
    title: 'underfit · AI Cybersecurity Research & Engineering',
    description:
      'Deterministic controls for non-deterministic systems. AI and cybersecurity strategy, adversarial audits, and security engineering on your stack.',
    images: [{ url: '/og.png', width: 1200, height: 630, alt: 'underfit · deterministic controls for non-deterministic systems' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'underfit · AI Cybersecurity Research & Engineering',
    description:
      'Deterministic controls for non-deterministic systems. AI and cybersecurity strategy, adversarial audits, and security engineering on your stack.',
    images: ['/og.png'],
  },
  robots: { index: true, follow: true },
  icons: { icon: [{ url: '/favicon.svg', type: 'image/svg+xml' }] },
}

export const viewport: Viewport = { themeColor: '#000000' }

const bootScript = `document.documentElement.classList.add('js')`

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // suppressHydrationWarning: bootScript adds `js` to <html> before hydration
  return (
    <html lang="en" suppressHydrationWarning className={`${geistSans.variable} ${geistMono.variable}`}>
      <body className="bg-[#0A0A0A] font-sans text-white antialiased">
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
        <Navbar />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  )
}
