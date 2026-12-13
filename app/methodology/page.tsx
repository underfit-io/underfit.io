import type { Metadata } from 'next'
import Link from 'next/link'

/*
 * /methodology folded into the homepage. Static export has no server redirects,
 * so this stub bounces old links and bookmarks to the matching anchor.
 */

const TARGET = '/#how-we-work'

export const metadata: Metadata = {
  title: 'Methodology · underfit',
  description: 'How an underfit engagement works: scope against real traffic, attack the system, build the control in your stack, hand it over.',
  alternates: { canonical: '/' },
  robots: { index: false, follow: true },
  other: { refresh: `0; url=${TARGET}` },
}

export default function MethodologyRedirect() {
  return (
    <section className="mx-auto max-w-2xl px-6 py-32">
      <script
        dangerouslySetInnerHTML={{ __html: `location.replace(${JSON.stringify(TARGET)})` }}
      />
      <h1 className="text-2xl font-semibold tracking-tight text-white">This moved.</h1>
      <p className="mt-4 text-sm leading-relaxed text-neutral-400">
        Our methodology now lives on the main page, alongside the work it feeds.
      </p>
      <Link href={TARGET} className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-white hover:underline">
        Go to How we work
      </Link>
    </section>
  )
}
