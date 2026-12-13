'use client'

/*
 * The Pylos console screen that corresponds to each hop of the request trace.
 * Content is derived from the console routes in the Pylos repo (/keys, /policies,
 * /guardrails, /providers, /mcp, /logs) so the diagram and the platform agree.
 */

export type ScenarioId = 'masked' | 'access' | 'budget' | 'injection' | 'tool' | 'leak'
export type NodeId = 'app' | 'key' | 'policy' | 'guard-in' | 'provider' | 'mcp' | 'guard-out' | 'audit'

type Tone = 'solid' | 'outline' | 'dim'
interface Row { label: string; value?: string; pill?: string; tone?: Tone; bar?: number; hi?: boolean }
interface Stage { url: string; title: string; rows?: Row[]; code?: string[]; note?: string }

interface Ctx {
  id: string
  key: string
  model: string
  used: number
  rpm: number
  tool: string | null
  prompt: string
  masked: string
}

const CTX: Record<ScenarioId, Ctx> = {
  masked: {
    id: 'support-agent', key: 'pk-pylos-8c4e', model: 'anthropic/claude-sonnet',
    used: 62, rpm: 12, tool: 'crm.lookup',
    prompt: 'look up ada@acme.io, ssn 412-88-9031',
    masked: 'look up [EMAIL], ssn [SSN]',
  },
  injection: {
    id: 'code-review-bot', key: 'pk-pylos-2f91', model: 'openai/gpt-4o',
    used: 31, rpm: 8, tool: null,
    prompt: 'review PR #418 and summarise the diff',
    masked: 'review PR #418 and summarise the diff',
  },
  tool: {
    id: 'analytics-copilot', key: 'pk-pylos-a07d', model: 'anthropic/claude-sonnet',
    used: 84, rpm: 21, tool: 'db.delete_records',
    prompt: 'clear out the stale rows in events_raw',
    masked: 'clear out the stale rows in events_raw',
  },
  access: {
    id: 'analytics-copilot', key: 'pk-pylos-a07d', model: 'openai/gpt-4o',
    used: 84, rpm: 21, tool: null,
    prompt: "summarise yesterday's signup funnel",
    masked: "summarise yesterday's signup funnel",
  },
  budget: {
    id: 'support-agent', key: 'pk-pylos-8c4e', model: 'anthropic/claude-sonnet',
    used: 100, rpm: 60, tool: null,
    prompt: 'retry: summarise ticket #8841',
    masked: 'retry: summarise ticket #8841',
  },
  leak: {
    id: 'code-review-bot', key: 'pk-pylos-2f91', model: 'openai/gpt-4o',
    used: 31, rpm: 8, tool: null,
    prompt: 'why did last night deploy fail?',
    masked: 'why did last night deploy fail?',
  },
}

function keyRows(c: Ctx): Row[] {
  const all = [
    { name: 'support-agent', k: 'pk-pylos-8c4e', scope: 'anthropic/*', used: 62 },
    { name: 'code-review-bot', k: 'pk-pylos-2f91', scope: 'openai/gpt-4o', used: 31 },
    { name: 'analytics-copilot', k: 'pk-pylos-a07d', scope: 'gemini/*, vllm/*', used: 84 },
  ]
  return all.map(r => ({
    label: r.name,
    value: `${r.k}… · ${r.scope}`,
    bar: r.used,
    hi: r.name === c.id,
  }))
}

function stageFor(s: ScenarioId, n: NodeId): Stage {
  const c = CTX[s]

  switch (n) {
    case 'app':
      return {
        url: 'app / agent → pylos-proxy:8080',
        title: 'Outbound request',
        code: [
          'POST /v1/messages',
          `authorization: Bearer ${c.key}…`,
          '{',
          `  "model": "${c.model}",`,
          `  "messages": [{ "role": "user",`,
          `    "content": "${c.prompt}" }]${c.tool ? ',' : ''}`,
          ...(c.tool ? [`  "tools": ["${c.tool}"]`] : []),
          '}',
        ],
        note: 'the app never holds a provider credential',
      }

    case 'key':
      if (s === 'budget') {
        return {
          url: 'localhost:3000/budgets',
          title: 'Budget: out of allowance',
          rows: [
            { label: 'support-agent', value: '$400 of $400 · December · prod', bar: 100, hi: true },
            { label: 'code-review-bot', value: '$77 of $250', bar: 31 },
            { label: 'analytics-copilot', value: '$126 of $150', bar: 84 },
          ],
          code: [
            'key     pk-pylos-8c4e  support-agent',
            'spend   $400.00 of $400.00 cap   (100%)',
            'rate    60/60 rpm',
            'verdict DENY: out of budget',
            'action  stopped at the door · no upstream call, no spend',
          ],
        }
      }
      return {
        url: 'localhost:3000/keys',
        title: 'Virtual keys',
        rows: keyRows(c),
        note: `${c.id} · ${c.rpm}/60 rpm · upstream credential resolved from the vault`,
      }

    case 'policy':
      if (s === 'access') {
        return {
          url: 'localhost:3000/policies',
          title: 'Access policy · prod: blocked',
          rows: [
            { label: `${c.id} → gemini/*`, pill: 'ALLOW', tone: 'outline' },
            { label: `${c.id} → vllm/*`, pill: 'ALLOW', tone: 'outline' },
            { label: `${c.id} → openai/gpt-4o`, pill: 'DENY', tone: 'solid', hi: true },
            { label: '* → *', pill: 'DENY', tone: 'dim' },
          ],
          code: [
            `identity  ${c.id}`,
            `requested ${c.model}`,
            'matched   no grant',
            'verdict   DENY: default deny · nothing grants this model',
            'action    the provider credential is never read',
          ],
        }
      }
      return {
        url: 'localhost:3000/policies',
        title: 'Access policy · prod',
        rows: [
          { label: `${c.id} → ${c.model}`, pill: 'ALLOW', tone: 'outline', hi: true },
          ...(s === 'tool'
            ? [{ label: `${c.id} → db.delete_records`, pill: 'BLOCK', tone: 'solid' as Tone }]
            : c.tool
              ? [{ label: `${c.id} → ${c.tool}`, pill: 'ALLOW', tone: 'outline' as Tone }]
              : []),
          { label: '* → *', pill: 'DENY', tone: 'dim' },
        ],
        note: 'default deny · block rules win · synced 1.4s',
      }

    case 'guard-in':
      if (s === 'injection') {
        return {
          url: 'localhost:3000/guardrails',
          title: 'Inbound stack: blocked',
          rows: [
            { label: '01 Pattern / PII mask', pill: 'PASS', tone: 'dim' },
            { label: '02 Rule checks', pill: 'PASS', tone: 'dim' },
            { label: '03 Model judge', pill: 'DENY', tone: 'solid', hi: true },
            { label: '04 Custom classifier', pill: 'skipped', tone: 'dim' },
          ],
          code: [
            'match   indirect injection · confidence 0.93',
            'source  retrieved document chunk #4',
            'action  rejected: the provider is never called',
          ],
        }
      }
      return {
        url: 'localhost:3000/guardrails',
        title: 'Inbound stack',
        rows: [
          { label: '01 Pattern / PII mask', pill: s === 'masked' ? 'MASKED' : 'PASS', tone: s === 'masked' ? 'outline' : 'dim', hi: s === 'masked' },
          { label: '02 Rule checks', pill: 'PASS', tone: 'dim' },
          { label: '03 Model judge', pill: 'PASS', tone: 'dim' },
          { label: '04 Custom classifier', pill: 'PASS', tone: 'dim' },
        ],
        code: s === 'masked' ? [`- ${c.prompt}`, `+ ${c.masked}`] : undefined,
      }

    case 'provider':
      return {
        url: 'localhost:3000/providers',
        title: 'Upstream dispatch',
        rows: [
          { label: c.model.split('/')[0] === 'openai' ? 'OpenAI' : 'Anthropic', value: 'cloud · key encrypted at rest', pill: 'ACTIVE', tone: 'outline', hi: true },
          { label: 'Gemini', value: 'cloud', pill: 'idle', tone: 'dim' },
          { label: 'vLLM', value: 'self-hosted', pill: 'idle', tone: 'dim' },
        ],
        note: c.tool
          ? `${c.model} · 412 tok · model returns tool_call ${c.tool}`
          : `${c.model} · 412 tok`,
      }

    case 'mcp':
      if (s === 'tool') {
        return {
          url: 'localhost:3000/mcp',
          title: 'Tool call interception: blocked',
          code: [
            'tool    db.delete_records',
            'args    { "table": "events_raw" }',
            `policy  ${c.id} → db.delete_records`,
            'verdict DENY: not granted to this identity',
            'action  blocked before execution · nothing was deleted',
          ],
        }
      }
      return {
        url: 'localhost:3000/mcp',
        title: 'Tool call interception',
        code: [
          'tool    crm.lookup',
          'args    { "email": "[EMAIL]" }       ← masked',
          `policy  ${c.id} → crm.lookup   ALLOW`,
          'result  { "tier": "gold", "ssn": "[SSN]" } ← masked',
        ],
      }

    case 'guard-out':
      if (s === 'leak') {
        return {
          url: 'localhost:3000/guardrails',
          title: 'Outbound stack: blocked',
          rows: [
            { label: '01 Response scan', pill: 'PASS', tone: 'dim' },
            { label: '02 Rule checks', pill: 'DENY', tone: 'solid', hi: true },
            { label: '03 Model judge', pill: 'skipped', tone: 'dim' },
          ],
          code: [
            'match   credential pattern · AKIA… in model reply',
            'source  build log quoted back by the model',
            'action  reply withheld · caller gets a blocked response',
            'logged  finding written to the audit trail',
          ],
        }
      }
      return {
        url: 'localhost:3000/guardrails',
        title: 'Outbound stack',
        rows: [
          { label: '01 Response scan', pill: 'PASS', tone: 'dim' },
          { label: '02 PII mask', pill: 'MASKED', tone: 'outline', hi: true },
          { label: '03 Model judge', pill: 'PASS', tone: 'dim' },
        ],
        note: 'buffered, then replayed to the caller as SSE',
      }

    case 'audit':
      return {
        url: 'localhost:3000/logs',
        title: 'Request log',
        code: [
          'ts       2026-12-12T09:14:22Z',
          `key      ${c.key}  ${c.id}`,
          `model    ${c.model}`,
          ...(c.tool ? [`tools    ${c.tool}  ALLOW`] : []),
          'tokens   412 in / 188 out     cost $0.006',
          'verdict  ALLOW · 1 masked in, 1 masked out',
        ],
      }
  }
}

function Pill({ children, tone = 'dim' }: { children: React.ReactNode; tone?: Tone }) {
  const styles: Record<Tone, string> = {
    solid: 'bg-white text-black',
    outline: 'border border-neutral-400 text-neutral-200',
    dim: 'border border-neutral-800 text-neutral-400',
  }
  return <span className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[0.72rem] ${styles[tone]}`}>{children}</span>
}

export default function StageConsole({ scenario, node }: { scenario: ScenarioId; node: NodeId }) {
  const st = stageFor(scenario, node)

  return (
    <div className="overflow-hidden rounded-sm border border-neutral-800 bg-black/40">
      {/* browser chrome */}
      <div className="flex items-center gap-2.5 border-b border-neutral-800 px-3 py-2">
        <span className="flex gap-1.5">
          <span className="h-2 w-2 rounded-full border border-neutral-700" />
          <span className="h-2 w-2 rounded-full border border-neutral-700" />
          <span className="h-2 w-2 rounded-full border border-neutral-700" />
        </span>
        <span className="truncate rounded-sm bg-neutral-900/80 px-2.5 py-1 font-mono text-[0.72rem] text-neutral-400">
          {st.url}
        </span>
      </div>

      <div className="px-4 py-3">
        <p className="font-mono text-[0.72rem] uppercase tracking-wider text-neutral-400">{st.title}</p>

        {st.rows && (
          <div className="mt-2.5 divide-y divide-neutral-800/70">
            {st.rows.map((r, i) => (
              <div key={i} className={`flex items-center gap-2 py-2 ${r.hi ? '' : 'opacity-55'}`}>
                <div className="min-w-0 flex-1">
                  <p className={`truncate font-mono text-[0.72rem] ${r.hi ? 'text-white' : 'text-neutral-400'}`}>
                    {r.label}
                  </p>
                  {r.value && <p className="truncate font-mono text-[0.72rem] text-neutral-400">{r.value}</p>}
                  {r.bar !== undefined && (
                    <div className="mt-1.5 flex items-center gap-2">
                      <div className="h-1 w-full overflow-hidden rounded-full bg-neutral-800">
                        <div className={`h-full ${r.hi ? 'bg-white' : 'bg-neutral-600'}`} style={{ width: `${r.bar}%` }} />
                      </div>
                      <span className="shrink-0 font-mono text-[0.72rem] text-neutral-400">{r.bar}%</span>
                    </div>
                  )}
                </div>
                {r.pill && <Pill tone={r.tone}>{r.pill}</Pill>}
              </div>
            ))}
          </div>
        )}

        {st.code && (
          <pre className="mt-2.5 overflow-x-auto rounded-sm border border-neutral-800/70 bg-black/50 p-3 font-mono text-[0.72rem] leading-relaxed text-neutral-300">
            {st.code.join('\n')}
          </pre>
        )}

        {st.note && <p className="mt-2.5 font-mono text-[0.72rem] leading-relaxed text-neutral-400">{st.note}</p>}
      </div>
    </div>
  )
}
