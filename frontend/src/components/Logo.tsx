export const Logo = () => (
  <span className="logo"><CrossMark /><span>farmacia<b>ai</b></span></span>
)

export const CrossMark = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="crossmark"><path d="M8.5 2h7v6.5h6.5v7h-6.5V22h-7v-6.5H2v-7h6.5z" /></svg>
)

/** The LED cross of Italian pharmacies: bright while the pharmacy is open, dim when it is closed. */
export function NeonCross({ open }: { open: boolean }) {
  const cross = (inset: number) => {
    const arm = 68 - inset * 2
    const a = 100 - arm / 2
    const b = 100 + arm / 2
    const s = inset
    const e = 200 - inset
    return `M${a} ${s}H${b}V${a}H${e}V${b}H${b}V${e}H${a}V${b}H${s}V${a}H${a}Z`
  }
  return (
    <svg viewBox="-6 -6 212 212" aria-hidden="true" className="neon" data-open={open}>
      {[0, 7, 14, 21, 28].map((inset, i) => <path key={inset} d={cross(inset)} style={{ animationDelay: `${(4 - i) * 0.28}s` }} />)}
    </svg>
  )
}
