import { metrics } from './data'
import type { CoachPlanId } from './types'

const metric = (id: string) => metrics.find((item) => item.id === id)

const sleep = metric('sleep')
const hrv = metric('hrv')
const battery = metric('battery')
const stress = metric('stress')
const hr = metric('hr')
const steps = metric('steps')
const vo2 = metric('vo2')
const ready = metric('ready')

function has(q: string, words: string[]) {
  return words.some((word) => q.includes(word))
}

export function coachReply(text: string, plan: CoachPlanId = 'free'): string {
  const q = text.toLowerCase().trim()

  if (!q) {
    return snapshotFallback()
  }

  if (has(q, ['hello', 'hi ', 'hi,', 'hey', 'good morning', 'good evening'])) {
    return `Hello. Readiness is ${ready?.value} and Body Battery is ${battery?.value}. Ask about today’s session, sleep, HRV, or Monday’s visit.`
  }

  if (has(q, ['thank', 'thanks', 'grazie'])) {
    return 'Anytime. I will keep using today’s sample numbers: sleep, HRV, Body Battery, and the care plan. Ask if you want the next session adjusted.'
  }

  if (has(q, ['sleep', 'slept', 'insomnia', 'night', 'bed'])) {
    return `Last night was ${sleep?.value} with a score of 84. Sleep started at 23:18 with one waking. Deep sleep was 1h 32m. Tuesday and Friday were the short nights that pulled readiness under 55. Keep tonight’s wind-down near 22:40.`
  }

  if (has(q, ['tired', 'fatigue', 'exhausted', 'drained', 'no energy', 'low energy'])) {
    return `Body Battery is ${battery?.value} this morning, so you are not empty. The tired feeling matches last week’s two short nights more than today’s load. Keep the easy 40 minutes conversational, finish the 20-minute evening walk, and protect sleep tonight.`
  }

  if (has(q, ['hrv', 'variability', 'recovery'])) {
    return `Overnight HRV is ${hrv?.value} ms, up 6 ms this week and back above 50 ms. That is a recovery signal, not a diagnosis. Combined with sleep ${sleep?.value}, it supports an easy day rather than extra intensity.`
  }

  if (has(q, ['body battery', 'battery', 'energy', 'charged'])) {
    return `Body Battery is ${battery?.value} after charging overnight. That is a strong start for the easy run. It will drop with the session and the evening walk, which is expected. It is a wellness score, not a clinical measure.`
  }

  if (has(q, ['stress', 'anxious', 'overwhelm', 'meeting'])) {
    return `Average stress today is ${stress?.value}, which is low. Yesterday afternoon peaked at 61 in a long meeting, then settled after the walk. If stress climbs again, a short walk beats adding training load.`
  }

  if (has(q, ['heart rate', 'heartrate', 'bpm', 'pulse', 'resting'])) {
    return `Resting heart rate is ${hr?.value} bpm, 2 bpm lower than last week and inside the usual range. This is a wellness reading from the watch, not a diagnosis. If you feel chest pain, faint, or unusually short of breath, contact the care desk.`
  }

  if (has(q, ['step', 'walk', 'walking'])) {
    return `User already has ${steps?.value} steps against an 8,000 goal. The care plan still asks for a 20-minute evening walk, and 3 of 5 walks are done. Easy walking helps recovery more than extra speed today.`
  }

  if (has(q, ['predict', 'performance', 'race', 'analysis', 'analyse', 'analyze'])) {
    if (plan === 'free') {
      return 'Free Coach gives tips only. Upgrade to Pro (€20/month) for detailed training analysis and predicted performance from recent results. Today’s tip: keep the session easy while readiness is 72.'
    }
    return `Pro analysis: readiness ${ready?.value}, VO2 max ${vo2?.value}, HRV ${hrv?.value} ms. Predicted easy-run pace stays conversational, around the recent easy sessions. A quality session is more likely to land well on Saturday if readiness stays above 65. This is a demo estimate, not a race result.`
  }

  if (has(q, ['vo2', 'fitness', 'aerobic'])) {
    if (plan === 'free') {
      return `VO2 max is ${vo2?.value} and stable. Free Coach can share that tip. Pro adds how it shapes predicted performance.`
    }
    return `Running VO2 max is ${vo2?.value} and stable this month. Pro uses it with readiness ${ready?.value} to keep easy-run pace conversational and to estimate that Saturday quality work is realistic if recovery holds.`
  }

  if (has(q, ['ready', 'readiness', 'training load', 'load', 'intensity', 'tempo', 'hard session'])) {
    if (plan === 'free') {
      return `Training readiness is ${ready?.value}. Free tip: keep today easy and leave harder work for later in the week.`
    }
    return `Training readiness is ${ready?.value}, marked high, because sleep, HRV, and recovery time all improved. Load from last week was limited by two short nights, not by the workouts. Saturday’s tempo stays on the plan only if readiness holds above 65. Today stays easy.`
  }

  if (has(q, ['today', 'what should i do', 'session', 'workout', 'run', 'train'])) {
    if (plan === 'ultra') {
      return `Ultra programme for today: easy 40-minute run at conversational pace, then the 20-minute care-plan walk. Readiness ${ready?.value} and Body Battery ${battery?.value} support that. The Family Doctor visit is Monday, so the programme stays aerobic until that feedback is in.`
    }
    if (plan === 'pro') {
      return `Today’s plan is an easy 40-minute run at conversational pace. Pro view: readiness ${ready?.value}, Body Battery ${battery?.value}, predicted session cost is moderate. Save quality work for Saturday if the numbers hold.`
    }
    return `Free tip: keep today easy. Readiness is ${ready?.value} and Body Battery is ${battery?.value}. A conversational session and the evening walk are enough. Upgrade to Pro for analysis, or Ultra for a personalised programme.`
  }

  if (has(q, ['week', 'plan', 'schedule', 'programme', 'program', 'friday', 'saturday', 'sunday', 'tuesday', 'wednesday'])) {
    if (plan === 'ultra') {
      return 'Ultra programme: easy run today, mobility Friday, tempo Saturday if readiness holds, long easy Sunday, rest Monday around the Family Doctor visit, strength Tuesday, easy + strides Wednesday. Doctor feedback can change Saturday or Sunday after the visit.'
    }
    if (plan === 'pro') {
      return 'Pro week view: easy run today, mobility Friday, tempo Saturday if readiness holds, long easy Sunday, rest Monday for the visit. Tuesday and Wednesday stay on the Ultra personalised programme.'
    }
    return 'Free Coach can share the outline: easy day today, protect sleep, keep the care-plan walk. Upgrade to Ultra for the personalised weekly programme, including Tuesday and Wednesday.'
  }

  if (has(q, ['monday', 'doctor', 'visit', 'follow-up', 'follow up', 'appointment', 'clinic', 'briefing'])) {
    if (plan === 'ultra') {
      return 'Ultra connects the programme to care feedback. The Family Doctor visit is Monday at 09:30. After that visit, the next sessions can be adjusted from the wellness briefing: sleep, resting heart rate, HRV, and completed walks. Questions to prepare: walking plan before physio, and whether short nights need a sleep review.'
    }
    return 'The follow-up with the Family Doctor is Monday at 09:30. The clinician sees only the wellness briefing that was allowed: sleep, resting heart rate, HRV, and completed walks. Ultra Coach can fold that feedback into the personalised programme.'
  }

  if (has(q, ['pain', 'hurt', 'injur', 'ankle', 'knee', 'sore', 'physio'])) {
    return 'I can keep today’s run easy or swap it for mobility. The Physiotherapist is on the care team for the ankle session on Thursday. I do not diagnose. If pain is sharp, swollen, or getting worse, message the care desk instead of training through it.'
  }

  if (has(q, ['food', 'eat', 'nutrition', 'meal', 'fuel', 'diet'])) {
    return 'Sunday’s long easy run is the session to fuel early. The Nutritionist check-in is Saturday and looks at meal timing around morning runs. For today, keep the easy run comfortable and drink normally. I do not prescribe a diet.'
  }

  if (has(q, ['glass', 'heads-up', 'hands-free', 'hud'])) {
    return 'Smart Glasses can show pace, heart rate, and a fatigue cue without looking down. A saved fatigue event follows the same consent rules as the watch. They do not change today’s easy-run advice.'
  }

  if (has(q, ['reward', 'points', 'challenge', 'insurer', 'premium cost'])) {
    return 'User has 2,480 sample points. The five evening walks challenge matches the care plan. Rewards never change cover or price, and the insurer only sees events such as a weekly activity goal, never HRV or sleep score.'
  }

  if (has(q, ['privacy', 'share', 'consent', 'gdpr', 'who sees'])) {
    return 'User starts every share. The Family Doctor can see the wellness briefing while consent is on. Raw watch traces stay on the device. A recipient can be revoked in one tap from Privacy.'
  }

  if (has(q, ['why', 'last week', 'held you back', 'hard'])) {
    return 'Last week was hard because of two short nights, not because the workouts were too big. Tuesday and Friday cut readiness under 55. Sleep is the lever. Protect those evenings and the rest of the plan holds.'
  }

  if (has(q, ['rest', 'recover', 'easy day', 'off day'])) {
    return `A true rest day is Monday, around the clinic visit. Today is an easy training day, not a full stop: readiness ${ready?.value}, Body Battery ${battery?.value}. Keep the run conversational and finish the walk.`
  }

  return snapshotFallback(text, plan)
}

function snapshotFallback(original?: string, plan: CoachPlanId = 'free') {
  const asked = original?.trim() ? ` User asked: “${original.trim()}”.` : ''
  const tier =
    plan === 'ultra'
      ? ' Ultra can turn this into a personalised programme that follows doctor feedback.'
      : plan === 'pro'
        ? ' Pro can add training analysis and a predicted session outcome.'
        : ' Free Coach stays with tips. Pro unlocks analysis; Ultra unlocks a personalised programme.'
  return `I can work from today’s sample data.${asked} Readiness ${ready?.value}, Body Battery ${battery?.value}, sleep ${sleep?.value}, HRV ${hrv?.value} ms, resting heart rate ${hr?.value} bpm, stress ${stress?.value}, steps ${steps?.value}. Keep the session easy and finish the evening walk.${tier}`
}
