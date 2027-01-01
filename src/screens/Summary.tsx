import { dayLabels, DEMO_DATE, insights, metrics, user } from '../data'
import { ChevronLeft } from 'lucide-react'
import { Bars, Ring, ScaleBar, Sparkline } from '../charts'
import { go } from '../nav'
import { useStore } from '../state'
import { FooterNote, LinkRow, Section, UserAvatar } from '../ui'

export function SummaryScreen() {
  const { state, gpSharing } = useStore()
  const battery = metrics.find((metric) => metric.id === 'battery')

  return (
    <div className="screen">
      <div className="topbar">
        <div>
          <p className="eyebrow">Garmin Health</p>
          <h1>Good morning, {user.name}</h1>
          <p className="sub">{DEMO_DATE} · Sample data</p>
        </div>
        <UserAvatar onClick={() => go({ name: 'more' })} />
      </div>

      <section className="hero" data-tour="summary-hero">
        <div>
          <p className="eyebrow">Your data, finally understood</p>
          <h1>Ready for an easy day</h1>
          <p className="sub">Sleep and HRV recovered overnight. The care plan still asks for a 20-minute walk.</p>
        </div>
        <Ring value={battery ? Number(battery.value) : 0} label="Body Battery" color={battery?.color} />
      </section>

      <Section title="Pinned" />
      <div className="grid-2">
        {metrics.map((metric) => (
          <button
            key={metric.id}
            className="metric"
            type="button"
            style={{ ['--metric' as string]: metric.color }}
            onClick={() => go({ name: 'metric', id: metric.id })}
          >
            <span className="label">{metric.label}</span>
            <span className="value">
              {metric.value}
              {metric.unit ? <small>{metric.unit}</small> : null}
            </span>
            <Sparkline values={metric.series} color={metric.color} />
            {'scale' in metric && metric.scale ? <ScaleBar value={metric.scale} max={metric.scaleMax} /> : null}
            <span className="hint">{metric.trend}</span>
          </button>
        ))}
      </div>

      <Section title="Understood" />
      <div className="stack">
        {insights.map((insight) => (
          <article className="insight" key={insight.id}>
            <p className="kicker">{insight.kicker}</p>
            <h3>{insight.title}</h3>
            <p>{insight.body}</p>
          </article>
        ))}
      </div>

      <Section title="Connected today" />
      <div className="stack">
        <LinkRow
          title="Care follow-up"
          detail={gpSharing ? 'Family Doctor · Monday 25 Jan, 09:30' : 'Sharing with the Family Doctor is off'}
          badge={<span className="badge">{state.careSubscribed ? 'Care' : 'Hub'}</span>}
          onClick={() => go({ name: 'care' })}
        />
        <LinkRow
          title="Coach"
          detail="Easy 40 minutes · readiness 72"
          onClick={() => go({ name: 'coach' })}
        />
        <LinkRow
          title="Smart Glasses"
          detail="Connected · hands-free dashboard"
          badge={<span className="badge good">Live</span>}
          onClick={() => go({ name: 'glasses' })}
        />
      </div>
      <FooterNote />
    </div>
  )
}

export function MetricScreen({ id }: { id: string }) {
  const metric = metrics.find((item) => item.id === id) ?? metrics[0]
  const useBars = metric.id === 'steps' || metric.id === 'sleep'

  return (
    <div className="screen">
      <div className="topbar">
        <button className="back" type="button" onClick={() => go({ name: 'summary' })} aria-label="Back">
          <ChevronLeft size={20} />
        </button>
        <div style={{ flex: 1 }}>
          <p className="eyebrow">{metric.hint}</p>
          <h1>{metric.label}</h1>
        </div>
      </div>
      <section className="card metric-hero" style={{ ['--metric' as string]: metric.color }}>
        <p className="value" style={{ fontSize: 42, fontWeight: 700, letterSpacing: '-0.04em' }}>
          {metric.value}
          {metric.unit ? <small style={{ fontSize: 16, marginLeft: 6, color: 'var(--muted)' }}>{metric.unit}</small> : null}
        </p>
        <p className="sub">{metric.trend}</p>
        <div className="chart-block">
          {useBars ? <Bars values={metric.series} color={metric.color} /> : <Sparkline values={metric.series} color={metric.color} height={132} />}
        </div>
        {'scale' in metric && metric.scale ? <ScaleBar value={metric.scale} max={metric.scaleMax} /> : null}
        <div className="day-axis">
          {dayLabels.map((day) => (
            <span className="small" key={day}>
              {day}
            </span>
          ))}
        </div>
      </section>
      <Section title="In plain language" />
      <article className="card">
        <p className="sub" style={{ marginTop: 0 }}>{metric.about}</p>
      </article>
      <p className="note blue" style={{ marginTop: 12 }}>
        Raw signals stay on the device. This screen shows the aggregate the hub is allowed to keep.
      </p>
      <FooterNote />
    </div>
  )
}
