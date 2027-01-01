export type TabId = 'summary' | 'sources' | 'glasses' | 'care' | 'coach' | 'more'

export type Route =
  | { name: 'intro' }
  | { name: 'summary' }
  | { name: 'metric'; id: string }
  | { name: 'sources' }
  | { name: 'source'; id: string }
  | { name: 'glasses' }
  | { name: 'care' }
  | { name: 'briefing' }
  | { name: 'coach' }
  | { name: 'privacy' }
  | { name: 'rewards' }
  | { name: 'doctor' }
  | { name: 'patient'; id: string }
  | { name: 'more' }

export type DataTypeId =
  | 'heart'
  | 'hrv'
  | 'sleep'
  | 'activity'
  | 'stress'
  | 'recovery'
  | 'training'
  | 'labs'

export type RecipientId =
  | 'gp'
  | 'cardio'
  | 'physio'
  | 'nutrition'
  | 'nurse'
  | 'sports'
  | 'insurer'
  | 'research'

export type ConsentMap = Record<RecipientId, { on: boolean; types: DataTypeId[]; since: string | null }>

export type AccessEvent = {
  id: string
  at: string
  who: string
  what: string
  kind: 'view' | 'share' | 'revoke' | 'import'
}

export type PlanStep = {
  id: string
  title: string
  detail: string
  owner: string
  when: string
  done: boolean
}

export type ChatMessage = {
  id: string
  from: 'coach' | 'you'
  text: string
  at: string
}

export type SourceState = {
  id: string
  connected: boolean
  lastSync: string
}

export type CoachPlanId = 'free' | 'pro' | 'ultra'

export type AppState = {
  careSubscribed: boolean
  coachPlan: CoachPlanId
  supportOpen: boolean
  supportNote: string
  plan: PlanStep[]
  consents: ConsentMap
  employerProgramme: boolean
  accessLog: AccessEvent[]
  sources: SourceState[]
  points: number
  joinedChallenges: string[]
  redeemed: string[]
  chat: ChatMessage[]
  doctorNotes: Record<string, string>
  explicitArt9: boolean
  followUpBooked: boolean
  introSeen: boolean
}

export type Toast = {
  id: string
  text: string
}
