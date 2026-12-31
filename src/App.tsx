import { useEffect, useState } from 'react'
import { Activity, HeartPulse, MessageCircle, MoreHorizontal, Users } from 'lucide-react'
import { parseHash, tabFor, go } from './nav'
import { BriefingScreen, CareScreen } from './screens/Care'
import { CoachScreen } from './screens/Coach'
import { DoctorScreen, PatientScreen } from './screens/Doctor'
import { MoreScreen } from './screens/More'
import { PrivacyScreen } from './screens/Privacy'
import { RewardsScreen } from './screens/Rewards'
import { GlassesScreen, SourceScreen, SourcesScreen } from './screens/Sources'
import { MetricScreen, SummaryScreen } from './screens/Summary'
import { StoreProvider } from './state'
import type { Route, TabId } from './types'
import './App.css'

const tabs: { id: TabId; label: string; route: Route; icon: typeof HeartPulse }[] = [
  { id: 'summary', label: 'Summary', route: { name: 'summary' }, icon: HeartPulse },
  { id: 'sources', label: 'Sources', route: { name: 'sources' }, icon: Activity },
  { id: 'care', label: 'Care', route: { name: 'care' }, icon: Users },
  { id: 'coach', label: 'Coach', route: { name: 'coach' }, icon: MessageCircle },
  { id: 'more', label: 'More', route: { name: 'more' }, icon: MoreHorizontal },
]

function useRoute() {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash))
  useEffect(() => {
    const onHash = () => setRoute(parseHash(window.location.hash))
    window.addEventListener('hashchange', onHash)
    if (!window.location.hash) window.location.hash = '#/summary'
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

function Shell() {
  const route = useRoute()
  const clinician = route.name === 'doctor' || route.name === 'patient'
  const active = tabFor(route)

  return (
    <div className="stage">
      <div className={`phone ${clinician ? 'doctor' : ''}`}>
        {clinician ? (
          <div className="banner">
            <span>Clinician demo · Dr. Marta Bellini</span>
            <button type="button" onClick={() => go({ name: 'summary' })}>Patient app</button>
          </div>
        ) : null}
        <Screen route={route} />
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
                  <Icon size={20} />
                  {tab.label}
                </button>
              )
            })}
          </nav>
        )}
      </div>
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
