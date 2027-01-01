type ChartProps = {
  values: number[]
  color?: string
  height?: number
  fill?: boolean
}

export function Sparkline({ values, color = '#007cc3', height = 36, fill = true }: ChartProps) {
  const width = 120
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || 1
  const points = values.map((value, index) => {
    const x = (index / (values.length - 1)) * width
    const y = height - 4 - ((value - min) / span) * (height - 8)
    return [x, y] as const
  })
  const line = points.map(([x, y], index) => `${index === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')
  const area = `${line} L${width} ${height} L0 ${height} Z`

  return (
    <svg className="spark" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" width="100%" height={height} aria-hidden="true">
      {fill ? <path d={area} fill={color} opacity="0.18" /> : null}
      <path className="spark-line" d={line} fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function Bars({ values, color = '#007cc3' }: { values: number[]; color?: string }) {
  const max = Math.max(...values) || 1
  return (
    <div className="bars" aria-hidden="true">
      {values.map((value, index) => (
        <span key={index} style={{ height: `${Math.max(12, (value / max) * 100)}%`, background: color }} />
      ))}
    </div>
  )
}

export function Ring({ value, label, color = '#1aa3e0' }: { value: number; label: string; color?: string }) {
  const radius = 34
  const circ = 2 * Math.PI * radius
  const offset = circ - (Math.min(100, Math.max(0, value)) / 100) * circ
  return (
    <div className="ring">
      <svg viewBox="0 0 84 84" width="84" height="84" aria-hidden="true">
        <circle cx="42" cy="42" r={radius} fill="none" stroke="#2a2a2a" strokeWidth="8" />
        <circle
          cx="42"
          cy="42"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          className="ring-value"
          transform="rotate(-90 42 42)"
        />
      </svg>
      <div>
        <strong>{value}</strong>
        <span>{label}</span>
      </div>
    </div>
  )
}

export function ScaleBar({ value, max = 100 }: { value: number; max?: number }) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100))
  return (
    <div className="scale" aria-hidden="true">
      <i style={{ left: `${pct}%` }} />
    </div>
  )
}
