import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, ShieldCheck, Swords, Hammer } from 'lucide-react'
import Reveal from '@/components/motion/Reveal'
import BackgroundGrid from '@/components/layout/BackgroundGrid'
import OperatingLoop from '@/components/underfit/OperatingLoop'

export const metadata: Metadata = {
  title: { absolute: 'underfit · AI Cybersecurity Research & Engineering' },
  description:
    'underfit is an AI cybersecurity practice: strategy, adversarial audits and reviews, and security engineering built inside your environment. We deploy and tailor Pylos, our AI control plane.',
  alternates: { canonical: '/' },
}

const MAILTO = 'mailto:hello@underfit.io'

const practices = [
  {
    n: '01',
    title: 'AI & Cybersecurity Strategy',
    body: 'We help teams decide how AI is allowed to run: architecture, identity and data-residency boundaries, and governance that survives contact with production.',
    icon: ShieldCheck,
  },
  {
    n: '02',
    title: 'Adversarial Audits & Reviews',
    body: 'White-box architecture reviews paired with active probing. We test how your systems actually fail, not whether a box is checked.',
    icon: Swords,
  },
  {
    n: '03',
    title: 'Security Engineering on Your Stack',
    body: "When off-the-shelf controls don't fit the problem, we build the control inside your environment, respecting your architecture and data residency.",
    icon: Hammer,
  },
]

const steps = [
  ['01', 'Scope against real traffic', 'We start from your architecture, identity model, and a sample of live requests, not a questionnaire. The threat model comes out of what your systems actually do.'],
  ['02', 'Attack it', 'White-box review paired with active probing: prompt injection through retrieved content, tool and MCP abuse, data egress, and the cloud and identity boundaries around them.'],
  ['03', 'Build the control', 'Findings land as working mitigations in your stack: a Pylos deployment, a custom classifier, a policy change, or new code. Not a PDF of recommendations.'],
  ['04', 'Hand it over, then re-test', 'Everything we build runs inside your perimeter and your team can operate it without us. We come back to attack what we shipped, and stay on only where you want us to.'],
]

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-neutral-800 bg-grain">
        <BackgroundGrid />
        <div className="relative mx-auto max-w-6xl px-6 py-24 lg:py-32">
          <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-white sm:text-5xl md:text-6xl">
            Deterministic controls for non-deterministic systems.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-neutral-400">
            underfit is an AI cybersecurity practice. We advise teams on AI and security strategy, audit and
            probe the systems they already run, and build the controls that come out of it directly inside
            their environment. Pylos, our AI control plane, is one of the things we deploy there.
          </p>
          <div className="mt-9 flex flex-wrap gap-4">
            <a href={MAILTO} className="inline-flex items-center gap-2 rounded-sm bg-white px-6 py-3 text-sm font-semibold text-black transition-opacity hover:opacity-85">
              Talk to us <ArrowRight size={16} />
            </a>
            <Link href="/pylos" className="inline-flex items-center gap-2 rounded-sm border border-neutral-700 px-6 py-3 text-sm font-semibold text-white transition-colors hover:border-neutral-400">
              Explore Pylos
            </Link>
          </div>
        </div>
      </section>

      {/* What we do */}
      <section id="what-we-do" className="scroll-mt-20 border-b border-neutral-800 py-24">
        <div className="mx-auto max-w-6xl px-6">
          <Reveal>
            <h2 className="max-w-3xl text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Strategy, adversarial testing, and the engineering that follows.
            </h2>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-neutral-400">
              Most security consulting ends at a PDF. We do both halves: find how a system fails, then build
              the control that closes it inside the infrastructure that has to run it.
            </p>
          </Reveal>
        </div>

        <div className="mx-auto mt-14 grid max-w-6xl grid-cols-1 divide-y divide-neutral-800 border-y border-neutral-800 md:grid-cols-3 md:divide-x md:divide-y-0">
          {practices.map((c, i) => (
            <Reveal key={c.n} delay={i * 80}>
              <div className="flex h-full flex-col gap-4 px-8 py-12">
                <c.icon size={22} strokeWidth={1.5} className="text-neutral-400" />
                <p className="font-mono text-xs tracking-wider text-neutral-500">{c.n} /</p>
                <h3 className="text-lg font-semibold tracking-tight text-white md:min-h-[3.5rem]">{c.title}</h3>
                <p className="text-sm leading-relaxed text-neutral-400">{c.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* How an engagement works */}
      <section id="how-we-work" className="scroll-mt-20 py-24">
        <div className="mx-auto max-w-6xl px-6">
          <Reveal>
            <p className="mb-3 font-mono text-xs tracking-wider text-neutral-500">HOW AN ENGAGEMENT WORKS</p>
            <h2 className="max-w-3xl text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Scope it, attack it, fix it in your stack.
            </h2>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-neutral-400">
              Every engagement runs the same arc, whether it starts as a strategy question, an audit, or a
              build. Length depends on the surface area, not on a fixed package.
            </p>
          </Reveal>

          <Reveal delay={100}>
            {/* the four stages are spelled out in full below, so phones lose nothing
                by dropping the loop diagram rather than scrolling it sideways */}
            <figure className="mt-12 hidden overflow-x-auto rounded-sm border border-neutral-800 bg-black/30 p-5 md:block md:p-7">
              <div className="min-w-[620px]">
                <OperatingLoop />
              </div>
            </figure>
          </Reveal>

          <div className="mt-12 flex flex-col divide-y divide-neutral-800 border-y border-neutral-800">
            {steps.map(([n, title, body], i) => (
              <Reveal key={n} delay={i * 60}>
                <div className="grid grid-cols-1 gap-2 py-6 sm:grid-cols-[60px_1fr] sm:gap-6">
                  <p className="font-mono text-xs tracking-wider text-neutral-500">{n}</p>
                  <div>
                    <h3 className="text-base font-semibold text-white">{title}</h3>
                    <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-neutral-400">{body}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={80}>
            <a href={MAILTO} className="mt-10 inline-flex items-center gap-2 rounded-sm bg-white px-6 py-3 text-sm font-semibold text-black transition-opacity hover:opacity-85">
              Talk to us about an engagement <ArrowRight size={16} />
            </a>
          </Reveal>
        </div>
      </section>
    </>
  )
}
