import { Search, Swords, Wrench, ShieldCheck } from 'lucide-react'
import { Pipe, type Pt } from '@/components/flow/primitives'

/*
 * How an underfit engagement runs, as a closed loop: scope against real traffic,
 * attack the system, build the control inside the client's stack, hand it over,
 * then come back and attack what we shipped.
 */

const W = 170
const H = 76
const Y = 40
const GAP = 30

const STAGES = [
  { n: '01', label: 'Scope', sub: 'against real traffic', Icon: Search },
  { n: '02', label: 'Attack', sub: 'find the failure mode', Icon: Swords },
  { n: '03', label: 'Build', sub: 'the control, in your stack', Icon: Wrench },
  { n: '04', label: 'Hand over', sub: 'your team operates it', Icon: ShieldCheck },
]

const x = (i: number) => 10 + i * (W + GAP)

export default function OperatingLoop() {
  const returnY = 156
  const firstC = x(0) + W / 2
  const lastC = x(3) + W / 2
  const back: Pt[] = [[lastC, Y + H], [lastC, returnY], [firstC, returnY], [firstC, Y + H + 2]]

  return (
    <svg viewBox="0 0 790 196" className="w-full" fill="none" role="img"
      aria-label="How an underfit engagement runs: scope against real traffic, attack the system, build the control in your stack, hand it over, then re-test what we shipped.">

      {STAGES.slice(0, -1).map((s, i) => (
        <Pipe key={`run-${s.n}`} state="lit" r={0}
          pts={[[x(i) + W, Y + H / 2], [x(i + 1), Y + H / 2]]} />
      ))}

      <Pipe pts={back} dashed />
      <text x={395} y={returnY + 24} textAnchor="middle" fontSize={10} fill="#9A9A9A"
        fontFamily="var(--font-mono)" letterSpacing={1.4}>
        WE COME BACK AND ATTACK WHAT WE SHIPPED
      </text>

      {STAGES.map((s, i) => (
        <g key={s.n}>
          <rect x={x(i)} y={Y} width={W} height={H} rx={3}
            fill="rgba(255,255,255,0.02)" stroke="#3A3A3A" strokeWidth={1} />
          <text x={x(i) + 14} y={Y + 21} fontSize={10} fill="#8A8A8A"
            fontFamily="var(--font-mono)" letterSpacing={1.2}>{s.n}</text>
          <s.Icon x={x(i) + W - 32} y={Y + 11} size={16} color="#9A9A9A" strokeWidth={1.7} />
          <text x={x(i) + 14} y={Y + 46} fontSize={11.5} fontWeight={600} fill="#EDEDED"
            fontFamily="var(--font-mono)">{s.label}</text>
          <text x={x(i) + 14} y={Y + 62} fontSize={10} fill="#9A9A9A"
            fontFamily="var(--font-mono)">{s.sub}</text>
        </g>
      ))}
    </svg>
  )
}
