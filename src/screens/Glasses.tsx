import { Component, lazy, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { glassesFeatures } from '../data'
import type { ProjectedCallout } from '../glasses/GlassesCanvas'
import { storyViews } from '../glasses/story'
import { useStore } from '../state'
import { FooterNote } from '../ui'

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

function Callouts({ items, width, height }: { items: ProjectedCallout[]; width: number; height: number }) {
  if (!width || !height) return null
  return (
    <svg className="callout-layer" viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
      {items.filter((item) => item.visible).map((item) => {
        const labelX = item.side === 'left' ? 18 : width - 18
        const sameSide = items.filter((entry) => entry.visible && entry.side === item.side)
        const order = sameSide.findIndex((entry) => entry.label === item.label)
        const labelY = 28 + order * 58
        const elbowX = item.side === 'left' ? Math.min(item.x - 18, width * 0.28) : Math.max(item.x + 18, width * 0.72)
        return (
          <g key={item.label}>
            <polyline points={`${labelX},${labelY} ${elbowX},${labelY} ${item.x},${item.y}`} />
            <circle cx={item.x} cy={item.y} r="3.2" />
          </g>
        )
      })}
    </svg>
  )
}

function LiveHud() {
  const [tick, setTick] = useState(0)
  useEffect(() => {
    const id = window.setInterval(() => setTick((value) => value + 1), 800)
    return () => window.clearInterval(id)
  }, [])
  return (
    <div className="lens-hud-overlay" aria-hidden="true">
      <span>HR {146 + (tick % 5)}</span>
      <span>5:{40 + (tick % 7)} /km</span>
      <span>BB {62 + (tick % 3)}</span>
    </div>
  )
}

export function GlassesScreen() {
  const { syncSource, syncingId, toast } = useStore()
  const [selected, setSelected] = useState('hud')
  const [autoRotate, setAutoRotate] = useState(true)
  const [mode, setMode] = useState<HudMode>('run')
  const [step, setStep] = useState(0)
  const [explore, setExplore] = useState(false)
  const [compact, setCompact] = useState(() => window.innerWidth < 980)
  const [projected, setProjected] = useState<ProjectedCallout[]>([])
  const [pane, setPane] = useState({ width: 0, height: 0 })
  const scroller = useRef<HTMLDivElement>(null)
  const canvasPane = useRef<HTMLDivElement>(null)
  const can3d = useMemo(() => webglAvailable(), [])
  const feature = glassesFeatures.find((item) => item.id === selected) ?? glassesFeatures[0]
  const view = storyViews[Math.min(step, storyViews.length - 1)]

  useEffect(() => {
    const onResize = () => setCompact(window.innerWidth < 980)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  useEffect(() => {
    const node = canvasPane.current
    if (!node) return
    const update = () => setPane({ width: node.clientWidth, height: node.clientHeight })
    update()
    const observer = new ResizeObserver(update)
    observer.observe(node)
    return () => observer.disconnect()
  }, [explore])

  useEffect(() => {
    const el = scroller.current
    if (!el || explore) return
    const onScroll = () => {
      const nodes = [...el.querySelectorAll<HTMLElement>('[data-story]')]
      const marker = el.scrollTop + el.clientHeight * 0.42
      const rootTop = el.getBoundingClientRect().top
      let next = 0
      nodes.forEach((node, index) => {
        const top = node.getBoundingClientRect().top - rootTop + el.scrollTop
        if (top <= marker) next = index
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
        <GlassesCanvas
          view={view}
          explore={explore}
          autoRotate={autoRotate}
          selected={selected}
          onSelect={setSelected}
          compact={compact}
          onProject={setProjected}
        />
      </Suspense>
    </CanvasGuard>
  ) : fallback

  const openExplore = () => {
    setExplore(true)
    setProjected([])
    scroller.current?.scrollTo({ top: 0 })
    toast('Explore freely')
  }

  return (
    <div className="screen glasses-screen" ref={scroller}>
      {!explore ? (
        <section className="product-story">
          <div className="story-shell" data-tour="glasses-stage">
            <div className="story-canvas-pane" ref={canvasPane}>
              {stage}
              <Callouts items={projected} width={pane.width} height={pane.height} />
              <div className="callout-labels">
                {projected.filter((item) => item.visible).map((item, _index, list) => {
                  const sameSide = list.filter((entry) => entry.side === item.side)
                  const order = sameSide.findIndex((entry) => entry.label === item.label)
                  const top = 16 + order * 58
                  return (
                    <div className={`callout-label ${item.side}`} key={item.label} style={{ top: `${Math.min(pane.height - 64, top)}px` }}>
                      <strong>{item.label}</strong>
                      <span>{item.detail}</span>
                    </div>
                  )
                })}
              </div>
              {view.hud ? <LiveHud /> : null}
              <p className="story-progress">{String(step + 1).padStart(2, '0')} / {String(storyViews.length).padStart(2, '0')}</p>
            </div>
            <div className="story-copy-pane">
              <AnimatePresence mode="wait">
                <motion.div
                  key={view.id}
                  className="story-copy"
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.35 }}
                >
                  {view.id === 'hero' ? <span className="soon-badge">Coming soon</span> : <p className="eyebrow">{view.kicker}</p>}
                  <h1>{view.title}</h1>
                  <p>{view.body}</p>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
          <div className="story-track" aria-hidden="true">
            {storyViews.map((item) => (
              <div className="story-spacer" data-story={item.id} key={item.id} />
            ))}
          </div>
        </section>
      ) : (
        <section className="explore-stage" data-tour="glasses-stage">
          <div className="explore-copy">
            <span className="soon-badge">Coming soon</span>
            <h1>Explore freely</h1>
            <p>Drag to orbit, pinch or scroll to zoom, and tap a hotspot.</p>
          </div>
          <div className="story-canvas-pane explore-canvas" ref={canvasPane}>{stage}</div>
          <article className="explore-feature">
            <h2>{feature.title}</h2>
            <p>{feature.body}</p>
          </article>
        </section>
      )}

      <div className="glasses-actions">
        <button className="btn" type="button" onClick={() => (explore ? setExplore(false) : openExplore())}>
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

      <section className="product-block">
        <p className="eyebrow">See through the lens</p>
        <h2>The session, in view.</h2>
        <p className="product-lead">Switch the HUD the way a wearer would during a run, a ride, a fatigue cue or a turn.</p>
        <div className="chips" style={{ margin: '18px 0 14px' }}>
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
      </section>

      <section className="product-block">
        <p className="eyebrow">Highlights</p>
        <h2>Built around the lens.</h2>
        <div className="highlight-grid">
          {glassesFeatures.map((item) => (
            <button
              key={item.id}
              className={`highlight-tile ${selected === item.id ? 'current' : ''}`}
              type="button"
              onClick={() => {
                setSelected(item.id)
                toast(item.title)
              }}
            >
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </button>
          ))}
        </div>
      </section>

      <section className="product-block specs-block">
        <p className="eyebrow">Tech specs</p>
        <h2>Concept hardware.</h2>
        <dl className="spec-list">
          <div><dt>Display</dt><dd>Micro-LED waveguide HUD in the sport shield</dd></div>
          <div><dt>Lens</dt><dd>Iridescent photochromic shield with anti-fog and impact layers</dd></div>
          <div><dt>Power</dt><dd>Temple battery with solar charging layer</dd></div>
          <div><dt>Audio</dt><dd>Open-ear speaker grilles in both temples</dd></div>
          <div><dt>Sensors</dt><dd>Temple windows for heart-rate context</dd></div>
          <div><dt>Camera</dt><dd>Bridge camera with a visible privacy LED</dd></div>
          <div><dt>Privacy</dt><dd>On-device processing. Share only if User allows it.</dd></div>
        </dl>
      </section>

      <section className="coming-soon-close">
        <span className="soon-badge">Coming soon</span>
        <h2>Garmin AI Glasses</h2>
        <p>A student concept for the Garmin Health hub. Not available to buy.</p>
        <button className="btn" type="button" onClick={() => toast('We’ll keep this concept on the demo hub.')}>
          Keep me posted
        </button>
      </section>

      <FooterNote />
    </div>
  )
}
