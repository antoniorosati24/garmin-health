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
  Toast,
} from './types'

const STORAGE_KEY = 'garmin-health-prototype-v4'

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
  followUpBooked: false,
  introSeen: false,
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
  bookFollowUp: () => void
  syncSource: (id: string) => void
  markIntroSeen: () => void
  toast: (text: string) => void
  toasts: Toast[]
  syncingId: string | null
  gpSharing: boolean
}

function haptic() {
  try {
    navigator.vibrate?.(12)
  } catch {
    /* ignore */
  }
}

const StoreContext = createContext<Store | null>(null)

function logEvent(who: string, what: string, kind: AccessEvent['kind']): AccessEvent {
  return { id: `${Date.now()}-${Math.random().toString(16).slice(2)}`, at: stamp(), who, what, kind }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => loadState())
  const [coachTyping, setCoachTyping] = useState(false)
  const [toasts, setToasts] = useState<Toast[]>([])
  const [syncingId, setSyncingId] = useState<string | null>(null)
  const replyTimer = useRef<number | null>(null)

  const toast = (text: string) => {
    const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`
    setToasts((current) => [...current.slice(-2), { id, text }])
    window.setTimeout(() => setToasts((current) => current.filter((item) => item.id !== id)), 2600)
  }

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
      toasts,
      syncingId,
      gpSharing: state.consents.gp.on && state.explicitArt9,
      toast,
      markIntroSeen: () => setState((current) => ({ ...current, introSeen: true })),
      setCareSubscribed: (careSubscribed) => {
        haptic()
        setState((current) => ({ ...current, careSubscribed }))
        toast(careSubscribed ? 'Garmin Health Care is active in this demo' : 'Garmin Health Care preview closed')
      },
      setCoachPlan: (coachPlan) => {
        haptic()
        setState((current) => ({ ...current, coachPlan }))
        toast(`Coach ${coachPlan === 'free' ? 'Free' : coachPlan === 'pro' ? 'Pro' : 'Ultra'} selected`)
      },
      bookFollowUp: () => {
        haptic()
        setState((current) => ({ ...current, followUpBooked: true }))
        toast('Follow-up held for Monday 25 Jan, 09:30')
      },
      requestSupport: (note) => {
        haptic()
        push(logEvent('User', 'Asked the care desk for online support', 'share'), {
          supportOpen: true,
          supportNote: note,
        })
        toast('Care desk received the request')
      },
      toggleStep: (id) => {
        haptic()
        setState((current) => ({
          ...current,
          plan: current.plan.map((step: PlanStep) => (step.id === id ? { ...step, done: !step.done } : step)),
        }))
      },
      setConsent: (id, on) => {
        haptic()
        const recipient = recipients.find((item) => item.id === id)
        const name = recipient?.name ?? id
        toast(on ? `Sharing with ${name} is on` : `Sharing with ${name} is off`)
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
      revokeAll: () => {
        haptic()
        toast('Every share revoked')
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
        })
      },
      setEmployerProgramme: (on) =>
        push(
          logEvent('User', on ? 'Joined the employer welfare programme' : 'Left the employer welfare programme', on ? 'share' : 'revoke'),
          { employerProgramme: on },
        ),
      syncSource: (id) => {
        haptic()
        setSyncingId(id)
        toast('Syncing source…')
        window.setTimeout(() => {
          setState((current) => ({
            ...current,
            sources: current.sources.map((source) =>
              source.id === id ? { ...source, connected: true, lastSync: 'Just now' } : source,
            ),
          }))
          setSyncingId(null)
          toast('Source synced')
        }, 900)
      },
      toggleSource: (id) => {
        haptic()
        toast('Source connection updated')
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
        }))
      },
      joinChallenge: (id) => {
        haptic()
        setState((current) => ({
          ...current,
          joinedChallenges: current.joinedChallenges.includes(id)
            ? current.joinedChallenges
            : [...current.joinedChallenges, id],
        }))
        toast('Challenge joined')
      },
      redeem: (id, cost) => {
        haptic()
        setState((current) => {
          if (current.points < cost || current.redeemed.includes(id)) return current
          toast('Perk redeemed in this demo')
          return { ...current, points: current.points - cost, redeemed: [...current.redeemed, id] }
        })
      },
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
        setSyncingId(null)
        localStorage.removeItem(STORAGE_KEY)
        setState(initialState())
        toast('Demo reset')
      },
    }
  }, [state, coachTyping, toasts, syncingId])

  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>
}

export function useStore() {
  const store = useContext(StoreContext)
  if (!store) throw new Error('Store missing')
  return store
}
