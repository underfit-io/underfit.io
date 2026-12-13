'use client'

import { useState } from 'react'
import ConsoleView from './ConsoleViews'

const STEPS = [
  {
    title: 'Connect your providers and MCP servers',
    path: 'localhost:3000/providers',
    body: 'Register everything your applications may reach: OpenAI, Anthropic, Gemini, Azure and Bedrock, self-hosted models on Ollama or vLLM, and the MCP servers that hold your tools. Credentials are encrypted at rest and never handed to an app.',
  },
  {
    title: 'Create a virtual key for each application',
    path: 'localhost:3000/keys',
    body: 'Every application and agent gets its own opaque virtual key instead of a provider credential. Pylos resolves the real key upstream, so a leaked key is revoked in one place and nothing else has to rotate.',
  },
  {
    title: 'Set what each key is allowed to reach',
    path: 'localhost:3000/policies',
    body: 'Everything is denied until you allow it. Per environment, grant a key the specific models it may call and the specific MCP servers it may use, down to the individual tool: crm.lookup yes, db.delete_records no. Block rules always win, and changes apply within seconds.',
  },
  {
    title: 'Set the guardrails that run on every call',
    path: 'localhost:3000/guardrails',
    body: 'An ordered stack runs on the way in and the way out: pattern masking for personal data, your own rule checks, a model judge for injection and jailbreaks, and any custom classifier you bring. Each stage can mask, flag, or block.',
  },
  {
    title: 'Put budgets and rate limits on it',
    path: 'localhost:3000/budgets',
    body: 'Give each key a spend cap and a request ceiling per environment. Pylos counts tokens and cost as they happen, warns at your threshold, and denies calls once a key is out of budget, so one loop cannot run up the bill.',
  },
  {
    title: 'Red team it, then report on it',
    path: 'localhost:3000/redteam',
    body: 'Fire injection, jailbreak, data leak and tool abuse probes at your models and agents whenever you need to, score what resisted, and export the run as a report for your security team or an auditor.',
  },
]

export default function PylosConsoleWalkthrough() {
  const [active, setActive] = useState(0)

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-[0.9fr_1.1fr]">
      {/* Step controls */}
      <div className="flex flex-col gap-2">
        {STEPS.map((s, i) => (
          <button
            key={s.title}
            onClick={() => setActive(i)}
            className={`rounded-sm border px-5 py-4 text-left transition-colors ${
              active === i ? 'border-white bg-neutral-950' : 'border-neutral-800 hover:border-neutral-600'
            }`}
          >
            <p className="font-mono text-[0.72rem] text-neutral-400">Step {i + 1} of {STEPS.length}</p>
            <h3 className="mt-1 text-base font-semibold text-white">{s.title}</h3>
            {active === i && <p className="mt-2 text-sm leading-relaxed text-neutral-400">{s.body}</p>}
          </button>
        ))}
      </div>

      {/* Sticky browser frame */}
      <div className="lg:sticky lg:top-24 lg:self-start">
        <div className="overflow-hidden rounded-sm border border-neutral-800 bg-neutral-950">
          <div className="flex items-center gap-2 border-b border-neutral-800 bg-neutral-900 px-4 py-2.5">
            <span className="h-2.5 w-2.5 rounded-full border border-neutral-600" />
            <span className="h-2.5 w-2.5 rounded-full border border-neutral-600" />
            <span className="h-2.5 w-2.5 rounded-full border border-neutral-600" />
            <span className="ml-3 truncate rounded-sm bg-neutral-800 px-3 py-1 font-mono text-[0.72rem] text-neutral-400">
              {STEPS[active].path}
            </span>
          </div>
          <div className="min-h-[280px]">
            <ConsoleView step={active} />
          </div>
        </div>
      </div>
    </div>
  )
}
