import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Activity, Glasses, HeartPulse, MessageCircle, MoreHorizontal, Users } from 'lucide-react'
import { parseHash, tabFor, go } from './nav'
import { BriefingScreen, CareScreen } from './screens/Care'
import { CoachScreen } from './screens/Coach'
import { DoctorScreen, PatientScreen } from './screens/Doctor'
import { GlassesScreen } from './screens/Glasses'
import { LandingScreen } from './screens/Landing'
import { MoreScreen } from './screens/More'
import { PrivacyScreen } from './screens/Privacy'
import { RewardsScreen } from './screens/Rewards'
import { SourceScreen, SourcesScreen } from './screens/Sources'
import { MetricScreen, SummaryScreen } from './screens/Summary'
import { StoreProvider, useStore } from './state'
import { tourSteps } from './tour'
import type { Route, TabId } from './types'
import { ToastHost } from './ui'
import './App.css'

const tabs: { id: TabId; label: string; route: Route; icon: typeof HeartPulse }[] = [
  { id: 'summary', label: 'Summary', route: { name: 'summary' }, icon: HeartPulse },
  { id: 'sources', label: 'Sources', route: { name: 'sources' }, icon: Activity },
  { id: 'glasses', label: 'Glasses', route: { name: 'glasses' }, icon: Glasses },
  { id: 'care', label: 'Care', route: { name: 'care' }, icon: Users },
  { id: 'coach', label: 'Coach', route: { name: 'coach' }, icon: MessageCircle },
  { id: 'more', label: 'More', route: { name: 'more' }, icon: MoreHorizontal },
]

const sideLinks: { label: string; route: Route }[] = [
  { label: 'Summary', route: { name: 'summary' } },
  { label: 'Sources', route: { name: 'sources' } },
  { label: 'AI Glasses', route: { name: 'glasses' } },
  { label: 'Care', route: { name: 'care' } },
  { label: 'Coach', route: { name: 'coach' } },
  { label: 'Privacy', route: { name: 'privacy' } },
  { label: 'Rewards', route: { name: 'rewards' } },
  { label: 'Clinician', route: { name: 'doctor' } },
  { label: 'More', route: { name: 'more' } },
]

function useRoute() {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash))
  useEffect(() => {
    const onHash = () => setRoute(parseHash(window.location.hash))
    window.addEventListener('hashchange', onHash)
    if (!window.location.hash) window.location.hash = '#/intro'
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  return route
}

function Screen({ route }: { route: Route }) {
  switch (route.name) {
    case 'metric':
      return <MetricScreen id={route.id} />
    case 'sources':
      return <SourcesScreen />
    case 'source':
      return <SourceScreen id={route.id} />
    case 'glasses':
      return <GlassesScreen />
    case 'care':
      return <CareScreen />
    case 'briefing':
      return <BriefingScreen />
    case 'coach':
      return <CoachScreen />
    case 'privacy':
      return <PrivacyScreen />
    case 'rewards':
      return <RewardsScreen />
    case 'doctor':
      return <DoctorScreen />
    case 'patient':
      return <PatientScreen id={route.id} />
    case 'more':
      return <MoreScreen />
    default:
      return <SummaryScreen />
  }
}

function TourOverlay({ step, onStep, onClose }: { step: number; onStep: (next: number) => void; onClose: () => void }) {
  const current = tourSteps[step]
  useEffect(() => {
    go(current.route)
    const timer = window.setTimeout(() => {
      document.querySelector(current.target)?.scrollIntoView({ block: 'center', behavior: 'smooth' })
      document.querySelector(current.target)?.classList.add('tour-target')
    }, 180)
    return () => {
      window.clearTimeout(timer)
      document.querySelector(current.target)?.classList.remove('tour-target')
    }
  }, [current])

  return (
    <div className="tour-layer">
      <div className="tour-card">
        <p className="eyebrow">Demo tour · {step + 1}/{tourSteps.length}</p>
        <h2>{current.title}</h2>
        <p className="sub">{current.body}</p>
        <div className="btn-row" style={{ marginTop: 12 }}>
          <button className="btn ghost" type="button" onClick={onClose}>End tour</button>
          <button className="btn" type="button" onClick={() => (step === tourSteps.length - 1 ? onClose() : onStep(step + 1))}>
            {step === tourSteps.length - 1 ? 'Finish' : 'Next'}
          </button>
        </div>
      </div>
    </div>
  )
}

function Shell() {
  const route = useRoute()
  const { toasts } = useStore()
  const [tour, setTour] = useState<number | null>(null)
  const clinician = route.name === 'doctor' || route.name === 'patient'
  const active = tabFor(route)
  const routeKey = useMemo(() => JSON.stringify(route), [route])

  if (route.name === 'intro') {
    return (
      <div className="stage landing-stage">
        <LandingScreen onTour={() => setTour(0)} />
        {tour !== null ? <TourOverlay step={tour} onStep={setTour} onClose={() => setTour(null)} /> : null}
        <ToastHost items={toasts} />
      </div>
    )
  }

  return (
    <div className="stage app-stage">
      <aside className="side-nav" aria-label="Desktop">
        <button className="brand" type="button" onClick={() => go({ name: 'intro' })}>Garmin Health</button>
        {sideLinks.map((link) => (
          <button
            key={link.label}
            type="button"
            className={JSON.stringify(link.route) === JSON.stringify(route) || (link.route.name === 'summary' && route.name === 'metric') || (link.route.name === 'sources' && route.name === 'source') ? 'active' : ''}
            onClick={() => go(link.route)}
          >
            {link.label}
          </button>
        ))}
        <button className="btn secondary" type="button" onClick={() => setTour(0)}>Demo tour</button>
      </aside>
      <div className={`phone ${clinician ? 'doctor' : ''}`}>
        <div className="app-toolbar">
          <button className="btn ghost" type="button" onClick={() => go({ name: 'intro' })}>Intro</button>
          <button className="btn secondary" type="button" onClick={() => setTour(0)}>Demo tour</button>
        </div>
        {clinician ? (
          <div className="banner">
            <span>Clinician demo · Family Doctor</span>
            <button type="button" onClick={() => go({ name: 'summary' })}>Patient app</button>
          </div>
        ) : null}
        <AnimatePresence mode="wait">
          <motion.div
            key={routeKey}
            className="screen-wrap"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
          >
            <Screen route={route} />
          </motion.div>
        </AnimatePresence>
        {clinician ? null : (
          <nav className="nav" aria-label="Primary">
            {tabs.map((tab) => {
              const Icon = tab.icon
              return (
                <button
                  key={tab.id}
                  type="button"
                  className={active === tab.id ? 'active' : ''}
                  onClick={() => go(tab.route)}
                >
                  <Icon size={18} />
                  {tab.label}
                </button>
              )
            })}
          </nav>
        )}
      </div>
      {tour !== null ? <TourOverlay step={tour} onStep={setTour} onClose={() => setTour(null)} /> : null}
      <ToastHost items={toasts} />
    </div>
  )
}

export default function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  )
}
