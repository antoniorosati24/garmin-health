import type { AccessEvent, ChatMessage, ConsentMap, DataTypeId, PlanStep, RecipientId } from './types'

export const DEMO_DATE = 'Thursday, 21 January 2027'

export const user = {
  name: 'User',
  age: 34,
  programme: 'Rewards programme',
  employer: 'Employer programme',
}

export const metrics = [
  {
    id: 'hr',
    label: 'Heart rate',
    value: '58',
    unit: 'bpm',
    hint: 'Resting',
    trend: '−2 vs last week',
    tone: 'good' as const,
    color: '#ff3b4a',
    series: [62, 60, 61, 59, 60, 57, 58],
    about:
      'Resting heart rate is the overnight low from the watch. Today it sits in the usual range. This is a wellness reading, not a diagnosis.',
  },
  {
    id: 'hrv',
    label: 'HRV',
    value: '52',
    unit: 'ms',
    hint: 'Overnight',
    trend: '+6 ms this week',
    tone: 'good' as const,
    color: '#2ec4b6',
    series: [44, 46, 41, 48, 50, 49, 52],
    about:
      'Heart-rate variability rose after two longer nights. Higher HRV usually means recovery. The Family Doctor sees the weekly aggregate only if it is shared.',
  },
  {
    id: 'sleep',
    label: 'Sleep',
    value: '7h 24m',
    unit: '',
    hint: 'Last night',
    trend: 'Score 84',
    tone: 'good' as const,
    color: '#8b7cff',
    series: [6.4, 7.1, 6.8, 7.6, 6.2, 7.0, 7.4],
    about:
      'Sleep started at 23:18 with one waking. Deep sleep was 1h 32m. The raw night trace stays on the watch. The hub keeps the duration, score and stages summary.',
  },
  {
    id: 'battery',
    label: 'Body Battery',
    value: '81',
    unit: '',
    hint: 'This morning',
    trend: 'Charged overnight',
    tone: 'good' as const,
    color: '#1aa3e0',
    series: [62, 70, 58, 74, 68, 77, 81],
    about:
      'Body Battery estimates remaining energy. 81 this morning is a strong start. It is a Garmin wellness score, not a clinical measure.',
  },
  {
    id: 'stress',
    label: 'Stress',
    value: '24',
    unit: '',
    hint: 'Daily average',
    trend: 'Low',
    tone: 'good' as const,
    color: '#ff8a1f',
    series: [38, 32, 41, 29, 35, 27, 24],
    about:
      'Average stress was low. Yesterday afternoon peaked at 61 during a long meeting, then settled after the evening walk.',
  },
  {
    id: 'steps',
    label: 'Steps',
    value: '9,142',
    unit: '',
    hint: 'Today so far',
    trend: 'Goal 8,000',
    tone: 'good' as const,
    color: '#3ddc84',
    series: [7200, 9100, 6400, 11200, 8800, 10400, 9142],
    about:
      'Today’s step goal was passed before lunch. Step counts stay in the hub summary. Combined recovery scores are what the care briefing uses.',
  },
  {
    id: 'vo2',
    label: 'VO2 max',
    value: '47',
    unit: '',
    hint: 'Running',
    trend: 'Stable',
    tone: 'neutral' as const,
    color: '#5b8cff',
    scale: 47,
    scaleMax: 70,
    series: [46, 46, 46, 47, 47, 47, 47],
    about:
      'Estimated VO2 max is unchanged this month. Coach uses it to set easy-run pace. It is not shared with the insurer.',
  },
  {
    id: 'ready',
    label: 'Training readiness',
    value: '72',
    unit: '',
    hint: 'High',
    trend: 'Ready for quality',
    tone: 'good' as const,
    color: '#00c2a8',
    scale: 72,
    scaleMax: 100,
    series: [54, 61, 48, 66, 58, 70, 72],
    about:
      'Readiness is high because sleep, HRV and recovery time all improved. Coach suggests the tempo session on Saturday, not today.',
  },
]

export const insights = [
  {
    id: 'i1',
    kicker: 'Recovery',
    title: 'Last night did the work',
    body: 'Sleep ran 48 minutes longer than the weekly average, and overnight HRV is back above 50 ms. Today is a good day to keep the plan easy and let the recovery finish.',
  },
  {
    id: 'i2',
    kicker: 'Care',
    title: 'Follow-up is on Monday',
    body: 'The Family Doctor will see a wellness briefing: sleep, resting heart rate, HRV and the walks completed. The clinician decides what it means. The briefing is not a diagnosis.',
  },
  {
    id: 'i3',
    kicker: 'Coach',
    title: 'What held the week back',
    body: 'Two short nights on Tuesday and Friday cut training readiness below 55. The sessions themselves were fine. Sleep is the lever, not more intensity.',
  },
]

export const dayLabels = ['Fri', 'Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu']

export const sourcesCatalog = [
  {
    id: 'watch',
    name: 'Forerunner 965',
    kind: 'Garmin watch',
    group: 'garmin' as const,
    detail: 'Heart rate, HRV, sleep, Body Battery, stress, steps, VO2 max, training readiness.',
    processing: 'Raw optical and motion signals stay on the watch. The hub receives daily aggregates.',
  },
  {
    id: 'buds',
    name: 'Garmin earbuds',
    kind: 'Garmin audio',
    group: 'garmin' as const,
    detail: 'In-run heart rate backup and session audio cues from Coach.',
    processing: 'Session summaries only. No continuous audio is stored.',
  },
  {
    id: 'glasses',
    name: 'Garmin Smart Glasses',
    kind: 'Connected device',
    group: 'garmin' as const,
    detail: 'Hands-free pace, heart rate, fatigue alerts. YOUR BODY, IN SIGHT.',
    processing: 'Live values stay on the glasses. A fatigue event can be saved if allowed.',
  },
  {
    id: 'scale',
    name: 'Index S2',
    kind: 'Garmin scale',
    group: 'garmin' as const,
    detail: 'Weight and body composition, synced this morning.',
    processing: 'A morning reading, not a continuous stream.',
  },
  {
    id: 'apple',
    name: 'Apple Health',
    kind: 'EU Data Act import',
    group: 'external' as const,
    detail: 'Historical steps and workouts requested for import.',
    processing: 'Imported on request. It can be disconnected in one tap.',
  },
  {
    id: 'oura',
    name: 'Oura',
    kind: 'EU Data Act import',
    group: 'external' as const,
    detail: 'Optional sleep comparison from a ring already owned.',
    processing: 'Not connected. Nothing is pulled until import is chosen.',
  },
  {
    id: 'strava',
    name: 'Strava',
    kind: 'EU Data Act import',
    group: 'external' as const,
    detail: 'Outdoor runs and rides, used by Coach to see session load.',
    processing: 'Activity titles and duration. No social graph.',
  },
  {
    id: 'labs',
    name: 'Lab results',
    kind: 'Clinic import',
    group: 'external' as const,
    detail: 'December blood panel from the university hospital, uploaded by User.',
    processing: 'The file was chosen by User. Only the care team can see it, and only while consent is on.',
  },
]

export const clinicians = [
  {
    id: 'gp',
    name: 'Family Doctor',
    role: 'Family Doctor',
    place: 'Family practice',
    contact: true,
    next: 'Follow-up · Mon 25 Jan, 09:30',
  },
  {
    id: 'cardio',
    name: 'Cardiologist',
    role: 'Cardiologist',
    place: 'City hospital',
    contact: false,
    next: 'Review if the Family Doctor refers',
  },
  {
    id: 'physio',
    name: 'Physiotherapist',
    role: 'Physiotherapist',
    place: 'Rehab clinic',
    contact: false,
    next: 'Session · Thu 28 Jan, 18:00',
  },
  {
    id: 'nutrition',
    name: 'Nutritionist',
    role: 'Nutritionist',
    place: 'Online',
    contact: false,
    next: 'Check-in · Sat 23 Jan, 11:00',
  },
  {
    id: 'nurse',
    name: 'Nurse',
    role: 'Nurse',
    place: 'Care desk',
    contact: false,
    next: 'Messages within one working day',
  },
  {
    id: 'sports',
    name: 'Sports Medicine Specialist',
    role: 'Sports Medicine Specialist',
    place: 'Sports clinic',
    contact: false,
    next: 'Review if training load needs a sports consult',
  },
]

export const dataTypes: { id: DataTypeId; label: string; sharedAs: string }[] = [
  { id: 'heart', label: 'Heart rate', sharedAs: 'Daily resting value and flagged events' },
  { id: 'hrv', label: 'HRV', sharedAs: 'Weekly average, not the beat-to-beat trace' },
  { id: 'sleep', label: 'Sleep', sharedAs: 'Duration, score and stage summary' },
  { id: 'activity', label: 'Activity', sharedAs: 'Steps, active minutes, completed sessions' },
  { id: 'stress', label: 'Stress', sharedAs: 'Daily average' },
  { id: 'recovery', label: 'Body Battery', sharedAs: 'Morning score' },
  { id: 'training', label: 'Training', sharedAs: 'Readiness and VO2 max trend' },
  { id: 'labs', label: 'Lab results', sharedAs: 'The uploaded report' },
]

export const recipients: { id: RecipientId; name: string; purpose: string; sees: string }[] = [
  { id: 'gp', name: 'Family Doctor', purpose: 'Care follow-up', sees: 'Wellness briefing and the types ticked' },
  { id: 'cardio', name: 'Cardiologist', purpose: 'Specialist review', sees: 'Heart rate and HRV aggregates' },
  { id: 'physio', name: 'Physiotherapist', purpose: 'Rehabilitation', sees: 'Activity and training load' },
  { id: 'nutrition', name: 'Nutritionist', purpose: 'Nutrition plan', sees: 'Activity, sleep and weight trend' },
  { id: 'nurse', name: 'Nurse', purpose: 'Care desk', sees: 'Plan progress and messages' },
  { id: 'sports', name: 'Sports Medicine Specialist', purpose: 'Training consult', sees: 'Readiness, VO2 max and session load' },
  { id: 'insurer', name: 'Rewards insurer', purpose: 'Rewards programme', sees: 'Reward events only, never a premium input' },
  { id: 'research', name: 'Prevention research', purpose: 'Optional study', sees: 'Pseudonymous aggregates, if opted in' },
]

export const defaultConsents = (): ConsentMap => ({
  gp: { on: true, types: ['heart', 'hrv', 'sleep', 'activity', 'recovery', 'labs'], since: '12 Jan 2027' },
  cardio: { on: false, types: ['heart', 'hrv'], since: null },
  physio: { on: true, types: ['activity', 'training'], since: '14 Jan 2027' },
  nutrition: { on: true, types: ['activity', 'sleep'], since: '14 Jan 2027' },
  nurse: { on: true, types: ['activity'], since: '12 Jan 2027' },
  sports: { on: false, types: ['training'], since: null },
  insurer: { on: true, types: ['activity'], since: '8 Jan 2027' },
  research: { on: false, types: [], since: null },
})

export const defaultPlan: PlanStep[] = [
  {
    id: 'p1',
    title: 'Baseline review',
    detail: 'The Family Doctor read the first wellness briefing and confirmed the goals.',
    owner: 'Family Doctor',
    when: '12 Jan',
    done: true,
  },
  {
    id: 'p2',
    title: 'Share sleep and HRV summaries',
    detail: 'User chose which aggregates leave the watch. Raw signals stayed on the device.',
    owner: 'User',
    when: '12 Jan',
    done: true,
  },
  {
    id: 'p3',
    title: 'Evening walk, 20 minutes, five days',
    detail: 'Three of five walks done. Today’s walk is still open.',
    owner: 'User',
    when: 'This week',
    done: false,
  },
  {
    id: 'p4',
    title: 'Nutrition check-in',
    detail: 'The Nutritionist will review meal timing around morning runs.',
    owner: 'Nutritionist',
    when: 'Sat 23 Jan',
    done: false,
  },
  {
    id: 'p5',
    title: 'Follow-up with the Family Doctor',
    detail: 'Review the route together. Sharing can be changed before the visit.',
    owner: 'Family Doctor',
    when: 'Mon 25 Jan',
    done: false,
  },
  {
    id: 'p6',
    title: 'Physio session',
    detail: 'Ankle mobility after the long run block.',
    owner: 'Physiotherapist',
    when: 'Thu 28 Jan',
    done: false,
  },
]

export const defaultLog: AccessEvent[] = [
  {
    id: 'a1',
    at: '21 Jan, 07:42',
    who: 'Garmin Health hub',
    what: 'Built today’s summary from on-device aggregates',
    kind: 'view',
  },
  {
    id: 'a2',
    at: '20 Jan, 18:10',
    who: 'Family Doctor',
    what: 'Opened sleep and HRV weekly summary',
    kind: 'view',
  },
  {
    id: 'a3',
    at: '20 Jan, 09:04',
    who: 'Rewards insurer',
    what: 'Received reward event: weekly activity goal reached',
    kind: 'share',
  },
  {
    id: 'a4',
    at: '19 Jan, 21:16',
    who: 'Nutritionist',
    what: 'Viewed activity and sleep summary',
    kind: 'view',
  },
  {
    id: 'a5',
    at: '18 Jan, 08:30',
    who: 'User',
    what: 'Imported December lab report',
    kind: 'import',
  },
  {
    id: 'a6',
    at: '14 Jan, 16:02',
    who: 'User',
    what: 'Granted the Physiotherapist activity and training aggregates',
    kind: 'share',
  },
  {
    id: 'a7',
    at: '12 Jan, 11:20',
    who: 'User',
    what: 'Explicit GDPR art. 9 consent for care sharing with the Family Doctor',
    kind: 'share',
  },
]

export const defaultChat: ChatMessage[] = [
  {
    id: 'c1',
    from: 'coach',
    at: '07:10',
    text: 'Good morning. Readiness is 72. Sleep and HRV both recovered, so the easy 40 minutes on the plan is the right session today.',
  },
  {
    id: 'c2',
    from: 'coach',
    at: '07:10',
    text: 'What held last week back was not the workouts. Tuesday and Friday were short nights, and readiness fell under 55. Protect those two evenings and the rest of the plan holds.',
  },
]

export const weekPlan = [
  { day: 'Thu', title: 'Easy run', detail: '40 min · conversational', status: 'Today' },
  { day: 'Fri', title: 'Mobility', detail: '20 min · rehab cues', status: 'Planned' },
  { day: 'Sat', title: 'Tempo', detail: '3 × 8 min · only if readiness stays high', status: 'Planned' },
  { day: 'Sun', title: 'Long easy', detail: '70 min · fuel early', status: 'Planned' },
  { day: 'Mon', title: 'Rest', detail: 'Follow-up with the Family Doctor', status: 'Care' },
  { day: 'Tue', title: 'Strength', detail: '35 min · full body', status: 'Ultra' },
  { day: 'Wed', title: 'Easy + strides', detail: '45 min', status: 'Ultra' },
]

export const glassesFeatures = [
  {
    id: 'hud',
    title: 'Heads-up display',
    body: 'Live heart rate, pace, power and Body Battery sit in the lens so the wearer never looks down.',
  },
  {
    id: 'alerts',
    title: 'Fatigue and hydration',
    body: 'Cadence drop, rising heart rate or a long gap without a drink trigger a quiet lens alert. These are performance cues, not medical alarms.',
  },
  {
    id: 'nav',
    title: 'Turn-by-turn',
    body: 'Route arrows and distance to the next turn stay in the lower lens during a run or ride.',
  },
  {
    id: 'voice',
    title: 'AI voice coach',
    body: 'Open-ear speakers deliver Coach cues without blocking traffic or conversation.',
  },
  {
    id: 'camera',
    title: 'Form camera',
    body: 'A forward camera can capture a short form clip. Recording is optional and marked by an LED.',
  },
  {
    id: 'sensors',
    title: 'Temple sensors',
    body: 'Biometric sensors in the temples add heart-rate context when the watch fit is loose.',
  },
  {
    id: 'battery',
    title: 'Battery and solar',
    body: 'Multi-day battery with solar lens charging for long outdoor sessions.',
  },
  {
    id: 'sync',
    title: 'Hub sync',
    body: 'Sessions sync with the watch, earbuds and Garmin Health. Coach and Care read the same aggregates.',
  },
  {
    id: 'privacy',
    title: 'On-device privacy',
    body: 'Processing stays on the glasses. An LED lights when the camera is recording. Nothing is shared unless User allows it.',
  },
]

export const carePlan = {
  name: 'Garmin Health Care',
  price: '€29',
  period: '/month',
  benchmark: 'Benchmark: Serenis Medicina, an Italian telemedicine service from €24/month with unlimited consults and messaging, plus €5.',
  includes: [
    'Care team access with qualified professionals',
    'Single point of contact',
    'Shared care plan and follow-ups',
    'Pre-visit briefing for the doctor',
    'Messaging with the care desk',
  ],
}

export const coachPlans = [
  {
    id: 'free' as const,
    name: 'Free',
    price: '€0',
    period: '',
    summary: 'Tips and advice only.',
    features: ['Daily tips from sample recovery data', 'Suggested prompts', 'No detailed training analysis'],
  },
  {
    id: 'pro' as const,
    name: 'Pro',
    price: '€20',
    period: '/month',
    summary: 'Detailed training analysis with predicted performance based on results.',
    features: ['Everything in Free', 'Training load analysis', 'Predicted performance from recent results'],
  },
  {
    id: 'ultra' as const,
    name: 'Ultra',
    price: '€40',
    period: '/month',
    summary: 'Personalised training programmes built for User, connected to doctor feedback.',
    features: ['Everything in Pro', 'Personalised weekly programme', 'Plan adjusted with care-team feedback'],
  },
]

export const challenges = [
  {
    id: 'ch1',
    title: 'Five evening walks',
    detail: 'Matches the care plan. 400 points.',
    progress: '3 of 5',
    reward: 400,
  },
  {
    id: 'ch2',
    title: 'Sleep window',
    detail: 'In bed within 30 minutes of 23:00, four nights. 250 points.',
    progress: '2 of 4',
    reward: 250,
  },
  {
    id: 'ch3',
    title: 'Team steps, anonymous',
    detail: 'Employer group goal. The employer sees the group total only.',
    progress: '68%',
    reward: 150,
  },
]

export const perks = [
  { id: 'pk1', title: '€20 off a replacement band', cost: 800, partner: 'Device store credit, demo' },
  { id: 'pk2', title: 'Nutrition consult top-up', cost: 1200, partner: 'Rewards welfare' },
  { id: 'pk3', title: 'Physio session credit', cost: 1500, partner: 'Rehab clinic' },
]

export const patients = [
  {
    id: 'p1024',
    name: 'Patient #1024',
    age: 34,
    reason: 'Prevention follow-up',
    flag: 'Briefing ready',
    shared: true,
    last: 'Today, 07:42',
  },
  {
    id: 'p2048',
    name: 'Patient #2048',
    age: 61,
    reason: 'Post-rehab walking plan',
    flag: 'Missed two walks',
    shared: true,
    last: 'Yesterday',
  },
  {
    id: 'p3072',
    name: 'Patient #3072',
    age: 42,
    reason: 'Sleep and shift work',
    flag: 'Sharing paused',
    shared: false,
    last: 'Consent revoked 16 Jan',
  },
  {
    id: 'p4096',
    name: 'Patient #4096',
    age: 29,
    reason: 'Return to running',
    flag: 'Stable',
    shared: true,
    last: '19 Jan',
  },
]

export const principles = [
  {
    title: 'User starts every share',
    body: 'Nothing leaves the hub because a clinic, insurer or employer asked. User chooses the recipient.',
  },
  {
    title: 'Consent is granular',
    body: 'Each recipient and each data type has its own switch. One tap revokes it, and the feed stops.',
  },
  {
    title: 'Raw signals stay on the device',
    body: 'Optical, motion and location traces are processed on the watch. Recipients get aggregates or events.',
  },
  {
    title: 'EU data residency',
    body: 'Care and reward feeds for this concept are hosted in the EU. The access log records who opened what.',
  },
  {
    title: 'Explicit health-data consent',
    body: 'Sharing wellness data for care needs a clear GDPR Article 9 consent, separate from rewards or research.',
  },
  {
    title: 'The doctor decides',
    body: 'The AI briefing is a wellness summary. It is not a diagnosis, and it does not replace clinical judgement.',
  },
  {
    title: 'Rewards never set a premium',
    body: 'Joining, leaving or scoring badly does not change cover or price. The insurer sees reward events only.',
  },
  {
    title: 'Employers see the group',
    body: 'The employer receives anonymous participation KPIs. No manager can open heart rate or sleep.',
  },
  {
    title: 'Other data can be brought in',
    body: 'The EU Data Act lets User import Apple Health, Oura, Strava or lab results, and disconnect them again.',
  },
]

export const journey = [
  { id: 'j1', title: 'Ask for support', detail: 'Online, from Care' },
  { id: 'j2', title: 'Know who follows the plan', detail: 'One named role as contact' },
  { id: 'j3', title: 'Build a plan', detail: 'Shared steps' },
  { id: 'j4', title: 'Get support', detail: 'Care desk and visits' },
  { id: 'j5', title: 'Review the route', detail: 'Follow-ups' },
]
