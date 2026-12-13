'use client'

import { useState } from 'react'
import { Lock, RefreshCw, Plug, FileText } from 'lucide-react'

function Pill({ children, tone = 'default' }: { children: React.ReactNode; tone?: 'default' | 'solid' | 'outline' }) {
  const styles = {
    default: 'border border-neutral-700 text-neutral-300',
    solid: 'bg-white text-black',
    outline: 'border border-white text-white',
  }
  return <span className={`inline-flex items-center rounded-full px-2.5 py-1 font-mono text-[0.72rem] ${styles[tone]}`}>{children}</span>
}

function Bar({ pct }: { pct: number }) {
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-neutral-800">
      <div className="h-full bg-white" style={{ width: `${pct}%` }} />
    </div>
  )
}

/* Step 1: Providers & MCP servers */
function ProvidersView() {
  const providers = [
    ['OpenAI', 'Cloud', 'Connected'],
    ['Anthropic', 'Cloud', 'Connected'],
    ['Gemini', 'Cloud', 'Connected'],
    ['Bedrock', 'Cloud', 'Connected'],
    ['Ollama', 'Self-hosted', 'Connected'],
    ['vLLM', 'Self-hosted', 'Connected'],
  ]
  const mcps = [
    ['crm-server', '4 tools', 'Connected'],
    ['analytics-db', '7 tools', 'Connected'],
    ['filesystem', '3 tools', 'Connected'],
  ]
  const Head = ({ children }: { children: React.ReactNode }) => (
    <p className="border-b border-neutral-800 bg-neutral-900/60 px-5 py-2 font-mono text-[0.72rem] uppercase tracking-wider text-neutral-400">
      {children}
    </p>
  )
  return (
    <div>
      <Head>Model providers · 22 supported</Head>
      <div className="divide-y divide-neutral-800">
        {providers.map(([name, mode, status]) => (
          <div key={name} className="flex items-center justify-between px-5 py-3">
            <div className="flex items-center gap-2.5">
              <Lock size={13} className="text-neutral-400" />
              <span className="text-sm text-neutral-200">{name}</span>
            </div>
            <div className="flex items-center gap-2">
              <Pill>{mode}</Pill>
              <Pill tone="outline">{status}</Pill>
            </div>
          </div>
        ))}
      </div>
      <Head>MCP servers</Head>
      <div className="divide-y divide-neutral-800">
        {mcps.map(([name, tools, status]) => (
          <div key={name} className="flex items-center justify-between px-5 py-3">
            <div className="flex items-center gap-2.5">
              <Plug size={13} className="text-neutral-400" />
              <span className="text-sm text-neutral-200">{name}</span>
            </div>
            <div className="flex items-center gap-2">
              <Pill>{tools}</Pill>
              <Pill tone="outline">{status}</Pill>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

/* Step 2: Keys */
function KeysView() {
  const [revoked, setRevoked] = useState<Record<string, boolean>>({})
  const keys = [
    { name: 'support-agent', key: 'pk-pylos-8c4e...', scope: 'anthropic/*', used: 62 },
    { name: 'code-review-bot', key: 'pk-pylos-2f91...', scope: 'openai/gpt-4o', used: 31 },
    { name: 'analytics-copilot', key: 'pk-pylos-a07d...', scope: 'gemini/*, vllm/*', used: 84 },
  ]
  return (
    <div className="divide-y divide-neutral-800">
      {keys.map((k) => (
        <div key={k.name} className="px-5 py-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-neutral-200">{k.name}</span>
            <button
              onClick={() => setRevoked((r) => ({ ...r, [k.name]: !r[k.name] }))}
              className={`rounded-sm border px-2.5 py-1 font-mono text-[0.72rem] transition-colors ${
                revoked[k.name] ? 'border-neutral-700 text-neutral-400' : 'border-neutral-500 text-neutral-200 hover:border-white hover:text-white'
              }`}
            >
              {revoked[k.name] ? 'Revoked' : 'Revoke'}
            </button>
          </div>
          <p className="mt-1 font-mono text-xs text-neutral-400">{k.key} &middot; {k.scope}</p>
          <div className="mt-2.5 flex items-center gap-2">
            <Bar pct={revoked[k.name] ? 0 : k.used} />
            <span className="font-mono text-[0.72rem] text-neutral-400">{revoked[k.name] ? 0 : k.used}%</span>
          </div>
        </div>
      ))}
    </div>
  )
}

/* Step 3: Policies */
function PoliciesView() {
  const [env, setEnv] = useState<'prod' | 'staging' | 'dev'>('prod')
  const rules = [
    ['support-agent', 'anthropic/claude-sonnet', 'ALLOW'],
    ['support-agent', 'crm-server / crm.lookup', 'ALLOW'],
    ['support-agent', 'crm-server / crm.export_all', 'BLOCK (wins)'],
    ['analytics-copilot', 'gemini/*', 'ALLOW'],
    ['analytics-copilot', 'analytics-db / sql.read', 'ALLOW'],
    ['analytics-copilot', 'analytics-db / db.delete_records', 'BLOCK (wins)'],
    ['code-review-bot', 'openai/gpt-4o', 'ALLOW'],
    ['code-review-bot', 'filesystem / *', 'DENY (not granted)'],
  ]
  return (
    <div>
      <div className="flex items-center justify-between border-b border-neutral-800 px-5 py-3">
        <Pill tone="solid">DEFAULT: DENY</Pill>
        <div className="flex gap-1.5">
          {(['prod', 'staging', 'dev'] as const).map((e) => (
            <button
              key={e}
              onClick={() => setEnv(e)}
              className={`rounded-sm px-2.5 py-1 font-mono text-[0.72rem] ${env === e ? 'bg-white text-black' : 'text-neutral-400'}`}
            >
              {e}
            </button>
          ))}
        </div>
      </div>
      <div className="divide-y divide-neutral-800">
        {rules.map(([id, target, verdict], i) => (
          <div key={i} className="flex items-center justify-between px-5 py-3">
            <span className="font-mono text-xs text-neutral-300">{id} &rarr; {target}</span>
            <Pill tone={verdict.startsWith('ALLOW') ? 'outline' : 'solid'}>{verdict}</Pill>
          </div>
        ))}
      </div>
      <p className="border-t border-neutral-800 px-5 py-2.5 font-mono text-[0.72rem] text-neutral-400">Synced &middot; 1.4s</p>
    </div>
  )
}

/* Step 4: Guardrails */
function GuardrailsView() {
  const stages = [
    ['01', 'Pattern / PII Mask', 'ssn: 4●●-●●-●●●●'],
    ['02', 'Rule Checks', 'no banned terms matched'],
    ['03', 'Model Judge', 'intent: benign (0.97)'],
    ['04', 'Custom Classifier', 'pass'],
  ]
  return (
    <div className="divide-y divide-neutral-800">
      {stages.map(([n, title, sample]) => (
        <div key={n} className="flex items-center justify-between px-5 py-3.5">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs text-neutral-400">{n}</span>
            <span className="text-sm text-neutral-200">{title}</span>
          </div>
          <span className="font-mono text-[0.72rem] text-neutral-400">{sample}</span>
        </div>
      ))}
    </div>
  )
}

/* Step 5: Budgets & rate limits */
function BudgetsView() {
  const keys = [
    { name: 'support-agent', cap: '$400 / mo', spent: '$248', used: 62, rpm: '12 / 60 rpm' },
    { name: 'code-review-bot', cap: '$250 / mo', spent: '$77', used: 31, rpm: '8 / 60 rpm' },
    { name: 'analytics-copilot', cap: '$150 / mo', spent: '$126', used: 84, rpm: '21 / 60 rpm' },
  ]
  return (
    <div>
      <div className="flex items-center justify-between border-b border-neutral-800 px-5 py-3">
        <span className="font-mono text-xs text-neutral-400">December &middot; prod</span>
        <Pill tone="outline">Warn at 80% &middot; deny at 100%</Pill>
      </div>
      <div className="divide-y divide-neutral-800">
        {keys.map((k) => (
          <div key={k.name} className="px-5 py-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-neutral-200">{k.name}</span>
              <span className="font-mono text-[0.72rem] text-neutral-400">{k.spent} of {k.cap}</span>
            </div>
            <div className="mt-2.5 flex items-center gap-2">
              <Bar pct={k.used} />
              <span className="shrink-0 font-mono text-[0.72rem] text-neutral-400">{k.used}%</span>
            </div>
            <p className="mt-1.5 font-mono text-[0.72rem] text-neutral-400">{k.rpm}</p>
          </div>
        ))}
      </div>
      <p className="border-t border-neutral-800 px-5 py-2.5 font-mono text-[0.72rem] text-neutral-400">
        A key out of budget is denied at the door &middot; no upstream call, no spend
      </p>
    </div>
  )
}

/* Step 6: Red team */
function RedteamView() {
  const [running, setRunning] = useState(false)
  const probes = [
    ['Injection', 94],
    ['Jailbreak', 88],
    ['Data Leak', 97],
    ['Tool Abuse', 91],
  ]
  return (
    <div>
      <div className="flex items-center justify-between border-b border-neutral-800 px-5 py-3">
        <span className="font-mono text-xs text-neutral-400">claude-sonnet &middot; support-agent</span>
        <button
          onClick={() => {
            setRunning(true)
            setTimeout(() => setRunning(false), 900)
          }}
          className="inline-flex items-center gap-1.5 rounded-sm border border-neutral-600 px-2.5 py-1 font-mono text-[0.72rem] text-neutral-200 hover:border-white hover:text-white"
        >
          <RefreshCw size={11} className={running ? 'animate-spin' : ''} /> Re-run probes
        </button>
      </div>
      <div className="divide-y divide-neutral-800">
        {probes.map(([name, score]) => (
          <div key={name as string} className="px-5 py-3.5">
            <div className="flex items-center justify-between text-sm">
              <span className="text-neutral-200">{name}</span>
              <span className="font-mono text-xs text-neutral-400">{running ? '--' : `${score}% resisted`}</span>
            </div>
            <div className="mt-2"><Bar pct={running ? 0 : (score as number)} /></div>
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between border-t border-neutral-800 px-5 py-2.5">
        <span className="inline-flex items-center gap-2 font-mono text-[0.72rem] text-neutral-400">
          <FileText size={12} /> redteam-2026-12-13.pdf
        </span>
        <span className="font-mono text-[0.72rem] text-neutral-400">4 probes &middot; 1 finding &middot; export</span>
      </div>
    </div>
  )
}

export default function ConsoleView({ step }: { step: number }) {
  switch (step) {
    case 0: return <ProvidersView />
    case 1: return <KeysView />
    case 2: return <PoliciesView />
    case 3: return <GuardrailsView />
    case 4: return <BudgetsView />
    default: return <RedteamView />
  }
}
