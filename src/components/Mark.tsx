// An original sampled ridge surface, projected into an isometric mesh.
const rows = 28
const cols = 32
function point(i: number, j: number) {
  const x = (i / cols) * 2 - 1
  const y = (j / rows) * 2 - 1
  const ridge = Math.exp(-4 * (x * x + (y + 0.22 * Math.sin(3 * x)) ** 2))
  const z = ridge * (0.79 + 0.21 * Math.cos(6 * x - 4 * y))
  return [(x - y) * 64 + 140, (x + y) * 18 + 85 - z * 70]
    .map((n) => n.toFixed(1))
    .join(',')
}
export function Ridge({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      aria-hidden="true"
      viewBox="0 0 280 130"
      fill="none"
      stroke="currentColor"
      strokeWidth="0.8"
    >
      {Array.from({ length: rows + 1 }, (_, j) => (
        <polyline
          key={'r' + j}
          points={Array.from({ length: cols + 1 }, (_, i) => point(i, j)).join(
            ' ',
          )}
        />
      ))}
      {Array.from({ length: cols + 1 }, (_, i) => (
        <polyline
          key={'c' + i}
          points={Array.from({ length: rows + 1 }, (_, j) => point(i, j)).join(
            ' ',
          )}
        />
      ))}
    </svg>
  )
}
export function Monogram({ initials }: { initials: string }) {
  return (
    <span aria-hidden="true" className="monogram">
      {initials}
    </span>
  )
}
