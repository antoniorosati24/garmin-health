import type { Route } from './types'

export const tourSteps: { route: Route; target: string; title: string; body: string }[] = [
  {
    route: { name: 'summary' },
    target: '[data-tour="summary-hero"]',
    title: 'One morning picture',
    body: 'Body Battery, sleep and HRV open the day. Every metric card is live sample data.',
  },
  {
    route: { name: 'sources' },
    target: '[data-tour="sources"]',
    title: 'Everything in one hub',
    body: 'Garmin devices and Data Act imports sit together. Sync or open a source to change its state.',
  },
  {
    route: { name: 'glasses' },
    target: '[data-tour="glasses-stage"]',
    title: 'AI Glasses',
    body: 'Rotate the model, open the exploded view, and switch the lens HUD between run, bike, alert and navigation.',
  },
  {
    route: { name: 'care' },
    target: '[data-tour="care-plan"]',
    title: 'Garmin Health Care',
    body: 'One care plan at €29/month: qualified professionals, one contact, shared plan, briefing and messaging.',
  },
  {
    route: { name: 'coach' },
    target: '[data-tour="coach-chat"]',
    title: 'Coach that answers',
    body: 'Ask anything. Free gives tips, Pro adds predicted performance, Ultra builds a programme with doctor feedback.',
  },
  {
    route: { name: 'privacy' },
    target: '[data-tour="privacy"]',
    title: 'User stays in charge',
    body: 'Each recipient and data type has a switch. Revoke stops the feed. Rewards never change a premium.',
  },
]
