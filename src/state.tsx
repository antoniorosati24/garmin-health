import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  defaultChat,
  defaultConsents,
  defaultLog,
  defaultPlan,
  recipients,
  sourcesCatalog,
} from './data'
import type {
  AccessEvent,
  AppState,
  ChatMessage,
  DataTypeId,
  PlanStep,
  RecipientId,
  SourceState,
} from './types'

const STORAGE_KEY = 'garmin-health-prototype-v1'

const defaultSources = (): SourceState[] =>
  sourcesCatalog.map((source) => ({
    id: source.id,
    connected: source.id !== 'oura',
    lastSync:
      source.id === 'oura'
        ? 'Not connected'
        : source.id === 'glasses'
          ? 'Live'
          : source.id === 'watch'
            ? '2 min ago'
            : source.id === 'labs'
              ? '18 Jan'
              : 'Today',
  }))

export const initialState = (): AppState => ({
  tier: 'free',
  coachPremium: false,
  supportOpen: false,
  supportNote: '',
  plan: defaultPlan,
  consents: defaultConsents(),
  employerProgramme: true,
  accessLog: defaultLog,
  sources: defaultSources(),
  points: 2480,
  joinedChallenges: ['ch1'],
  redeemed: [],
  chat: defaultChat,
  doctorNotes: {},
  explicitArt9: true,
})

function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return initialState()
    const parsed = JSON.parse(raw) as AppState
    return { ...initialState(), ...parsed }
  } catch {
    return initialState()
  }
}

function stamp(): string {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date())
}

type Store = {
  state: AppState
  setTier: (tier: AppState['tier']) => void
  setCoachPremium: (on: boolean) => void
  requestSupport: (note: string) => void
  toggleStep: (id: string) => void
  setConsent: (id: RecipientId, on: boolean) => void
  toggleType: (id: RecipientId, type: DataTypeId) => void
  revokeAll: () => void
  setEmployerProgramme: (on: boolean) => void
  toggleSource: (id: string) => void
  joinChallenge: (id: string) => void
  redeem: (id: string, cost: number) => void
  sendChat: (text: string) => void
  setDoctorNote: (patientId: string, note: string) => void
  resetDemo: () => void
  gpSharing: boolean
}

const StoreContext = createContext<Store | null>(null)

function logEvent(who: string, what: string, kind: AccessEvent['kind']): AccessEvent {
  return { id: `${Date.now()}-${Math.random().toString(16).slice(2)}`, at: stamp(), who, what, kind }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => loadState())

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state])

  const store = useMemo<Store>(() => {
    const push = (event: AccessEvent, patch: Partial<AppState>) => {
      setState((current) => ({ ...current, ...patch, accessLog: [event, ...current.accessLog] }))
    }

    return {
      state,
      gpSharing: state.consents.gp.on && state.explicitArt9,
      setTier: (tier) => setState((current) => ({ ...current, tier })),
      setCoachPremium: (coachPremium) => setState((current) => ({ ...current, coachPremium })),
      requestSupport: (note) =>
        push(logEvent('You', 'Asked the care desk for online support', 'share'), {
          supportOpen: true,
          supportNote: note,
        }),
      toggleStep: (id) =>
        setState((current) => ({
          ...current,
          plan: current.plan.map((step: PlanStep) => (step.id === id ? { ...step, done: !step.done } : step)),
        })),
      setConsent: (id, on) => {
        const recipient = recipients.find((item) => item.id === id)
        const name = recipient?.name ?? id
        setState((current) => {
          const previous = current.consents[id]
          const types = on && previous.types.length === 0 ? (['activity'] as DataTypeId[]) : previous.types
          return {
            ...current,
            explicitArt9: id === 'gp' && on ? true : current.explicitArt9,
            consents: {
              ...current.consents,
              [id]: { on, types: on ? types : previous.types, since: on ? 'Today' : null },
            },
            accessLog: [
              logEvent('You', on ? `Granted ${name} the selected data types` : `Revoked sharing with ${name}`, on ? 'share' : 'revoke'),
              ...current.accessLog,
            ],
          }
        })
      },
      toggleType: (id, type) =>
        setState((current) => {
          const previous = current.consents[id]
          const has = previous.types.includes(type)
          const types = has ? previous.types.filter((item) => item !== type) : [...previous.types, type]
          return {
            ...current,
            consents: { ...current.consents, [id]: { ...previous, types } },
            accessLog: [
              logEvent('You', `${has ? 'Removed' : 'Added'} ${type} for ${id}`, has ? 'revoke' : 'share'),
              ...current.accessLog,
            ],
          }
        }),
      revokeAll: () =>
        setState((current) => {
          const consents = { ...current.consents }
          for (const key of Object.keys(consents) as RecipientId[]) {
            consents[key] = { ...consents[key], on: false, since: null }
          }
          return {
            ...current,
            consents,
            explicitArt9: false,
            accessLog: [logEvent('You', 'Revoked every share in one tap', 'revoke'), ...current.accessLog],
          }
        }),
      setEmployerProgramme: (on) =>
        push(
          logEvent('You', on ? 'Joined the employer welfare programme' : 'Left the employer welfare programme', on ? 'share' : 'revoke'),
          { employerProgramme: on },
        ),
      toggleSource: (id) =>
        setState((current) => ({
          ...current,
          sources: current.sources.map((source) =>
            source.id === id
              ? {
                  ...source,
                  connected: !source.connected,
                  lastSync: source.connected ? 'Disconnected' : 'Just now',
                }
              : source,
          ),
          accessLog: [
            logEvent(
              'You',
              current.sources.find((source) => source.id === id)?.connected
                ? `Disconnected ${id}`
                : `Connected ${id} at your request`,
              current.sources.find((source) => source.id === id)?.connected ? 'revoke' : 'import',
            ),
            ...current.accessLog,
          ],
        })),
      joinChallenge: (id) =>
        setState((current) => ({
          ...current,
          joinedChallenges: current.joinedChallenges.includes(id)
            ? current.joinedChallenges
            : [...current.joinedChallenges, id],
        })),
      redeem: (id, cost) =>
        setState((current) => {
          if (current.points < cost || current.redeemed.includes(id)) return current
          return { ...current, points: current.points - cost, redeemed: [...current.redeemed, id] }
        }),
      sendChat: (text) => {
        const you: ChatMessage = { id: `y-${Date.now()}`, from: 'you', text, at: 'Now' }
        const reply: ChatMessage = {
          id: `c-${Date.now()}`,
          from: 'coach',
          at: 'Now',
          text: coachReply(text),
        }
        setState((current) => ({ ...current, chat: [...current.chat, you, reply] }))
      },
      setDoctorNote: (patientId, note) =>
        setState((current) => ({ ...current, doctorNotes: { ...current.doctorNotes, [patientId]: note } })),
      resetDemo: () => {
        localStorage.removeItem(STORAGE_KEY)
        setState(initialState())
      },
    }
  }, [state])

  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>
}

function coachReply(text: string): string {
  const q = text.toLowerCase()
  if (q.includes('sleep') || q.includes('tired')) {
    return 'Your last two short nights are the constraint. Keep tonight’s wind-down at 22:40, and I will hold Saturday’s tempo only if readiness stays above 65.'
  }
  if (q.includes('pain') || q.includes('ankle') || q.includes('hurt')) {
    return 'I can adjust the run, and Luca Moretti is on your care team for the ankle. I do not diagnose. If pain is sharp or swelling, message the care desk rather than training through it.'
  }
  if (q.includes('doctor') || q.includes('visit')) {
    return 'Your follow-up with Dr. Bellini is Monday at 09:30. She will see the wellness briefing you allowed. I can list the questions you want to ask her.'
  }
  if (q.includes('plan') || q.includes('week')) {
    return 'This week: easy run today, mobility Friday, tempo Saturday if readiness holds, long easy Sunday, rest on Monday for the visit. Tuesday and Wednesday stay on the premium plan.'
  }
  return 'Noted. Based on today’s readiness of 72, keep the session easy and finish the evening walk from your care plan. Ask me about sleep, the weekly plan, or Monday’s visit.'
}

export function useStore() {
  const store = useContext(StoreContext)
  if (!store) throw new Error('Store missing')
  return store
}
