/**
 * Hero background texture: faint architectural grid + a "packet-gate trace":
 * slow pulses crossing a vertical gate line, most passing through, a few
 * cleanly halting. Pure CSS, decorative only, frozen under reduced motion.
 */
const TRACKS = [
  { y: 18, speed: 7, delay: 0, halt: false },
  { y: 32, speed: 9, delay: 1.2, halt: true },
  { y: 46, speed: 8, delay: 2.6, halt: false },
  { y: 60, speed: 10, delay: 0.6, halt: false },
  { y: 74, speed: 7.5, delay: 3.4, halt: true },
  { y: 88, speed: 8.5, delay: 1.9, halt: false },
]

export default function BackgroundGrid() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="absolute inset-0 bg-schematic-grid" />

      {/* packet-gate trace, max ~10% opacity */}
      <div className="absolute inset-0 opacity-10">
        <style>{`
          @keyframes pg-pass { 0% { left: -4%; opacity: 0 } 8% { opacity: 1 } 92% { opacity: 1 } 100% { left: 104%; opacity: 0 } }
          @keyframes pg-halt { 0% { left: -4%; opacity: 0 } 8% { opacity: 1 } 46% { left: 49.5%; opacity: 1 } 50% { opacity: 0 } 100% { left: 49.5%; opacity: 0 } }
          .pg-dot { position: absolute; width: 3px; height: 3px; border-radius: 9999px; background: #fff; top: 0; }
          @media (prefers-reduced-motion: reduce) {
            .pg-dot-pass { left: 60%; animation: none; opacity: 1; }
            .pg-dot-halt { left: 49.5%; animation: none; opacity: 1; }
          }
        `}</style>
        {/* vertical gate line */}
        <div className="absolute left-1/2 top-0 bottom-0 w-px -translate-x-1/2 bg-white/10" />
        {TRACKS.map((t, i) => (
          <div key={i} className="absolute left-0 right-0 h-px bg-white/[0.06]" style={{ top: `${t.y}%` }}>
            <span
              className={`pg-dot ${t.halt ? 'pg-dot-halt' : 'pg-dot-pass'}`}
              style={{
                top: '-1px',
                animationName: t.halt ? 'pg-halt' : 'pg-pass',
                animationDuration: `${t.speed}s`,
                animationDelay: `${t.delay}s`,
                animationIterationCount: 'infinite',
                animationTimingFunction: 'linear',
              }}
            />
          </div>
        ))}
      </div>
    </div>
  )
}
