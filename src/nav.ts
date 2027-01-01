import type { Route, TabId } from './types'

export function parseHash(hash: string): Route {
  const path = hash.replace(/^#/, '') || '/intro'
  const parts = path.split('/').filter(Boolean)
  const [head, id] = parts

  if (head === 'intro' || head === '') return { name: 'intro' }
  if (head === 'metric' && id) return { name: 'metric', id }
  if (head === 'source' && id) return { name: 'source', id }
  if (head === 'patient' && id) return { name: 'patient', id }
  if (head === 'glasses') return { name: 'glasses' }
  if (head === 'briefing') return { name: 'briefing' }
  if (head === 'sources') return { name: 'sources' }
  if (head === 'care') return { name: 'care' }
  if (head === 'coach') return { name: 'coach' }
  if (head === 'privacy') return { name: 'privacy' }
  if (head === 'rewards') return { name: 'rewards' }
  if (head === 'doctor') return { name: 'doctor' }
  if (head === 'more') return { name: 'more' }
  if (head === 'summary') return { name: 'summary' }
  return { name: 'intro' }
}

export function href(route: Route): string {
  switch (route.name) {
    case 'metric':
      return `#/metric/${route.id}`
    case 'source':
      return `#/source/${route.id}`
    case 'patient':
      return `#/patient/${route.id}`
    case 'intro':
      return '#/intro'
    case 'summary':
      return '#/summary'
    default:
      return `#/${route.name}`
  }
}

export function tabFor(route: Route): TabId {
  if (route.name === 'summary' || route.name === 'metric') return 'summary'
  if (route.name === 'sources' || route.name === 'source') return 'sources'
  if (route.name === 'glasses') return 'glasses'
  if (route.name === 'care' || route.name === 'briefing') return 'care'
  if (route.name === 'coach') return 'coach'
  return 'more'
}

export function go(route: Route) {
  window.location.hash = href(route)
}
