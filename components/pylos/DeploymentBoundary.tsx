import { AppWindow, Database, Boxes } from 'lucide-react'
import { MARKS } from '@/components/brand/marks'
import { Pipe, BrandMark } from '@/components/flow/primitives'

/*
 * Where Pylos runs, flat. The isometric version read as decoration; in plain 2D
 * the only thing the reader has to follow is which boxes are inside the dashed
 * boundary and which single line crosses it.
 */

const BOUND = { x: 8, y: 42, w: 470, h: 252 }
const APPS = { x: 30, y: 112, w: 132, h: 62 }
const PYLOS = { x: 212, y: 76, w: 196, h: 134 }
const PG = { x: 212, y: 232, w: 196, h: 44 }
const OUT = { x: 572, y: 96, w: 176, h: 112 }

const INSIDE = ['virtual keys', 'access policy', 'guardrails', 'audit trail']
const PROVIDERS: [string, string | null][] = [
  ['Anthropic', MARKS.anthropic],
  ['OpenAI', null],
  ['Gemini', MARKS.gemini],
]

const MONO = 'var(--font-mono)'
const GAP_MID = (BOUND.x + BOUND.w + OUT.x) / 2

/** SVG needs width/height; the layout constants carry w/h. */
const box = (b: { x: number; y: number; w: number; h: number }) => ({ x: b.x, y: b.y, width: b.w, height: b.h })


export default function DeploymentBoundary() {
  const pylosMidY = PYLOS.y + 64

  return (
    <svg viewBox="0 0 760 306" className="w-full" fill="none" role="img"
      aria-label="Pylos deployed inside your own cloud tenant: your apps and agents, Pylos holding virtual keys, access policy, guardrails and the audit trail, and PostgreSQL, all inside the boundary. The only traffic that leaves is the model call you allowed.">

      {/* ---- your boundary ---- */}
      <text x={BOUND.x + 2} y={BOUND.y - 12} fontSize={10} fontFamily={MONO} fill="#8A8A8A" letterSpacing={1.4}>
        YOUR CLOUD TENANT / VPC / ON-PREM
      </text>
      <rect {...box(BOUND)} rx={4} fill="rgba(255,255,255,0.05)" stroke="#8A8A8A" strokeWidth={1.2} strokeDasharray="6 5" />
      <g>
        <Boxes x={APPS.x} y={APPS.y + APPS.h + 18} size={13} color="#9A9A9A" strokeWidth={1.6} />
        <text x={APPS.x + 20} y={APPS.y + APPS.h + 29} fontSize={10.5} fontFamily={MONO} fill="#8A8A8A">
          Kubernetes or a VM
        </text>
        <text x={APPS.x + 20} y={APPS.y + APPS.h + 41} fontSize={10.5} fontFamily={MONO} fill="#8A8A8A">
          helm install pylos
        </text>
      </g>

      {/* your apps */}
      <rect {...box(APPS)} rx={3} fill="none" stroke="#5A5A5A" strokeWidth={1} />
      <AppWindow x={APPS.x + 14} y={APPS.y + 14} size={15} color="#C8C8C8" strokeWidth={1.7} />
      <text x={APPS.x + 14} y={APPS.y + 48} fontSize={10.5} fontWeight={600} fontFamily={MONO} fill="#C8C8C8">
        Your apps &amp; agents
      </text>

      {/* pylos */}
      <rect {...box(PYLOS)} rx={3} fill="rgba(255,255,255,0.04)" stroke="#F2F2F2" strokeWidth={1.2} />
      <rect x={PYLOS.x} y={PYLOS.y} width={PYLOS.w} height={30} rx={3} fill="#EDEDED" />
      <rect x={PYLOS.x} y={PYLOS.y + 22} width={PYLOS.w} height={8} fill="#EDEDED" />
      <text x={PYLOS.x + 14} y={PYLOS.y + 20} fontSize={11.5} fontWeight={700} fontFamily={MONO}
        fill="#0A0A0A" letterSpacing={2}>PYLOS</text>
      {INSIDE.map((label, i) => (
        <g key={label}>
          <rect x={PYLOS.x + 14} y={PYLOS.y + 42 + i * 22} width={PYLOS.w - 28} height={18} rx={2}
            fill="none" stroke="#4A4A4A" strokeWidth={1} />
          <text x={PYLOS.x + 24} y={PYLOS.y + 54 + i * 22} fontSize={10.5} fontFamily={MONO} fill="#DEDEDE">
            {label}
          </text>
        </g>
      ))}

      {/* postgres */}
      <rect {...box(PG)} rx={3} fill="none" stroke="#5A5A5A" strokeWidth={1} />
      <Database x={PG.x + 14} y={PG.y + 14} size={14} color="#C8C8C8" strokeWidth={1.7} />
      <text x={PG.x + 38} y={PG.y + 21} fontSize={10.5} fontWeight={600} fontFamily={MONO} fill="#C8C8C8">
        PostgreSQL
      </text>
      <text x={PG.x + 38} y={PG.y + 33} fontSize={10} fontFamily={MONO} fill="#9A9A9A">
        keys · rules · trail
      </text>

      {/* ---- outside ---- */}
      <text x={OUT.x + 2} y={OUT.y - 12} fontSize={10} fontFamily={MONO} fill="#8A8A8A" letterSpacing={1.2}>
        OUTSIDE YOUR TENANT
      </text>
      <rect {...box(OUT)} rx={3} fill="none" stroke="#2A2A2A" strokeWidth={1} strokeDasharray="5 4" />
      {PROVIDERS.map(([name, mark], i) => (
        <g key={name}>
          <rect x={OUT.x + 12} y={OUT.y + 14 + i * 28} width={OUT.w - 24} height={22} rx={2}
            fill="none" stroke="#282828" strokeWidth={1} />
          {mark
            ? <BrandMark d={mark} x={OUT.x + 22} y={OUT.y + 19 + i * 28} size={11} fill="#8A8A8A" />
            : <rect x={OUT.x + 22} y={OUT.y + 19 + i * 28} width={11} height={11} rx={2} fill="none" stroke="#8A8A8A" strokeWidth={1.2} />}
          <text x={OUT.x + 40} y={OUT.y + 29 + i * 28} fontSize={10.5} fontFamily={MONO} fill="#8A8A8A">{name}</text>
        </g>
      ))}
      <text x={OUT.x + 12} y={OUT.y + 102} fontSize={10} fontFamily={MONO} fill="#8A8A8A">
        + any provider you connect
      </text>

      {/* ---- the three lines ---- */}
      <Pipe state="lit" r={0} pts={[[APPS.x + APPS.w, pylosMidY], [PYLOS.x - 2, pylosMidY]]} />
      <Pipe r={0} pts={[[PYLOS.x + PYLOS.w / 2, PYLOS.y + PYLOS.h], [PYLOS.x + PYLOS.w / 2, PG.y - 2]]} />

      <Pipe dashed r={0} pts={[[PYLOS.x + PYLOS.w, pylosMidY], [OUT.x - 2, pylosMidY]]} />
      {/* Only ~94 units of gap here: longer captions run under the two boxes.
        * The figcaption carries the full sentence. */}
      <text x={GAP_MID} y={pylosMidY - 12} textAnchor="middle" fontSize={10}
        fontFamily={MONO} fill="#8A8A8A">
        allowed calls
      </text>
      <text x={GAP_MID} y={pylosMidY + 20} textAnchor="middle" fontSize={10}
        fontFamily={MONO} fill="#8A8A8A">
        nothing else
      </text>

    </svg>
  )
}
