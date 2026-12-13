import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, Github } from 'lucide-react'
import Reveal from '@/components/motion/Reveal'
import BackgroundGrid from '@/components/layout/BackgroundGrid'
import RequestFlow from '@/components/pylos/RequestFlow'
import PylosConsoleWalkthrough from '@/components/pylos/PylosConsoleWalkthrough'
import DeploymentBoundary from '@/components/pylos/DeploymentBoundary'

export const metadata: Metadata = {
  title: { absolute: 'Pylos · Self-hosted AI control plane by underfit' },
  description:
    'Pylos is a source-available, self-hosted AI control plane: virtual keys, deny-by-default access policies, layered guardrails, tool governance and a full audit trail for every model and MCP server.',
  alternates: { canonical: '/pylos' },
  openGraph: {
    title: 'Pylos · Self-hosted AI control plane by underfit',
    description:
      'Virtual keys, deny-by-default access policies, layered guardrails, tool governance and a full audit trail for every model and MCP server. Deployed inside your environment by our engineers.',
    images: [{ url: '/og.png', width: 1200, height: 630, alt: 'Pylos by underfit' }],
  },
}

const MAILTO = 'mailto:hello@underfit.io'
const GITHUB = 'https://github.com/underfit-io/pylos'

const subNav = [
  ['#trace', 'Request Flow'],
  ['#platform', 'The Platform'],
  ['#source', 'Get the Source'],
]

const capabilities = [
  {
    title: 'Every provider, one API',
    body: 'Address any model as provider slash model across 22 providers, including your own self hosted endpoints, through a single compatible surface.',
    snippet: 'model: "anthropic/claude-sonnet"\nmodel: "vllm/internal-llama"',
  },
  {
    title: 'Tool calls, checked first',
    body: 'A model call is one thing; an action is another. Pylos checks every tool call before it runs and masks sensitive data in the arguments and the result.',
    snippet: 'tool_call\n  → policy check\n  → mask args\n  → execute\n  → mask result',
  },
  {
    title: 'Nothing unaccounted',
    body: 'Budgets, rate limits, usage by key and provider, and a full request and audit log. Every request, verdict and token on one trail.',
    snippet: '09:14:02Z  pk-pylos-8c4e\n  anthropic/claude-sonnet\n  412 tok   $0.006   ALLOW',
  },
]

export default function PylosPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-neutral-800 bg-grain py-24">
        <BackgroundGrid />
        <div className="relative mx-auto max-w-6xl px-6">
          <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            Govern every model call and tool action before it happens.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-neutral-400">
            Access control, virtual keys, ordered guardrails, spend budgets and active red teaming in one
            self-hosted AI gateway. It runs inside your perimeter, and our engineers stand it up there with
            you: wired into your identity model, tuned against your real traffic, yours to operate after.
          </p>
          <div className="mt-9 flex flex-wrap gap-4">
            <a href={GITHUB} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-sm bg-white px-6 py-3 text-sm font-semibold text-black transition-opacity hover:opacity-85">
              <Github size={16} /> View on GitHub
            </a>
            <a href={MAILTO} className="rounded-sm border border-neutral-700 px-6 py-3 text-sm font-semibold text-white hover:border-neutral-400">
              Talk to us
            </a>
          </div>

          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 font-mono text-xs text-neutral-400">
            <li>Self-hosted, in your perimeter</li>
            <li aria-hidden="true" className="text-neutral-700">/</li>
            <li>An engineer deployed with it</li>
            <li aria-hidden="true" className="text-neutral-700">/</li>
            <li>Source-available under the Elastic License 2.0</li>
          </ul>
        </div>
      </section>

      {/* Sticky sub-nav */}
      <nav className="sticky top-16 z-40 border-b border-neutral-800 bg-[#0A0A0A]/95 backdrop-blur" aria-label="Pylos sections">
        <div className="mx-auto flex max-w-6xl gap-4 overflow-x-auto px-6 py-1 sm:gap-6">
          {subNav.map(([href, label]) => (
            <a key={href} href={href} className="flex items-center whitespace-nowrap py-2 font-mono text-xs text-neutral-400 hover:text-white">
              {label}
            </a>
          ))}
        </div>
      </nav>

      {/* Request flow */}
      <section id="trace" className="scroll-mt-32 border-b border-neutral-800 py-24">
        <div className="mx-auto max-w-6xl px-6">
          <Reveal>
            <h2 className="max-w-2xl text-3xl font-semibold tracking-tight text-white">
              Follow one request. See what Pylos decides at every hop.
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-neutral-400">
              Pick a scenario and step through a live request as it crosses the control plane: from app call to
              model reasoning, MCP tool execution, and audit trail.
            </p>
          </Reveal>
          <div className="mt-12">
            <RequestFlow />
          </div>
        </div>
      </section>

      {/* The platform: setup, capabilities and where it runs, as one section */}
      <section id="platform" className="scroll-mt-32 border-b border-neutral-800 py-24">
        <div className="mx-auto max-w-6xl px-6">
          <Reveal>
            <p className="mb-3 font-mono text-xs tracking-wider text-neutral-500">THE PLATFORM</p>
            <h2 className="max-w-2xl text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              A control plane, not another SDK.
            </h2>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-neutral-400">
              Pylos sits in front of every model and MCP server. Here is the whole thing: the console your team
              actually runs, what it gives you, and where it lives in your infrastructure.
            </p>
          </Reveal>

          {/* 01 — set it up */}
          <Reveal delay={80}>
            <div className="mt-16 border-t border-neutral-800 pt-10">
              <p className="font-mono text-xs tracking-wider text-neutral-500">01 / SET IT UP</p>
              <h3 className="mt-2 text-xl font-semibold tracking-tight text-white">
                From zero to governed, in six steps.
              </h3>
            </div>
          </Reveal>
          <div className="mt-8">
            <PylosConsoleWalkthrough />
          </div>

          {/* 02 — what you get: the capabilities, where they run, and who stands it up */}
          <Reveal delay={80}>
            <div className="mt-20 border-t border-neutral-800 pt-10">
              <p className="font-mono text-xs tracking-wider text-neutral-500">02 / WHAT YOU GET</p>
              <h3 className="mt-2 max-w-2xl text-xl font-semibold tracking-tight text-white">
                One surface in front of everything, running inside your boundary.
              </h3>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-neutral-400">
                Not a SaaS console, and not another library to wire in. Pylos is a container and a database
                that sit in your VPC, your cluster, or a laptop, with an engineer from us who stands it up
                there and tunes it against your real traffic.
              </p>
            </div>
          </Reveal>

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {capabilities.map((c, i) => (
              <Reveal key={c.title} delay={i * 80}>
                <div className="flex h-full flex-col rounded-sm border border-neutral-800 p-6">
                  <h4 className="text-base font-semibold tracking-tight text-white">{c.title}</h4>
                  <p className="mt-2 text-sm leading-relaxed text-neutral-400">{c.body}</p>
                  <pre className="mt-5 overflow-x-auto rounded-sm bg-black/50 p-3 font-mono text-[0.72rem] leading-relaxed text-neutral-300 mt-auto">
                    {c.snippet}
                  </pre>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={120}>
            <figure className="mt-10 rounded-sm border border-neutral-800 bg-black/30 p-4 sm:p-6">
              <div className="hidden overflow-x-auto md:block">
                <div className="min-w-[640px]">
                  <DeploymentBoundary />
                </div>
              </div>

              {/* phones cannot hold the schematic at a legible scale: same model, stacked */}
              <div className="md:hidden">
                <p className="font-mono text-[0.72rem] tracking-wider text-neutral-500">
                  INSIDE YOUR TENANT / VPC / ON-PREM
                </p>
                <ol className="mt-3 flex flex-col gap-2">
                  {[
                    ['Your apps & agents', 'they hold no provider keys'],
                    ['PYLOS', 'virtual keys · access policy · guardrails · audit trail'],
                    ['PostgreSQL', 'keys · rules · trail'],
                  ].map(([title, sub], i) => (
                    <li key={title} className={`rounded-sm border px-3 py-2.5 ${i === 1 ? 'border-white bg-white/[0.06]' : 'border-neutral-800'}`}>
                      <span className={`block font-mono text-[0.78rem] font-semibold ${i === 1 ? 'tracking-[0.15em] text-white' : 'text-neutral-200'}`}>{title}</span>
                      <span className="mt-0.5 block font-mono text-[0.72rem] text-neutral-500">{sub}</span>
                    </li>
                  ))}
                </ol>
                <p className="mt-4 font-mono text-[0.72rem] tracking-wider text-neutral-500">
                  LEAVES YOUR TENANT
                </p>
                <p className="mt-2 rounded-sm border border-dashed border-neutral-700 px-3 py-2.5 font-mono text-[0.72rem] text-neutral-300">
                  Allowed model calls only → Anthropic, OpenAI, Gemini, or any provider you connect.
                  Nothing else crosses.
                </p>
              </div>
              <figcaption className="mt-4 text-sm leading-relaxed text-neutral-400">
                Your apps talk to Pylos over your own network and Pylos holds the provider credentials. The
                only traffic that leaves your tenant is the model call you allowed; prompts, tool payloads,
                keys and the audit trail never do, and nothing routes through underfit. Run it air-gapped
                against Ollama or vLLM and nothing leaves at all.
              </figcaption>
            </figure>
          </Reveal>

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
            <Reveal>
              <div className="h-full rounded-sm border border-neutral-800 p-6">
                <h4 className="text-base font-semibold text-white">Self-hosted by default</h4>
                <p className="mt-2 text-sm leading-relaxed text-neutral-400">
                  Local environment, private VPC, or a Kubernetes cluster via the Helm chart. Prompts, tool
                  payloads, keys and audit logs never leave your perimeter or route through underfit. The
                  Community Edition is source-available under the Elastic License 2.0 and free up to 50
                  governed items.
                </p>
              </div>
            </Reveal>
            <Reveal delay={100}>
              <div className="h-full rounded-sm border border-neutral-800 p-6">
                <h4 className="text-base font-semibold text-white">An engineer deployed with it</h4>
                <p className="mt-2 text-sm leading-relaxed text-neutral-400">
                  Pylos does not arrive as a download and a wiki page. Our engineers stand it up inside your
                  environment, wire it into your identity model, SSO and data-residency rules, and set the
                  policies, guardrails and budgets against the traffic you actually run.
                </p>
                <a href={MAILTO} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-white hover:underline">
                  Discuss deployment <ArrowRight size={16} />
                </a>
              </div>
            </Reveal>
          </div>

          <Reveal delay={80}>
            <p className="mt-8 max-w-3xl text-sm leading-relaxed text-neutral-500">
              Anything past the product itself, a custom classifier, a control Pylos does not have, or a
              review of the systems around it, is consulting work, and we do that too.{' '}
              <Link href="/#what-we-do" className="text-white hover:underline">See how we work with teams</Link>.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Get the source */}
      <section id="source" className="scroll-mt-32 py-24">
        <div className="mx-auto max-w-6xl px-6">
          <Reveal>
            <div className="rounded-sm border border-neutral-700 bg-black/30 p-10 md:p-14">
              <p className="mb-4 font-mono text-xs tracking-wider text-neutral-500">GET THE SOURCE</p>
              <h2 className="max-w-2xl text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                Read it, run it, break it.
              </h2>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-neutral-400">
                Everything above is in the repository under the Elastic License 2.0: the proxy, the console,
                the guardrail stack, the Helm chart, and the quickstart. Clone it and have it running on your
                own machine, or open an issue and tell us where it falls short.
              </p>
              <div className="mt-9 flex flex-wrap gap-4">
                <a href={GITHUB} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-sm bg-white px-6 py-3 text-sm font-semibold text-black transition-opacity hover:opacity-85">
                  <Github size={16} /> github.com/underfit-io/pylos
                </a>
                <a href={MAILTO} className="inline-flex items-center gap-2 rounded-sm border border-neutral-700 px-6 py-3 text-sm font-semibold text-white transition-colors hover:border-neutral-400">
                  Talk to us
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}
