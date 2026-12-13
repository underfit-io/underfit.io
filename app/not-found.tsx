import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

/*
 * Static export writes this to out/404.html, which GitHub Pages serves with a
 * real 404 status for any unknown path.
 */

export const metadata: Metadata = {
  title: 'Page not found',
  robots: { index: false, follow: true },
}

const elsewhere = [
  ['/#what-we-do', 'What we do', 'Strategy, adversarial audits, and security engineering on your stack.'],
  ['/#how-we-work', 'How an engagement works', 'Scope it, attack it, build the control, hand it over.'],
  ['/pylos', 'Pylos', 'The self-hosted AI control plane we deploy inside your environment.'],
]

export default function NotFound() {
  return (
    <section className="py-24">
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-3xl">
          <p className="mb-3 font-mono text-xs tracking-wider text-neutral-500">404</p>
          <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Nothing is served at this path.
          </h1>
          <p className="mt-5 text-base leading-relaxed text-neutral-400">
            The page you asked for has moved or never existed. Deny by default, as it were.
          </p>

          <div className="mt-10 flex flex-col divide-y divide-neutral-800 border-y border-neutral-800">
            {elsewhere.map(([href, title, body]) => (
              <Link key={href} href={href} className="group py-5 transition-colors hover:bg-white/[0.02]">
                <span className="flex items-center gap-2 text-base font-semibold text-white">
                  {title}
                  <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
                </span>
                <span className="mt-1 block text-sm leading-relaxed text-neutral-400">{body}</span>
              </Link>
            ))}
          </div>

          <a
            href="mailto:hello@underfit.io"
            className="mt-10 inline-flex items-center gap-2 rounded-sm bg-white px-6 py-3 text-sm font-semibold text-black transition-opacity hover:opacity-85"
          >
            Talk to us <ArrowRight size={16} />
          </a>
        </div>
      </div>
    </section>
  )
}
