import { Component, lazy, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { glassesFeatures } from '../data'
import { storyViews } from '../glasses/story'
import { useStore } from '../state'
import { FooterNote, Section } from '../ui'

const GlassesCanvas = lazy(() => import('../glasses/GlassesCanvas'))

type HudMode = 'run' | 'bike' | 'alert' | 'nav'

function webglAvailable() {
  try {
    const canvas = document.createElement('canvas')
    return Boolean(canvas.getContext('webgl') || canvas.getContext('webgl2'))
  } catch {
    return false
  }
}

class CanvasGuard extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

function HudSim({ mode }: { mode: HudMode }) {
  const [tick, setTick] = useState(0)
  useEffect(() => {
    const id = window.setInterval(() => setTick((value) => value + 1), 900)
    return () => window.clearInterval(id)
  }, [])

  const hr = 142 + (tick % 7)
  const pace = mode === 'bike' ? `${28 + (tick % 3)}.4 km/h` : `5:${40 + (tick % 8)}`
  const title = mode === 'run' ? 'Run' : mode === 'bike' ? 'Bike' : mode === 'alert' ? 'Health alert' : 'Navigation'

  return (
    <div className={`lens-sim mode-${mode}`}>
      <div className="lens-scene" aria-hidden="true">
        <div className="lens-sky" />
        <div className="lens-road" />
        <div className="lens-lane" />
      </div>
      <div className="lens-hud">
        <p className="eyebrow">{title}</p>
        <div className="lens-row">
          <div><span>Heart rate</span><strong>{hr}</strong></div>
          <div><span>{mode === 'bike' ? 'Speed' : 'Pace'}</span><strong>{pace}</strong></div>
          <div><span>{mode === 'bike' ? 'Power' : 'Body Battery'}</span><strong>{mode === 'bike' ? 214 : 64}</strong></div>
        </div>
        {mode === 'alert' ? <p className="lens-alert">Fatigue cue · cadence dropped. Ease for two minutes.</p> : null}
        {mode === 'nav' ? <p className="lens-alert">In 180 m · keep right onto the river path.</p> : null}
        {mode === 'run' || mode === 'bike' ? <p className="lens-alert soft">Hydration check in 12 min · open-ear coach ready.</p> : null}
      </div>
    </div>
  )
}

function Callouts({ step }: { step: number }) {
  const view = storyViews[step]
  return (
    <svg className="callout-layer" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      {view.callouts.map((callout) => (
        <g key={callout.label}>
          <line x1={callout.x + 8} y1={callout.y + 4} x2={callout.tx} y2={callout.ty} />
          <circle cx={callout.tx} cy={callout.ty} r="0.8" />
        </g>
      ))}
    </svg>
  )
}

export function GlassesScreen() {
  const { state, syncSource, syncingId, toast } = useStore()
  const live = state.sources.find((item) => item.id === 'glasses')
  const [selected, setSelected] = useState('hud')
  const [autoRotate, setAutoRotate] = useState(true)
  const [mode, setMode] = useState<HudMode>('run')
  const [step, setStep] = useState(0)
  const [explore, setExplore] = useState(false)
  const scroller = useRef<HTMLDivElement>(null)
  const can3d = useMemo(() => webglAvailable(), [])
  const feature = glassesFeatures.find((item) => item.id === selected) ?? glassesFeatures[0]
  const view = storyViews[Math.min(step, storyViews.length - 1)]

  useEffect(() => {
    const el = scroller.current
    if (!el || explore) return
    const onScroll = () => {
      const nodes = [...el.querySelectorAll<HTMLElement>('[data-story]')]
      const mid = el.scrollTop + el.clientHeight * 0.38
      let next = 0
      nodes.forEach((node, index) => {
        if (node.offsetTop <= mid) next = index
      })
      setStep(next)
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => el.removeEventListener('scroll', onScroll)
  }, [explore])

  const fallback = (
    <div className="glasses-fallback">
      <p>3D view needs WebGL. The story panels and lens simulation still work.</p>
    </div>
  )

  const stage = can3d ? (
    <CanvasGuard fallback={fallback}>
      <Suspense fallback={<div className="glasses-fallback skeleton">Loading glasses…</div>}>
        <GlassesCanvas view={view} explore={explore} autoRotate={autoRotate} selected={selected} onSelect={setSelected} />
      </Suspense>
    </CanvasGuard>
  ) : fallback

  return (
    <div className="screen glasses-screen" ref={scroller}>
      <div className="topbar">
        <div>
          <p className="eyebrow">AI Glasses</p>
          <h1>Your body, in sight</h1>
          <p className="sub">Scroll the story. The model stays pinned and the camera moves with each chapter.</p>
        </div>
        <span className={`badge ${live?.connected ? 'good' : 'off'}`}>{live?.connected ? 'Live' : 'Offline'}</span>
      </div>

      {!explore ? (
        <>
          <section className="story-pin" data-tour="glasses-stage">
            {stage}
            <Callouts step={step} />
            <div className="callout-labels">
              {view.callouts.map((callout) => (
                <div className="callout-label" key={callout.label} style={{ left: `${callout.x}%`, top: `${callout.y}%` }}>
                  <strong>{callout.label}</strong>
                  <span>{callout.detail}</span>
                </div>
              ))}
            </div>
            <p className="story-progress">{view.kicker}</p>
            {view.hud ? (
              <div className="lens-hud-overlay" aria-hidden="true">
                <span>HR 148</span>
                <span>5:42 /km</span>
                <span>BB 64</span>
              </div>
            ) : null}
          </section>

          {storyViews.map((item) => (
            <article className="story-step" data-story={item.id} key={item.id}>
              <p className="eyebrow">{item.kicker}</p>
              <h2>{item.title}</h2>
              <p className="sub">{item.body}</p>
            </article>
          ))}
        </>
      ) : (
        <section className="glasses-stage" data-tour="glasses-stage">
          {stage}
        </section>
      )}

      <div className="btn-row" style={{ marginTop: 10 }}>
        <button className={`btn ${explore ? '' : 'secondary'}`} type="button" onClick={() => setExplore((value) => !value)}>
          {explore ? 'Back to story' : 'Explore freely'}
        </button>
        {explore ? (
          <button className="btn secondary" type="button" onClick={() => setAutoRotate((value) => !value)}>
            {autoRotate ? 'Stop rotation' : 'Auto-rotate'}
          </button>
        ) : null}
        <button className="btn secondary" type="button" onClick={() => syncSource('glasses')} disabled={syncingId === 'glasses'}>
          {syncingId === 'glasses' ? 'Syncing…' : 'Sync glasses'}
        </button>
      </div>

      {explore ? (
        <>
          <Section title={feature.title} />
          <article className="card">
            <p className="sub" style={{ marginTop: 0 }}>{feature.body}</p>
          </article>
        </>
      ) : null}

      <Section title="See through the lenses" />
      <div className="chips" style={{ marginBottom: 10 }}>
        {([
          ['run', 'Run'],
          ['bike', 'Bike'],
          ['alert', 'Health alert'],
          ['nav', 'Navigation'],
        ] as const).map(([id, label]) => (
          <button key={id} className={`chip ${mode === id ? 'on' : ''}`} type="button" onClick={() => { setMode(id); toast(`${label} HUD mode`) }}>
            {label}
          </button>
        ))}
      </div>
      <HudSim mode={mode} />

      <Section title="Feature cards" />
      <div className="grid-2">
        {glassesFeatures.map((item) => (
          <button key={item.id} className={`card feature-card ${selected === item.id ? 'current' : ''}`} type="button" onClick={() => setSelected(item.id)}>
            <h3>{item.title}</h3>
            <p className="small">{item.body}</p>
          </button>
        ))}
      </div>

      <Section title="How the glasses feed the hub" />
      <article className="card">
        <p className="sub" style={{ marginTop: 0 }}>
          During a session the lenses show live metrics. After the session, aggregates sync to Garmin Health. Coach reads readiness and load. Care sees only what User allowed. Raw camera clips stay on the device unless a share is explicit.
        </p>
      </article>
      <FooterNote />
    </div>
  )
}
