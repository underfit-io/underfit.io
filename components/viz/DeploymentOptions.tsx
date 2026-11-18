'use client'

import { useState } from 'react'

/**
 * Deployment options, shown the way a security buyer thinks about them: where
 * Pylos sits relative to YOUR NETWORK, and what crosses the boundary. Pylos is
 * self-hosted and source-available, so every option keeps provider keys and
 * traffic inside your perimeter — selecting an option swaps the boundary diagram.
 */

type Option = {
  id: string
  label: string
  kicker: string
  blurb: string
  points: string[]
  /** diagram: where Pylos runs and what the network boundary contains */
  diagram: 'compose' | 'k8s' | 'fanout' | 'enterprise'
}

const OPTIONS: Option[] = [
  {
    id: 'compose',
    label: 'Single host',
    kicker: 'Docker Compose',
    blurb: 'One command brings up the whole stack — proxy, control plane, guardrails, policy and console — on a single host inside your network. Secrets are generated per install; nothing leaves your perimeter.',
    points: ['`./pylos up` — proxy, control plane, guardrails, console', 'Provider keys stored encrypted, never sent to apps', 'Ideal for a team, a pilot, or an air-gapped environment'],
    diagram: 'compose',
  },
  {
    id: 'k8s',
    label: 'Kubernetes',
    kicker: 'High availability',
    blurb: 'The same stack as a set of deployments with shared Postgres. Scale the proxy and control plane horizontally; rate limits and budgets are shared in the database, so they hold across replicas.',
    points: ['Horizontal proxy + control-plane replicas', 'Shared RPM/TPM and budget counters in Postgres', 'Run one Pylos per environment, or one for all'],
    diagram: 'k8s',
  },
  {
    id: 'fanout',
    label: 'One gateway, every app',
    kicker: 'Point and govern',
    blurb: 'Apps and agents change one line — their base URL — to route through Pylos. Any OpenAI, Anthropic or Azure SDK works unchanged, and any MCP client adds Pylos as a single governed MCP server.',
    points: ['OpenAI / Anthropic / Azure SDKs, base URL only', 'MCP clients add one server: all tools, all governed', 'Deny by default — nothing works until you allow it'],
    diagram: 'fanout',
  },
  {
    id: 'enterprise',
    label: 'Enterprise',
    kicker: 'Beyond the community edition',
    blurb: 'For larger footprints: more governed workloads, SSO, multi-region and support. The community edition is free to govern up to 25 workloads; everything else — console users, end users, MCP servers — is uncounted.',
    points: ['Unlimited governed workloads', 'SSO, dedicated support, multi-region', 'Talk to underfit about Pylos Enterprise'],
    diagram: 'enterprise',
  },
]

function Node({ x, y, w = 92, h = 30, label, sub, strong, dashed }: {
  x: number; y: number; w?: number; h?: number; label: string; sub?: string; strong?: boolean; dashed?: boolean
}) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={7}
        fill={strong ? 'rgba(37,99,235,0.14)' : 'var(--c-surface-2)'}
        stroke={strong ? '#3B82F6' : 'rgb(var(--line-rgb) / 0.5)'}
        strokeWidth={strong ? 1.5 : 1} strokeDasharray={dashed ? '4 3' : undefined} />
      <text x={x + w / 2} y={y + (sub ? h / 2 - 2 : h / 2 + 3)} textAnchor="middle"
        fontSize="9.5" fontWeight={strong ? 700 : 500} fill={strong ? '#60A5FA' : 'var(--c-ink)'}
        fontFamily="var(--font-mono)">{label}</text>
      {sub && <text x={x + w / 2} y={y + h / 2 + 9} textAnchor="middle" fontSize="7"
        fill="var(--c-muted)" fontFamily="var(--font-mono)">{sub}</text>}
    </g>
  )
}

function Diagram({ kind }: { kind: Option['diagram'] }) {
  // One shared frame: a YOUR NETWORK boundary with Pylos inside, apps left,
  // models/MCP right. Each option varies what's inside and how it scales.
  const pylos = kind === 'enterprise'
  return (
    <svg viewBox="0 0 440 300" className="w-full h-auto" role="img"
      aria-label={`Deployment diagram: ${kind}`}>
      <defs>
        <marker id="arrow" markerWidth="7" markerHeight="7" refX="5.5" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6 Z" fill="#3B82F6" />
        </marker>
      </defs>

      {/* YOUR NETWORK boundary */}
      <rect x="10" y="18" width="300" height="264" rx="14" fill="rgba(37,99,235,0.03)"
        stroke="rgb(var(--line-rgb) / 0.5)" strokeWidth="1.25" strokeDasharray="6 4" />
      <text x="22" y="36" fontSize="8.5" letterSpacing="1.5" fill="var(--c-muted-2)"
        fontFamily="var(--font-mono)">YOUR NETWORK</text>

      {/* Apps / agents (left, inside) */}
      <text x="22" y="62" fontSize="8" fill="var(--c-muted)" fontFamily="var(--font-mono)">APPS & AGENTS</text>
      <Node x={22} y={70} label="support-bot" />
      <Node x={22} y={106} label="refund-agent" />
      <Node x={22} y={142} label="cursor" dashed />

      {/* Pylos in the centre */}
      {kind === 'k8s' ? (
        <>
          <Node x={150} y={96} w={96} h={30} label="pylos ×3" sub="replicas" strong />
          <Node x={150} y={150} w={96} h={24} label="postgres" sub="shared state" />
        </>
      ) : (
        <Node x={150} y={104} w={96} h={40} label="PYLOS" sub={pylos ? 'enterprise' : 'control plane'} strong />
      )}

      {/* flows app -> pylos */}
      <line x1="114" y1="85" x2="148" y2="112" stroke="#3B82F6" strokeWidth="1.4" markerEnd="url(#arrow)" opacity="0.8" />
      <line x1="114" y1="121" x2="148" y2="120" stroke="#3B82F6" strokeWidth="1.4" markerEnd="url(#arrow)" opacity="0.8" />
      <line x1="114" y1="157" x2="148" y2="128" stroke="#3B82F6" strokeWidth="1.2" markerEnd="url(#arrow)" opacity="0.5" strokeDasharray="3 3" />

      {/* Models / MCP (right, outside the network for SaaS providers; via egress) */}
      <text x="330" y="36" fontSize="8" fill="var(--c-muted)" fontFamily="var(--font-mono)">PROVIDERS & MCP</text>
      <Node x={330} y={70} w={96} label="OpenAI" />
      <Node x={330} y={106} w={96} label="Anthropic" />
      <Node x={330} y={142} w={96} label="Azure / Bedrock" />
      <Node x={330} y={178} w={96} label="MCP servers" />

      {/* pylos -> providers (one governed egress) */}
      <line x1="248" y1="120" x2="328" y2="85" stroke="#3B82F6" strokeWidth="1.3" markerEnd="url(#arrow)" opacity="0.7" />
      <line x1="248" y1="122" x2="328" y2="121" stroke="#3B82F6" strokeWidth="1.3" markerEnd="url(#arrow)" opacity="0.7" />
      <line x1="248" y1="124" x2="328" y2="157" stroke="#3B82F6" strokeWidth="1.3" markerEnd="url(#arrow)" opacity="0.7" />
      <line x1="248" y1="126" x2="328" y2="193" stroke="#3B82F6" strokeWidth="1.3" markerEnd="url(#arrow)" opacity="0.7" />

      {/* governed-egress label */}
      <text x="289" y="214" textAnchor="middle" fontSize="7.5" fill="var(--c-muted-2)"
        fontFamily="var(--font-mono)">one governed egress · keys stay in Pylos</text>

      {kind === 'fanout' && (
        <text x="160" y="262" textAnchor="middle" fontSize="7.5" fill="#60A5FA"
          fontFamily="var(--font-mono)">base URL → Pylos · deny by default</text>
      )}
    </svg>
  )
}

export default function DeploymentOptions() {
  const [active, setActive] = useState(OPTIONS[0].id)
  const opt = OPTIONS.find((o) => o.id === active)!
  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.15fr] gap-8 items-start">
      <div>
        <div role="tablist" aria-label="Deployment options" className="flex flex-col gap-2 mb-6">
          {OPTIONS.map((o) => {
            const on = o.id === active
            return (
              <button key={o.id} role="tab" aria-selected={on} onClick={() => setActive(o.id)}
                className={`text-left rounded-card-sm border px-4 py-3 transition-all duration-200 ${
                  on ? 'border-accent bg-[rgba(37,99,235,0.07)]' : 'border-line/[0.08] bg-surface-2 hover:border-line/[0.18]'
                }`}>
                <div className="flex items-baseline justify-between gap-3">
                  <span className={`text-[0.95rem] font-semibold ${on ? 'text-bright' : 'text-ink'}`}>{o.label}</span>
                  <span className="text-eyebrow font-mono text-muted-2">{o.kicker}</span>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      <div className="rounded-card bg-card p-6 md:p-7">
        <p className="text-eyebrow font-mono text-muted-2 mb-3">fig. {OPTIONS.findIndex((o) => o.id === active) + 1} · {opt.label}</p>
        <div className="rounded-card-sm bg-surface-2 border border-line/[0.06] p-4 mb-5">
          <Diagram kind={opt.diagram} />
        </div>
        <p className="text-[0.9rem] text-muted leading-relaxed mb-4">{opt.blurb}</p>
        <ul className="flex flex-col gap-2">
          {opt.points.map((pt) => (
            <li key={pt} className="flex gap-2.5 text-[0.84rem] text-ink">
              <span className="text-accent-light font-bold flex-none" aria-hidden="true">▸</span>
              <span dangerouslySetInnerHTML={{ __html: pt.replace(/`([^`]+)`/g, '<code class="font-mono text-[0.82rem] text-bright">$1</code>') }} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
