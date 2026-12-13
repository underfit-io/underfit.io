'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, X } from 'lucide-react'
import Mark from './Mark'

const links = [
  { label: 'What we do', href: '/#what-we-do' },
  { label: 'How we work', href: '/#how-we-work' },
  { label: 'Pylos', href: '/pylos' },
  { label: 'GitHub', href: 'https://github.com/underfit-io/pylos', external: true },
]

const MAILTO = 'mailto:hello@underfit.io'

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const isActive = (href: string) => href.startsWith('/') && (href === '/' ? pathname === '/' : pathname?.startsWith(href))

  return (
    <header className="sticky top-0 z-50 border-b border-neutral-800 bg-[#0A0A0A]/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-2 font-mono text-sm lowercase tracking-tight text-white">
          <Mark className="h-5 w-auto" />
          underfit
        </Link>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary">
          {links.map((l) => (
            <Link
              key={l.label}
              href={l.href}
              target={l.external ? '_blank' : undefined}
              rel={l.external ? 'noopener noreferrer' : undefined}
              className={`text-sm transition-colors ${
                isActive(l.href) ? 'text-white' : 'text-neutral-400 hover:text-white'
              }`}
            >
              {l.label}
            </Link>
          ))}
          <a
            href={MAILTO}
            className="rounded-sm bg-white px-4 py-2 text-sm font-medium text-black transition-opacity hover:opacity-85"
          >
            Email us
          </a>
        </nav>

        <button
          className="-mr-2 flex h-11 w-11 items-center justify-center text-white md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {open && (
        <div className="border-t border-neutral-800 bg-[#0A0A0A] px-6 py-4 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile">
            {links.map((l) => (
              <Link
                key={l.label}
                href={l.href}
                target={l.external ? '_blank' : undefined}
                rel={l.external ? 'noopener noreferrer' : undefined}
                onClick={() => setOpen(false)}
                className="rounded-sm px-2 py-3 text-base text-neutral-300 hover:bg-neutral-900 hover:text-white"
              >
                {l.label}
              </Link>
            ))}
            <a
              href={MAILTO}
              onClick={() => setOpen(false)}
              className="mt-2 rounded-sm bg-white px-4 py-3 text-center text-sm font-medium text-black"
            >
              Email us
            </a>
          </nav>
        </div>
      )}
    </header>
  )
}
