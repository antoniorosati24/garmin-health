import { sourcesCatalog } from '../data'
import { go } from '../nav'
import { useStore } from '../state'
import { BackTitle, FooterNote, LinkRow, Section, Toggle } from '../ui'

export function SourcesScreen() {
  const { state, syncSource, syncingId } = useStore()
  const garmin = sourcesCatalog.filter((source) => source.group === 'garmin')
  const external = sourcesCatalog.filter((source) => source.group === 'external')

  return (
    <div className="screen" data-tour="sources">
      <div className="topbar">
        <div>
          <p className="eyebrow">Connected sources</p>
          <h1>Everything in one hub</h1>
          <p className="sub">Garmin devices, plus data you choose to bring in under the EU Data Act.</p>
        </div>
      </div>

      <Section title="Garmin" />
      <div className="stack">
        {garmin.map((source) => {
          const live = state.sources.find((item) => item.id === source.id)
          return (
            <LinkRow
              key={source.id}
              title={source.name}
              detail={`${source.kind} · ${live?.lastSync ?? 'Unknown'}`}
              badge={<span className={`badge ${live?.connected ? 'good' : 'off'}`}>{live?.connected ? 'Synced' : 'Off'}</span>}
              onClick={() => go(source.id === 'glasses' ? { name: 'glasses' } : { name: 'source', id: source.id })}
            />
          )
        })}
      </div>
      <button className="btn secondary block" style={{ marginTop: 10 }} type="button" onClick={() => syncSource('watch')} disabled={syncingId === 'watch'}>
        {syncingId === 'watch' ? 'Syncing watch…' : 'Sync watch now'}
      </button>

      <Section title="Brought in by you" />
      <div className="stack">
        {external.map((source) => {
          const live = state.sources.find((item) => item.id === source.id)
          return (
            <LinkRow
              key={source.id}
              title={source.name}
              detail={`${source.kind} · ${live?.lastSync ?? 'Unknown'}`}
              badge={<span className={`badge ${live?.connected ? 'good' : 'off'}`}>{live?.connected ? 'Imported' : 'Available'}</span>}
              onClick={() => go({ name: 'source', id: source.id })}
            />
          )
        })}
      </div>

      <p className="note blue" style={{ marginTop: 14 }}>
        The EU Data Act lets you access device data and ask for it to be shared with a service you choose. Importing a source does not share it with a doctor or an insurer.
      </p>
      <FooterNote />
    </div>
  )
}

function SyncButton({ id }: { id: string }) {
  const { syncSource, syncingId } = useStore()
  return (
    <button className="btn secondary block" type="button" onClick={() => syncSource(id)} disabled={syncingId === id}>
      {syncingId === id ? 'Syncing…' : 'Sync now'}
    </button>
  )
}

export function SourceScreen({ id }: { id: string }) {
  const { state, toggleSource } = useStore()
  const source = sourcesCatalog.find((item) => item.id === id) ?? sourcesCatalog[0]
  const live = state.sources.find((item) => item.id === source.id)

  return (
    <div className="screen">
      <BackTitle title={source.name} subtitle={source.kind} back={{ name: 'sources' }} />
      <section className="card stack">
        <div className="price">
          <div>
            <h3>{live?.connected ? 'Connected' : 'Not connected'}</h3>
            <p className="small">Last sync · {live?.lastSync}</p>
          </div>
          <Toggle on={Boolean(live?.connected)} label={`Connect ${source.name}`} onChange={() => toggleSource(source.id)} />
        </div>
        <p className="sub">{source.detail}</p>
        <SyncButton id={source.id} />
      </section>
      <Section title="What leaves the device" />
      <article className="card">
        <p className="sub" style={{ marginTop: 0 }}>{source.processing}</p>
      </article>
      {source.id === 'glasses' ? (
        <button className="btn block" style={{ marginTop: 12 }} type="button" onClick={() => go({ name: 'glasses' })}>
          Open hands-free dashboard
        </button>
      ) : null}
      <FooterNote />
    </div>
  )
}

export function GlassesScreen() {
  const { state } = useStore()
  const live = state.sources.find((item) => item.id === 'glasses')

  return (
    <div className="screen">
      <BackTitle title="Smart Glasses" subtitle="YOUR BODY, IN SIGHT" back={{ name: 'sources' }} />
      <section className="hud">
        <div className="price">
          <div>
            <p className="eyebrow">Hands-free</p>
            <h2 style={{ color: 'white' }}>Morning run</h2>
          </div>
          <span className="badge dark">{live?.connected ? 'Live' : 'Offline'}</span>
        </div>
        <div className="hud-grid">
          <div className="hud-metric"><span>Pace</span><strong>5:42</strong></div>
          <div className="hud-metric"><span>Heart rate</span><strong>148</strong></div>
          <div className="hud-metric"><span>Distance</span><strong>4.2 km</strong></div>
          <div className="hud-metric"><span>Body Battery</span><strong>64</strong></div>
        </div>
        <div className="alert">
          Fatigue alert · cadence dropped for 90 seconds and heart rate stayed high. Ease the pace for two minutes. This is a performance cue, not a medical alarm.
        </div>
      </section>
      <Section title="Why it sits in Health" />
      <article className="card">
        <p className="sub" style={{ marginTop: 0 }}>
          The glasses are a connected device on the same hub. Athletes, coaches and people who need their hands free see pace, heart rate and fatigue without looking down. Saved events follow the same consent rules as the watch.
        </p>
      </article>
      <FooterNote />
    </div>
  )
}
