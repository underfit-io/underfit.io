import Link from 'next/link'
import Mark from './Mark'

const MAILTO = 'mailto:hello@underfit.io'

const legal = [
  { label: 'Privacy Policy', href: '/privacy' },
  { label: 'Terms of Service', href: '/terms' },
  { label: 'Security Policy', href: '/security' },
]

export default function Footer() {
  return (
    <footer className="border-t border-neutral-800">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-6 py-16 md:grid-cols-[2fr_1fr]">
        <div className="max-w-xl">
          <div className="mb-4 flex items-center gap-2 font-mono text-sm lowercase text-white">
            <Mark className="h-5 w-auto" />
            underfit
          </div>
          <p className="text-sm leading-relaxed text-neutral-500">
            underfit is an AI cybersecurity practice. We advise teams on AI and security strategy, audit and
            probe the systems they run, and build the controls that come out of it inside their own
            infrastructure. Pylos, our self-hosted control plane for model and tool calls, is one of them.
          </p>
        </div>

        <div>
          <p className="mb-4 font-mono text-xs tracking-wider text-neutral-500">LEGAL</p>
          <ul className="flex flex-col gap-2.5">
            {legal.map((l) => (
              <li key={l.label}>
                <Link href={l.href} className="text-sm text-neutral-500 transition-colors hover:text-white">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-2 border-t border-neutral-900 px-6 py-6 sm:flex-row sm:items-center">
        <p className="text-xs text-neutral-500">&copy; {new Date().getFullYear()} underfit. All rights reserved.</p>
        <a href={MAILTO} className="text-xs text-neutral-500 hover:text-neutral-300">
          hello@underfit.io
        </a>
      </div>
    </footer>
  )
}
