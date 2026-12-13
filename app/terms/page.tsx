import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Terms of Service', alternates: { canonical: '/terms' } }

export default function TermsPage() {
  return (
    <section className="py-24">
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-3xl">
        <h1 className="text-3xl font-semibold tracking-tight text-white">Terms of Service</h1>
        <div className="mt-8 flex flex-col gap-6 text-sm leading-relaxed text-neutral-400">
          <p>
            This site and the information on it are provided as-is, without warranty of any kind. Pylos'
            Community Edition is licensed under the Elastic License 2.0. See the repository for the full
            license text.
          </p>
          <p>
            Any enterprise engagement with underfit is governed by a separate signed agreement, not by this
            page.
          </p>
          <p>
            Questions: <a href="mailto:hello@underfit.io" className="text-white hover:underline">hello@underfit.io</a>.
          </p>
        </div>
        </div>
      </div>
    </section>
  )
}
