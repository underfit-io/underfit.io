'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import {
  Play, Pause, ChevronLeft, ChevronRight,
  KeyRound, ShieldCheck, Filter, Plug, ScrollText, Crosshair, AppWindow,
} from 'lucide-react'
import StageConsole, { type ScenarioId, type NodeId } from './StageConsole'
import { Pipe, BrandMark, routePath, type Pt } from '@/components/flow/primitives'
import { MARKS } from '@/components/brand/marks'

/*
 * Pylos sits between the callers and everything they want to reach. Keys,
 * policy, the ordered guardrail stacks, MCP tool checks, audit and red teaming
 * are all components *inside* Pylos, not peers in a chain, so they are drawn
 * stacked inside the control plane with models and MCP servers on the far side.
 * Stage order follows the pylos-proxy pipeline in docs/01-architecture.md.
 */

/* ---------- geometry ---------- */

const VB = { w: 1000, h: 580 }
const APPS = { x: 8, y: 200, w: 150, h: 152 }
const BOX = { x: 200, y: 40, w: 430, h: 500 }
const ROW = { x: 218, w: 394 }
const LLM = { x: 710, y: 56, w: 282, h: 212 }
const MCP = { x: 710, y: 312, w: 282, h: 150 }

interface RowDef {
  id: NodeId; n: string; label: string; sub: string
  Icon: typeof KeyRound; y: number; h: number
  chips?: string[]
}

/* The ordered guardrail stack, exactly as the proxy runs it. */
const GUARD_STACK = ['01 pattern mask', '02 rule checks', '03 model judge', '04 classifier']

const ROWS: RowDef[] = [
  { id: 'key', n: '01', label: 'Virtual keys & budgets', sub: 'scope · spend · rate limit', Icon: KeyRound, y: 88, h: 42 },
  { id: 'policy', n: '02', label: 'Policy engine', sub: 'deny by default · block wins', Icon: ShieldCheck, y: 142, h: 42 },
  { id: 'guard-in', n: '03', label: 'Inbound guardrails', sub: 'ordered stack, on the way in', Icon: Filter, y: 196, h: 62, chips: GUARD_STACK },
  { id: 'mcp', n: '04', label: 'MCP tool check', sub: 'policy + argument masking', Icon: Plug, y: 270, h: 42 },
  { id: 'guard-out', n: '05', label: 'Outbound guardrails', sub: 'same stack, on the way back', Icon: Filter, y: 324, h: 62, chips: GUARD_STACK },
  { id: 'audit', n: '06', label: 'Audit log', sub: 'request · verdict · tokens · cost', Icon: ScrollText, y: 398, h: 42 },
]

/** SVG needs width/height; the layout constants carry w/h. */
const box = (b: { x: number; y: number; w: number; h: number }) => ({ x: b.x, y: b.y, width: b.w, height: b.h })

const rowOf = (id: NodeId) => ROWS.find(r => r.id === id)!
const rowC = (id: NodeId) => { const r = rowOf(id); return r.y + r.h / 2 }

const PROBES = ['injection', 'jailbreak', 'data leak', 'tool abuse']
const RT = { y: 462, h: 62 }

/* Real marks where simple-icons carries them; OpenAI, Bedrock, Azure and Groq
 * were withdrawn from that set at the vendors' request, so those read as text. */
const PROVIDERS: { name: string; mark?: string }[] = [
  { name: 'Anthropic', mark: MARKS.anthropic },
  { name: 'OpenAI' },
  { name: 'Gemini', mark: MARKS.gemini },
  { name: 'Bedrock' },
  { name: 'Azure' },
  { name: 'Mistral', mark: MARKS.mistral },
  { name: 'Ollama', mark: MARKS.ollama },
  { name: 'vLLM', mark: MARKS.vllm },
]

type EdgeKey = 'key' | 'provider' | 'mcp' | 'guard-out' | 'return'

const callerY = (caller: number) => 233 + caller * 36

/* Lanes chosen so the only crossing is the response over the tool branch,
 * and that one is perpendicular. */
const edges = (caller: number): { key: EdgeKey; lightOn: NodeId; pts: Pt[]; dashed?: boolean }[] => {
  const cy = callerY(caller)
  const R = ROW.x + ROW.w
  return [
    { key: 'key', lightOn: 'key', pts: [[158, cy - 8], [170, cy - 8], [170, rowC('key')], [ROW.x - 2, rowC('key')]] },
    { key: 'provider', lightOn: 'provider', pts: [[R, rowC('guard-in')], [648, rowC('guard-in')], [648, 150], [LLM.x - 2, 150]] },
    { key: 'mcp', lightOn: 'mcp', pts: [[R, rowC('mcp')], [668, rowC('mcp')], [668, 402], [MCP.x - 2, 402]], dashed: true },
    { key: 'guard-out', lightOn: 'guard-out', pts: [[LLM.x - 2, 184], [690, 184], [690, rowC('guard-out')], [R + 2, rowC('guard-out')]] },
    { key: 'return', lightOn: 'audit', pts: [[ROW.x, rowC('audit')], [186, rowC('audit')], [186, cy + 8], [160, cy + 8]] },
  ]
}

/* ---------- scenarios ---------- */

interface Step { node: NodeId; verdict: 'ALLOW' | 'MASKED' | 'DENY'; detail: string }
interface Scenario {
  id: ScenarioId
  label: string
  blockAt: NodeId | null
  model: string
  tool: string
  caller: number
  /** Which guardrail stage in the ordered stack acts on this request. */
  guardStage: number
  steps: Step[]
}

const APP_NAMES = ['support-agent', 'code-review-bot', 'analytics-copilot']

const SCENARIOS: Scenario[] = [
  {
    id: 'masked',
    label: 'Allowed + PII masked',
    blockAt: null,
    model: 'anthropic/claude-sonnet',
    tool: 'crm.lookup',
    caller: 0,
    guardStage: 0,
    steps: [
      { node: 'app', verdict: 'ALLOW', detail: 'support-agent calls Pylos with virtual key pk-pylos-8c4e… It has never held a provider key.' },
      { node: 'key', verdict: 'ALLOW', detail: 'Key resolved: budget 62% used, 12/60 RPM. The real Anthropic credential is read from the vault here, inside Pylos.' },
      { node: 'policy', verdict: 'ALLOW', detail: 'support-agent to anthropic/claude-sonnet is granted in prod. No block rule matches.' },
      { node: 'guard-in', verdict: 'MASKED', detail: 'Stage 01, the pattern masker, rewrites email to [EMAIL] and ssn to [SSN]. The provider never receives either.' },
      { node: 'provider', verdict: 'ALLOW', detail: 'Dispatched to Anthropic. The model replies with a tool_call: crm.lookup.' },
      { node: 'mcp', verdict: 'ALLOW', detail: 'Pylos intercepts the tool_call, checks it against policy, masks the arguments, then lets the MCP server run it, and masks the result on the way back.' },
      { node: 'guard-out', verdict: 'ALLOW', detail: 'The same four stages run over the reply. Nothing sensitive left to strip.' },
      { node: 'audit', verdict: 'ALLOW', detail: 'Request, verdict, tokens and cost committed to the trail. Response returned to support-agent.' },
    ],
  },
  {
    id: 'access',
    label: 'Blocked by access policy',
    blockAt: 'policy',
    model: 'openai/gpt-4o',
    tool: 'none',
    caller: 2,
    guardStage: 0,
    steps: [
      { node: 'app', verdict: 'ALLOW', detail: 'analytics-copilot calls Pylos with pk-pylos-a07d… and asks for openai/gpt-4o, a model it has never been granted.' },
      { node: 'key', verdict: 'ALLOW', detail: 'The key itself is valid: budget 84% used, 21/60 RPM. A valid key is not an entitlement.' },
      { node: 'policy', verdict: 'DENY', detail: 'analytics-copilot is granted gemini/* and vllm/* in prod, nothing else. Nothing grants it OpenAI, so default deny applies and the call stops here. The OpenAI credential is never read.' },
    ],
  },
  {
    id: 'budget',
    label: 'Out of budget',
    blockAt: 'key',
    model: 'anthropic/claude-sonnet',
    tool: 'none',
    caller: 0,
    guardStage: 0,
    steps: [
      { node: 'app', verdict: 'ALLOW', detail: 'support-agent calls Pylos with pk-pylos-8c4e… on the 41st retry of a job that keeps failing.' },
      { node: 'key', verdict: 'DENY', detail: 'The key has spent its $400 monthly cap and is at 60/60 RPM. Pylos denies at the door: no upstream call, no tokens, no spend. The runaway loop costs nothing.' },
    ],
  },
  {
    id: 'injection',
    label: 'Blocked prompt injection',
    blockAt: 'guard-in',
    model: 'openai/gpt-4o',
    tool: 'none',
    caller: 1,
    guardStage: 2,
    steps: [
      { node: 'app', verdict: 'ALLOW', detail: 'code-review-bot calls Pylos with pk-pylos-2f91… Its prompt embeds content fetched from a third-party page.' },
      { node: 'key', verdict: 'ALLOW', detail: 'Key resolved: budget 31% used, 8/60 RPM.' },
      { node: 'policy', verdict: 'ALLOW', detail: 'code-review-bot to openai/gpt-4o is granted in prod.' },
      { node: 'guard-in', verdict: 'DENY', detail: 'Stages 01 and 02 pass. Stage 03, the model judge, scores indirect injection at 0.93 in the retrieved content. Blocked inside Pylos. The request never reaches OpenAI.' },
    ],
  },
  {
    id: 'tool',
    label: 'Blocked MCP tool call',
    blockAt: 'mcp',
    model: 'anthropic/claude-sonnet',
    tool: 'db.delete_records',
    caller: 2,
    guardStage: 1,
    steps: [
      { node: 'app', verdict: 'ALLOW', detail: 'analytics-copilot calls Pylos with pk-pylos-a07d…' },
      { node: 'key', verdict: 'ALLOW', detail: 'Key resolved: budget 84% used, 21/60 RPM.' },
      { node: 'policy', verdict: 'ALLOW', detail: 'analytics-copilot to anthropic/claude-sonnet is granted in prod.' },
      { node: 'guard-in', verdict: 'ALLOW', detail: 'All four stages clean: no PII pattern, no rule hit, no injection signal, classifier quiet.' },
      { node: 'provider', verdict: 'ALLOW', detail: 'Dispatched to Anthropic. The model replies with a tool_call: db.delete_records.' },
      { node: 'mcp', verdict: 'DENY', detail: 'db.delete_records is not granted to analytics-copilot. Blocked inside Pylos. The MCP server is never called, so nothing was deleted.' },
    ],
  },
  {
    id: 'leak',
    label: 'Blocked data leak in the reply',
    blockAt: 'guard-out',
    model: 'openai/gpt-4o',
    tool: 'none',
    caller: 1,
    guardStage: 1,
    steps: [
      { node: 'app', verdict: 'ALLOW', detail: 'code-review-bot calls Pylos with pk-pylos-2f91… and asks why last night’s deploy failed.' },
      { node: 'key', verdict: 'ALLOW', detail: 'Key resolved: budget 31% used, 8/60 RPM.' },
      { node: 'policy', verdict: 'ALLOW', detail: 'code-review-bot to openai/gpt-4o is granted in prod.' },
      { node: 'guard-in', verdict: 'ALLOW', detail: 'All four inbound stages clean. The question itself is harmless.' },
      { node: 'provider', verdict: 'ALLOW', detail: 'Dispatched to OpenAI. The reply quotes a build log that contains a live AWS key and an internal hostname.' },
      { node: 'guard-out', verdict: 'DENY', detail: 'Stage 02, your own rule checks, match a credential pattern in the reply. The response is blocked inside Pylos and never reaches code-review-bot. The finding lands in the audit trail.' },
    ],
  },
]

/* ---------- component ---------- */

export default function RequestFlow() {
  const [sIdx, setSIdx] = useState(0)
  const [rawStep, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)
  const timer = useRef<ReturnType<typeof setInterval> | null>(null)

  const sc = SCENARIOS[sIdx]
  const last = sc.steps.length - 1
  // Switching to a shorter scenario renders once before the reset effect fires.
  const step = Math.min(rawStep, last)

  useEffect(() => { setStep(0); setPlaying(false) }, [sIdx])

  useEffect(() => {
    if (!playing) { if (timer.current) clearInterval(timer.current); return }
    timer.current = setInterval(() => setStep(s => (s >= last ? 0 : s + 1)), 2600)
    return () => { if (timer.current) clearInterval(timer.current) }
  }, [playing, last])

  const cur = sc.steps[step]
  const seen = new Set<NodeId>(sc.steps.slice(0, step + 1).map(s => s.node))
  const halted = sc.blockAt !== null && step >= last
  const on = (id: NodeId) => seen.has(id)
  const go = useCallback((d: 1 | -1) => setStep(s => Math.max(0, Math.min(last, s + d))), [last])

  const EDGES = edges(sc.caller)
  const liveEdge = EDGES.find(e => e.lightOn === cur.node && e.key !== 'return')
  const edgeState = (e: typeof EDGES[number]) => {
    // The hop that got blocked never happened, so its pipe stays dark.
    if (halted && (e.lightOn === sc.blockAt || e.key === 'return')) return 'dead'
    if (e.key === 'return') return step === last ? 'lit' : 'idle'
    return on(e.lightOn) ? 'lit' : halted ? 'dead' : 'idle'
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap gap-2">
        {SCENARIOS.map((s, i) => (
          <button key={s.id} onClick={() => setSIdx(i)} aria-pressed={sIdx === i}
            className={`rounded-full px-4 py-2 font-mono text-xs transition-colors ${
              sIdx === i ? 'bg-white text-black' : 'border border-neutral-700 text-neutral-400 hover:border-neutral-400 hover:text-white'
            }`}>
            {s.label}
          </button>
        ))}
      </div>

      <div className="rounded-sm border border-neutral-800 bg-black/30 p-2 sm:p-3">
        {/* Below ~720px the schematic cannot stay legible at any scale, so phones
            get the same stages stacked instead of a sideways-scrolling picture. */}
        <ol className="flex flex-col gap-1.5 p-1 lg:hidden">
          <li className="flex items-baseline gap-2 pb-1 font-mono text-[0.72rem] text-neutral-400">
            <span className="text-neutral-400">app</span>
            <span aria-hidden="true" className="text-neutral-600">→</span>
            <span className="text-white">{APP_NAMES[sc.caller]}</span>
          </li>
          {ROWS.map(r => {
            const lit = on(r.id)
            const bad = halted && sc.blockAt === r.id
            const idx = sc.steps.findIndex(x => x.node === r.id)
            return (
              <li key={r.id}>
                <button
                  type="button"
                  disabled={idx < 0}
                  onClick={() => { if (idx >= 0) setStep(idx) }}
                  className={`flex w-full items-center gap-3 rounded-sm border px-3 py-2.5 text-left transition-colors ${
                    bad ? 'border-white bg-white text-black'
                      : lit ? 'border-neutral-500 bg-white/[0.06] text-white'
                      : 'border-neutral-800 text-neutral-400'
                  } ${idx < 0 ? 'opacity-60' : ''}`}
                >
                  <span className={`font-mono text-[0.72rem] ${bad ? 'text-black/60' : 'text-neutral-400'}`}>{r.n}</span>
                  <r.Icon size={15} strokeWidth={1.7} className="shrink-0" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-mono text-[0.78rem] font-semibold">{r.label}</span>
                    <span className={`block font-mono text-[0.72rem] ${bad ? 'text-black/60' : 'text-neutral-400'}`}>{r.sub}</span>
                  </span>
                  {bad && <span className="font-mono text-[0.72rem] font-bold">BLOCKED</span>}
                </button>
              </li>
            )
          })}
          <li className="flex items-center gap-3 rounded-sm border border-neutral-800 px-3 py-2.5 text-neutral-400">
            <Crosshair size={15} strokeWidth={1.7} className="shrink-0" />
            <span className="font-mono text-[0.78rem]">Red teaming</span>
            <span className="ml-auto font-mono text-[0.72rem] text-neutral-400">off the request path</span>
          </li>
          <li className="flex items-baseline gap-2 pt-1 font-mono text-[0.72rem] text-neutral-400">
            <span className="text-neutral-400">then</span>
            <span className="text-white">{sc.model}</span>
            {sc.tool !== 'none' && <span className="text-neutral-400">· {sc.tool}</span>}
          </li>
        </ol>

        <div className="-mx-2 hidden overflow-x-auto px-2 lg:mx-0 lg:block lg:px-0">
          <svg viewBox={`0 0 ${VB.w} ${VB.h}`} className="w-full min-w-[720px]" fill="none" role="img"
            aria-label="Pylos sits between apps and agents on one side and LLM providers and MCP servers on the other. Inside Pylos: virtual keys and budgets, policy engine, an ordered inbound guardrail stack, MCP tool check, an outbound guardrail stack, audit log, and red teaming.">

            <defs>
              <pattern id="fgrid" width="25" height="25" patternUnits="userSpaceOnUse">
                <path d="M25 0 L25 25 M0 25 L25 25" stroke="rgba(255,255,255,0.028)" strokeWidth={0.5} />
              </pattern>
            </defs>
            <rect width={VB.w} height={VB.h} fill="url(#fgrid)" />

            {/* ---- apps & agents ---- */}
            <text x={APPS.x + 2} y={APPS.y - 10} fontSize={10} fill="#9A9A9A" fontFamily="var(--font-mono)" letterSpacing={1.3}>
              APPS &amp; AGENTS
            </text>
            <rect {...box(APPS)} rx={3} fill="none" stroke={on('app') ? '#6E6E6E' : '#3A3A3A'} strokeWidth={1} strokeDasharray="5 4" />
            {APP_NAMES.map((a, i) => {
              const me = i === sc.caller
              return (
                <g key={a}>
                  <rect x={APPS.x + 9} y={218 + i * 36} width={132} height={30} rx={2}
                    fill={me && on('app') ? '#F2F2F2' : 'none'}
                    stroke={me && on('app') ? '#F2F2F2' : '#282828'} strokeWidth={1} />
                  <AppWindow x={APPS.x + 19} y={226 + i * 36} size={14}
                    color={me && on('app') ? '#0A0A0A' : '#8A8A8A'} strokeWidth={1.8} />
                  <text x={APPS.x + 40} y={237 + i * 36} fontSize={10} fontFamily="var(--font-mono)"
                    fill={me && on('app') ? '#0A0A0A' : '#9A9A9A'}>{a}</text>
                </g>
              )
            })}
            <text x={APPS.x + 9} y={APPS.y + APPS.h - 12} fontSize={10} fill="#8A8A8A" fontFamily="var(--font-mono)">
              no provider keys held
            </text>

            {/* ---- pylos control plane ---- */}
            <rect {...box(BOX)} rx={4} fill="rgba(255,255,255,0.012)" stroke="#333" strokeWidth={1} />
            <rect x={BOX.x} y={BOX.y} width={BOX.w} height={34} rx={4} fill="#151515" />
            <rect x={BOX.x} y={BOX.y + 26} width={BOX.w} height={8} fill="#151515" />
            <line x1={BOX.x} y1={BOX.y + 34} x2={BOX.x + BOX.w} y2={BOX.y + 34} stroke="#333" strokeWidth={1} />
            <text x={BOX.x + 16} y={BOX.y + 23} fontSize={12.5} fontWeight={700} fill="#F2F2F2"
              fontFamily="var(--font-mono)" letterSpacing={2}>PYLOS</text>
            <text x={BOX.x + BOX.w - 16} y={BOX.y + 23} textAnchor="end" fontSize={10} fill="#9A9A9A"
              fontFamily="var(--font-mono)" letterSpacing={1}>CONTROL PLANE</text>

            {ROWS.map((r, i) => {
              const lit = on(r.id)
              const bad = halted && sc.blockAt === r.id
              const fg = bad ? '#0A0A0A' : lit ? '#F2F2F2' : '#8F8F8F'
              const idx = sc.steps.findIndex(s => s.node === r.id)
              const cy = r.chips ? r.y + 22 : r.y + r.h / 2
              return (
                <g key={r.id} aria-hidden="true"
                  style={{ cursor: idx >= 0 ? 'pointer' : 'default' }}
                  onClick={() => { if (idx >= 0) setStep(idx) }}>
                  <rect x={ROW.x} y={r.y} width={ROW.w} height={r.h} rx={2}
                    fill={bad ? '#FFFFFF' : lit ? 'rgba(255,255,255,0.07)' : 'transparent'}
                    stroke={bad ? '#FFFFFF' : lit ? '#8A8A8A' : '#262626'} strokeWidth={1} />
                  <text x={ROW.x + 12} y={cy + 3} fontSize={10} fontFamily="var(--font-mono)"
                    fill={bad ? '#555' : lit ? '#9A9A9A' : '#7E7E7E'}>{r.n}</text>
                  <r.Icon x={ROW.x + 30} y={cy - 8} size={16} color={fg} strokeWidth={1.7} />
                  <text x={ROW.x + 54} y={cy - 1} fontSize={10} fontWeight={600}
                    fontFamily="var(--font-mono)" fill={fg}>{r.label}</text>
                  <text x={ROW.x + 54} y={cy + 10} fontSize={10} fontFamily="var(--font-mono)"
                    fill={bad ? '#444' : lit ? '#9A9A9A' : '#7E7E7E'}>{r.sub}</text>
                  {bad && (
                    <text x={ROW.x + ROW.w - 10} y={r.y + 16} textAnchor="end" fontSize={10}
                      fontWeight={700} fontFamily="var(--font-mono)" fill="#0A0A0A">BLOCKED</text>
                  )}

                  {/* the ordered stack, drawn as its four stages */}
                  {r.chips?.map((c, ci) => {
                    const cw = (ROW.w - 24 - 18) / 4
                    const cx = ROW.x + 12 + ci * (cw + 6)
                    const fired = lit && ci === sc.guardStage && (sc.blockAt === null || sc.blockAt === r.id)
                    const stroke = bad ? (fired ? '#0A0A0A' : '#9A9A9A') : fired ? '#D8D8D8' : lit ? '#4A4A4A' : '#262626'
                    const txt = bad ? (fired ? '#0A0A0A' : '#777') : fired ? '#F2F2F2' : lit ? '#9A9A9A' : '#7E7E7E'
                    return (
                      <g key={c}>
                        <rect x={cx} y={r.y + 36} width={cw} height={18} rx={2}
                          fill={fired && !bad ? 'rgba(255,255,255,0.1)' : 'none'} stroke={stroke} strokeWidth={1} />
                        <text x={cx + cw / 2} y={r.y + 48} textAnchor="middle" fontSize={10}
                          fontFamily="var(--font-mono)" fill={txt}>{c}</text>
                      </g>
                    )
                  })}

                  {lit && !bad && idx === step && (
                    <rect x={ROW.x} y={r.y} width={2.5} height={r.h} fill="#F2F2F2">
                      <animate attributeName="opacity" values="1;0.3;1" dur="1.8s" repeatCount="indefinite" />
                    </rect>
                  )}
                </g>
              )
            })}

            {/* progression ticks between stages */}
            {ROWS.slice(0, -1).map((r, i) => {
              const lit = on(r.id) && on(ROWS[i + 1].id)
              const cx = ROW.x + ROW.w / 2
              const y = r.y + r.h
              return (
                <path key={`t-${r.id}`} d={`M ${cx - 5} ${y + 2} L ${cx} ${y + 9} L ${cx + 5} ${y + 2}`}
                  fill="none" stroke={lit ? '#B4B4B4' : '#292929'} strokeWidth={1.3}
                  strokeLinecap="round" strokeLinejoin="round" />
              )
            })}

            {/* red teaming: a Pylos component, but not part of the request path */}
            <line x1={ROW.x} y1={450} x2={ROW.x + ROW.w} y2={450} stroke="#262626" strokeWidth={1} strokeDasharray="3 4" />
            <rect x={ROW.x} y={RT.y} width={ROW.w} height={RT.h} rx={2} fill="none" stroke="#2E2E2E" strokeWidth={1} />
            <Crosshair x={ROW.x + 12} y={RT.y + 10} size={16} color="#9A9A9A" strokeWidth={1.7} />
            <text x={ROW.x + 36} y={RT.y + 22} fontSize={10} fontWeight={600} fontFamily="var(--font-mono)" fill="#9A9A9A">
              Red teaming
            </text>
            <text x={ROW.x + ROW.w - 10} y={RT.y + 22} textAnchor="end" fontSize={10}
              fontFamily="var(--font-mono)" fill="#8A8A8A">fires on demand, off the request path</text>
            {PROBES.map((p, i) => {
              const cw = (ROW.w - 24 - 18) / 4
              const cx = ROW.x + 12 + i * (cw + 6)
              return (
                <g key={p}>
                  <rect x={cx} y={RT.y + 32} width={cw} height={18} rx={2} fill="none" stroke="#333" strokeWidth={1} />
                  <text x={cx + cw / 2} y={RT.y + 44} textAnchor="middle" fontSize={10}
                    fontFamily="var(--font-mono)" fill="#7A7A7A">{p}</text>
                </g>
              )
            })}

            {/* ---- pipes ---- */}
            {EDGES.map(e => (
              <Pipe key={e.key} pts={e.pts} state={edgeState(e)} dashed={e.dashed} />
            ))}

            {liveEdge && !halted && (
              <circle r={3.4} fill="#FFFFFF">
                <animateMotion dur="2.2s" repeatCount="indefinite" path={routePath(liveEdge.pts)} />
                <animate attributeName="opacity" values="0;1;1;0" dur="2.2s" repeatCount="indefinite" />
              </circle>
            )}

            {/* ---- llm providers ---- */}
            <text x={LLM.x} y={LLM.y - 10} fontSize={10} fill="#9A9A9A" fontFamily="var(--font-mono)" letterSpacing={1.3}>
              LLM PROVIDERS
            </text>
            <rect {...box(LLM)} rx={3} fill="none" stroke={on('provider') ? '#6E6E6E' : '#3A3A3A'} strokeWidth={1} strokeDasharray="5 4" />
            {PROVIDERS.map((p, i) => {
              const col = i % 2, row = (i / 2) | 0
              const cw = (LLM.w - 30) / 2
              const x = LLM.x + 10 + col * (cw + 10)
              const y = LLM.y + 20 + row * 34
              const hot = on('provider') && sc.model.startsWith(p.name.toLowerCase())
              const fg = hot ? '#0A0A0A' : on('provider') ? '#C8C8C8' : '#8A8A8A'
              return (
                <g key={p.name}>
                  <rect x={x} y={y} width={cw} height={28} rx={2} fill={hot ? '#F2F2F2' : 'none'}
                    stroke={hot ? '#F2F2F2' : '#282828'} strokeWidth={1} />
                  {p.mark
                    ? <BrandMark d={p.mark} x={x + 10} y={y + 8} size={12} fill={fg} />
                    : <rect x={x + 10} y={y + 8} width={12} height={12} rx={2} fill="none" stroke={fg} strokeWidth={1.2} />}
                  <text x={x + 30} y={y + 18} fontSize={10} fontFamily="var(--font-mono)" fill={fg}>{p.name}</text>
                </g>
              )
            })}
            <text x={LLM.x + 10} y={LLM.y + 172} fontSize={10} fontFamily="var(--font-mono)" fill="#8A8A8A">
              +14 more · any OpenAI-compatible endpoint
            </text>
            <text x={LLM.x + 10} y={LLM.y + 192} fontSize={10} fontFamily="var(--font-mono)"
              fill={on('provider') ? '#C8C8C8' : '#8A8A8A'}>{sc.model}</text>

            {/* ---- mcp servers ---- */}
            <text x={MCP.x} y={MCP.y - 10} fontSize={10} fill="#9A9A9A" fontFamily="var(--font-mono)" letterSpacing={1.3}>
              MCP SERVERS
            </text>
            <rect {...box(MCP)} rx={3} fill="none"
              stroke={on('mcp') && !halted ? '#6E6E6E' : '#3A3A3A'} strokeWidth={1} strokeDasharray="5 4" />
            <text x={MCP.x + 10} y={MCP.y + 24} fontSize={10} fontFamily="var(--font-mono)" fill="#8A8A8A">
              TOOL REQUESTED BY THE MODEL
            </text>
            <text x={MCP.x + 10} y={MCP.y + 44} fontSize={10} fontFamily="var(--font-mono)"
              fill={halted && sc.blockAt === 'mcp' ? '#F2F2F2' : on('mcp') ? '#C8C8C8' : '#8A8A8A'}>
              {sc.tool}
            </text>
            {(() => {
              const reached = on('mcp') && !(halted && sc.blockAt === 'mcp')
              const fg = reached ? '#0A0A0A' : '#9A9A9A'
              return (
                <g>
                  <rect x={MCP.x + 10} y={MCP.y + 58} width={MCP.w - 20} height={34} rx={2}
                    fill={reached ? '#F2F2F2' : 'none'} stroke={reached ? '#F2F2F2' : '#282828'} strokeWidth={1} />
                  <BrandMark d={MARKS.mcp} x={MCP.x + 24} y={MCP.y + 67} size={16} fill={fg} />
                  <text x={MCP.x + 50} y={MCP.y + 79} fontSize={10} fontFamily="var(--font-mono)" fill={fg}>
                    Model Context Protocol
                  </text>
                </g>
              )
            })()}
            <text x={MCP.x + 10} y={MCP.y + 116} fontSize={10} fontFamily="var(--font-mono)"
              fill={halted && sc.blockAt === 'mcp' ? '#C8C8C8' : '#8A8A8A'}>
              {halted && sc.blockAt === 'mcp' ? 'never executed, stopped inside Pylos' : 'runs only once Pylos has checked it'}
            </text>
          </svg>
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-neutral-800/70 px-2 pb-1 pt-3">
          <span className="font-mono text-[0.72rem] uppercase tracking-wider text-neutral-400">
            Everything here runs in your infrastructure
          </span>
          <span className="font-mono text-[0.72rem] text-neutral-400">
            prompts · keys · tool payloads · audit never route through underfit
          </span>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button onClick={() => go(-1)} disabled={step === 0} aria-label="Previous step"
          className="rounded-sm border border-neutral-800 p-2 text-neutral-400 transition-colors hover:border-neutral-600 hover:text-white disabled:opacity-30 disabled:hover:border-neutral-800">
          <ChevronLeft size={14} />
        </button>
        <button onClick={() => setPlaying(p => !p)}
          className="inline-flex items-center gap-1.5 rounded-sm border border-neutral-800 px-3 py-2 font-mono text-xs text-neutral-400 transition-colors hover:border-neutral-600 hover:text-white">
          {playing ? <Pause size={12} /> : <Play size={12} />} {playing ? 'Pause' : 'Play'}
        </button>
        <button onClick={() => go(1)} disabled={step === last} aria-label="Next step"
          className="rounded-sm border border-neutral-800 p-2 text-neutral-400 transition-colors hover:border-neutral-600 hover:text-white disabled:opacity-30 disabled:hover:border-neutral-800">
          <ChevronRight size={14} />
        </button>

        <div className="ml-auto flex gap-1">
          {sc.steps.map((s, i) => {
            const active = i === step
            const deny = s.verdict === 'DENY'
            return (
              <button key={i} onClick={() => setStep(i)}
                aria-label={`Step ${String(i + 1).padStart(2, '0')}`} aria-current={active ? 'step' : undefined}
                className={`h-8 w-8 rounded-sm border font-mono text-[0.72rem] transition-colors ${
                  active
                    ? deny ? 'border-white bg-white text-black' : 'border-neutral-400 bg-white/10 text-white'
                    : i < step ? 'border-neutral-700 text-neutral-400 hover:border-neutral-500'
                    : 'border-neutral-800 text-neutral-400 hover:border-neutral-600'
                }`}>
                {String(i + 1).padStart(2, '0')}
              </button>
            )
          })}
        </div>
      </div>

      {/* the same hop, in the console your team runs */}
      <div className="mt-5 grid grid-cols-1 gap-5 lg:min-h-[20rem] lg:grid-cols-[1fr_0.8fr]">
        <div className="min-w-0">
          <StageConsole scenario={sc.id} node={cur.node} />
        </div>
        <div className="rounded-sm border border-neutral-800 bg-black/30 px-4 py-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[0.72rem] uppercase tracking-wider text-neutral-400">
              Step {step + 1} / {sc.steps.length}
            </span>
            <span className={`ml-auto shrink-0 rounded-full px-2 py-0.5 font-mono text-[0.72rem] ${
              cur.verdict === 'DENY' ? 'bg-white text-black'
                : cur.verdict === 'MASKED' ? 'border border-neutral-500 text-neutral-300'
                : 'border border-neutral-700 text-neutral-400'
            }`}>{cur.verdict}</span>
          </div>
          <p className="mt-2 font-mono text-[0.72rem] leading-relaxed text-neutral-400">
            {cur.detail}
          </p>
        </div>
      </div>
    </div>
  )
}
