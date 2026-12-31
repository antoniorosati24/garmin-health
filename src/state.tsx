import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { coachReply } from './coach'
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

const STORAGE_KEY = 'garmin-health-prototype-v3'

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
  careSubscribed: false,
  coachPlan: 'free',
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
    const base = initialState()
    return {
      ...base,
      ...parsed,
      consents: { ...base.consents, ...parsed.consents },
      chat: Array.isArray(parsed.chat) && parsed.chat.length ? parsed.chat : base.chat,
    }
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
  coachTyping: boolean
  setCareSubscribed: (on: boolean) => void
  setCoachPlan: (plan: AppState['coachPlan']) => void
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
  const [coachTyping, setCoachTyping] = useState(false)
  const replyTimer = useRef<number | null>(null)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state])

  useEffect(() => {
    return () => {
      if (replyTimer.current) window.clearTimeout(replyTimer.current)
    }
  }, [])

  const store = useMemo<Store>(() => {
    const push = (event: AccessEvent, patch: Partial<AppState>) => {
      setState((current) => ({ ...current, ...patch, accessLog: [event, ...current.accessLog] }))
    }

    return {
      state,
      coachTyping,
      gpSharing: state.consents.gp.on && state.explicitArt9,
      setCareSubscribed: (careSubscribed) => setState((current) => ({ ...current, careSubscribed })),
      setCoachPlan: (coachPlan) => setState((current) => ({ ...current, coachPlan })),
      requestSupport: (note) =>
        push(logEvent('User', 'Asked the care desk for online support', 'share'), {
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
              logEvent('User', on ? `Granted ${name} the selected data types` : `Revoked sharing with ${name}`, on ? 'share' : 'revoke'),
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
              logEvent('User', `${has ? 'Removed' : 'Added'} ${type} for ${id}`, has ? 'revoke' : 'share'),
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
            accessLog: [logEvent('User', 'Revoked every share in one tap', 'revoke'), ...current.accessLog],
          }
        }),
      setEmployerProgramme: (on) =>
        push(
          logEvent('User', on ? 'Joined the employer welfare programme' : 'Left the employer welfare programme', on ? 'share' : 'revoke'),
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
              'User',
              current.sources.find((source) => source.id === id)?.connected
                ? `Disconnected ${id}`
                : `Connected ${id} at User request`,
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
        const trimmed = text.trim()
        if (!trimmed || coachTyping) return
        const you: ChatMessage = { id: `y-${Date.now()}`, from: 'you', text: trimmed, at: 'Now' }
        setState((current) => ({ ...current, chat: [...current.chat, you] }))
        setCoachTyping(true)
        if (replyTimer.current) window.clearTimeout(replyTimer.current)
        replyTimer.current = window.setTimeout(() => {
          const reply: ChatMessage = {
            id: `c-${Date.now()}`,
            from: 'coach',
            at: 'Now',
            text: coachReply(trimmed, state.coachPlan),
          }
          setState((current) => ({ ...current, chat: [...current.chat, reply] }))
          setCoachTyping(false)
          replyTimer.current = null
        }, 850)
      },
      setDoctorNote: (patientId, note) =>
        setState((current) => ({ ...current, doctorNotes: { ...current.doctorNotes, [patientId]: note } })),
      resetDemo: () => {
        if (replyTimer.current) window.clearTimeout(replyTimer.current)
        replyTimer.current = null
        setCoachTyping(false)
        localStorage.removeItem(STORAGE_KEY)
        setState(initialState())
      },
    }
  }, [state, coachTyping])

  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>
}

export function useStore() {
  const store = useContext(StoreContext)
  if (!store) throw new Error('Store missing')
  return store
}
