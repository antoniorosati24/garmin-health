import { Component, lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { glassesFeatures } from '../data'
import type { ProjectedHotspot } from '../glasses/GlassesCanvas'
import { PhotoStory } from '../glasses/PhotoStory'
import { photoChapters } from '../glasses/photos'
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

export function GlassesScreen() {
  const { syncSource, syncingId, toast } = useStore()
  const [selected, setSelected] = useState('hud')
  const [autoRotate, setAutoRotate] = useState(true)
  const [mode, setMode] = useState<HudMode>('run')
  const [step, setStep] = useState(0)
  const [progress, setProgress] = useState(0)
  const [explore, setExplore] = useState(false)
  const [compact, setCompact] = useState(() => window.innerWidth < 980)
  const [hotspots, setHotspots] = useState<ProjectedHotspot[]>([])
  const [stageVisible, setStageVisible] = useState(true)
  const [modelReady, setModelReady] = useState(false)
  const scroller = useRef<HTMLDivElement>(null)
  const canvasPane = useRef<HTMLDivElement>(null)
  const can3d = useMemo(() => webglAvailable(), [])
  const feature = glassesFeatures.find((item) => item.id === selected) ?? glassesFeatures[0]
  const markReady = useCallback(() => setModelReady(true), [])
  const chapter = photoChapters[Math.min(step, photoChapters.length - 1)]
  const view = storyViews[0]

  useEffect(() => {
    const onResize = () => setCompact(window.innerWidth < 980)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  useEffect(() => {
    const node = canvasPane.current
    if (!node || !explore) return
    const observer = new IntersectionObserver(
      ([entry]) => setStageVisible(entry.isIntersecting && entry.intersectionRatio > 0.08),
      { threshold: [0, 0.08, 0.2] },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [explore])

  useEffect(() => {
    const el = scroller.current
    if (!el || explore) return
    let frame = 0
    const onScroll = () => {
      if (frame) return
      frame = window.requestAnimationFrame(() => {
        frame = 0
        const nodes = [...el.querySelectorAll<HTMLElement>('[data-story]')]
        const marker = el.scrollTop + el.clientHeight * 0.42
        const rootTop = el.getBoundingClientRect().top
        let next = 0
        nodes.forEach((node, index) => {
          const top = node.getBoundingClientRect().top - rootTop + el.scrollTop
          if (top <= marker) next = index
        })
        const current = nodes[next]
        const following = nodes[next + 1]
        let amount = 0
        if (current && following) {
          const start = current.getBoundingClientRect().top - rootTop + el.scrollTop
          const end = following.getBoundingClientRect().top - rootTop + el.scrollTop
          amount = Math.min(1, Math.max(0, (marker - start) / Math.max(1, end - start)))
        }
        setStep((value) => (value === next ? value : next))
        setProgress(amount)
      })
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => {
      el.removeEventListener('scroll', onScroll)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [explore])

  const fallback = (
    <div className="glasses-fallback">
      <p>3D view needs WebGL. The story panels and lens simulation still work.</p>
    </div>
  )

  const stage = can3d ? (
    <CanvasGuard fallback={fallback}>
      <Suspense fallback={<div className="glasses-fallback skeleton">Loading sport shield…</div>}>
        <GlassesCanvas
          view={view}
          explore
          autoRotate={autoRotate}
          selected={selected}
          compact={compact}
          active={stageVisible}
          onProject={() => undefined}
          onHotspots={setHotspots}
          onReady={markReady}
        />
      </Suspense>
    </CanvasGuard>
  ) : fallback

  const openExplore = () => {
    setExplore(true)
    setModelReady(false)
    scroller.current?.scrollTo({ top: 0 })
  }

  return (
    <div className="screen glasses-screen" ref={scroller}>
      {!explore ? (
        <section className="product-story">
          <div className={`story-shell photo-shell${chapter.bleed ? ' is-bleed' : ''}`} data-tour="glasses-stage">
            <PhotoStory step={step} progress={progress} compact={compact} />
            <div className="story-copy-pane">
              <div className="story-copy" key={chapter.id}>
                {chapter.id === 'hero' ? <span className="soon-badge">Coming soon</span> : <p className="eyebrow">{chapter.kicker}</p>}
                <h1>{chapter.title}</h1>
                <p>{chapter.body}</p>
              </div>
            </div>
          </div>
          <div className="story-track" aria-hidden="true">
            {photoChapters.map((item) => (
              <div className="story-spacer" data-story={item.id} key={item.id} />
            ))}
            <div className="story-spacer story-spacer-end" aria-hidden="true" />
          </div>
        </section>
      ) : (
        <section className="explore-stage" data-tour="glasses-stage">
          <div className="explore-copy">
            <span className="soon-badge">Coming soon</span>
            <h1>Explore freely</h1>
            <p>Drag to orbit, pinch or scroll to zoom, and tap a hotspot.</p>
          </div>
          <div className="story-canvas-pane explore-canvas is-explore" ref={canvasPane}>
            {stage}
            {modelReady ? null : <div className="glasses-fallback skeleton model-loader">Loading sport shield…</div>}
            {hotspots.filter((spot) => spot.visible).map((spot) => (
              <button
                key={spot.id}
                type="button"
                className={`hotspot ${selected === spot.id ? 'on' : ''}`}
                style={{ left: spot.x, top: spot.y }}
                onClick={() => setSelected(spot.id)}
                aria-label={glassesFeatures.find((item) => item.id === spot.id)?.title ?? spot.id}
              />
            ))}
          </div>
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
