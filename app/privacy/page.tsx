import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Privacy Policy', alternates: { canonical: '/privacy' } }

export default function PrivacyPage() {
  return (
    <section className="py-24">
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-3xl">
        <h1 className="text-3xl font-semibold tracking-tight text-white">Privacy Policy</h1>
        <div className="mt-8 flex flex-col gap-6 text-sm leading-relaxed text-neutral-400">
          <p>
            underfit.io is a marketing site. We do not run analytics or trackers on it, and we collect no
            personal data beyond what you send us directly by email.
          </p>
          <p>
            Pylos, our source-available control plane, is self-hosted: it runs inside your own
            infrastructure, and your prompts, keys, and audit logs never route through underfit.
          </p>
          <p>
            Questions about this policy: <a href="mailto:hello@underfit.io" className="text-white hover:underline">hello@underfit.io</a>.
          </p>
        </div>
        </div>
      </div>
    </section>
  )
}
