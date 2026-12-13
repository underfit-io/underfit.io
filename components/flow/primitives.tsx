/*
 * Flat (2D) diagram primitives. Replaces the isometric set: in a plain 2D space
 * icons and arrows need no projection matrix, which is what produced the
 * malformed glyphs and stray arrow tails in the isometric version.
 */

export type Pt = [number, number]
export type PipeState = 'lit' | 'idle' | 'dead'

const HEAD = 7

const STROKE: Record<PipeState, { c: string; w: number }> = {
  lit: { c: '#F2F2F2', w: 1.75 },
  idle: { c: 'rgba(255,255,255,0.13)', w: 1.25 },
  dead: { c: '#1C1C1C', w: 1.25 },
}

/** Orthogonal polyline with rounded corners, shortened to leave room for the head. */
function pipePath(pts: Pt[], r: number, trimEnd: number): string {
  const p = pts.map(([x, y]) => [x, y] as Pt)
  if (p.length >= 2 && trimEnd > 0) {
    const [ax, ay] = p[p.length - 2]
    const [bx, by] = p[p.length - 1]
    const L = Math.hypot(bx - ax, by - ay) || 1
    p[p.length - 1] = [bx - ((bx - ax) / L) * trimEnd, by - ((by - ay) / L) * trimEnd]
  }

  let d = `M ${p[0][0]} ${p[0][1]}`
  for (let i = 1; i < p.length - 1; i++) {
    const [px, py] = p[i - 1]
    const [cx, cy] = p[i]
    const [nx, ny] = p[i + 1]
    const d1 = Math.hypot(cx - px, cy - py) || 1
    const d2 = Math.hypot(nx - cx, ny - cy) || 1
    const rr = Math.min(r, d1 / 2, d2 / 2)
    d += ` L ${cx + ((px - cx) / d1) * rr} ${cy + ((py - cy) / d1) * rr}`
    d += ` Q ${cx} ${cy} ${cx + ((nx - cx) / d2) * rr} ${cy + ((ny - cy) / d2) * rr}`
  }
  const last = p[p.length - 1]
  return `${d} L ${last[0]} ${last[1]}`
}

/** The full, untrimmed route, used to animate a packet along the pipe. */
export function routePath(pts: Pt[], r = 10): string {
  return pipePath(pts, r, 0)
}

export function Pipe({
  pts, state = 'idle', dashed = false, head = true, r = 10,
}: { pts: Pt[]; state?: PipeState; dashed?: boolean; head?: boolean; r?: number }) {
  const { c, w } = STROKE[state]
  const [ax, ay] = pts[pts.length - 2]
  const [bx, by] = pts[pts.length - 1]
  const L = Math.hypot(bx - ax, by - ay) || 1
  const ux = (bx - ax) / L
  const uy = (by - ay) / L

  return (
    <g>
      <path
        d={pipePath(pts, r, head ? HEAD - 1 : 0)}
        fill="none"
        stroke={c}
        strokeWidth={w}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={dashed || state === 'dead' ? '4 4' : undefined}
      />
      {head && (
        <polygon
          points={[
            `${bx},${by}`,
            `${bx - ux * HEAD - uy * (HEAD * 0.46)},${by - uy * HEAD + ux * (HEAD * 0.46)}`,
            `${bx - ux * HEAD + uy * (HEAD * 0.46)},${by - uy * HEAD - ux * (HEAD * 0.46)}`,
          ].join(' ')}
          fill={c}
        />
      )}
    </g>
  )
}

/** A brand glyph from components/brand/marks.ts, fitted into a size x size box. */
export function BrandMark({ d, x, y, size, fill }: { d: string; x: number; y: number; size: number; fill: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size / 24})`} aria-hidden="true">
      <path d={d} fill={fill} />
    </g>
  )
}
