import { useState } from 'react'
import { weekPlan } from '../data'
import { useStore } from '../state'
import { FooterNote, Section } from '../ui'

const prompts = ['Why was last week hard?', 'What should I do today?', 'I feel tired', 'Help me prepare for Monday']

export function CoachScreen() {
  const { state, sendChat, setCoachPremium } = useStore()
  const [draft, setDraft] = useState('')

  return (
    <div className="screen">
      <div className="topbar">
        <div>
          <p className="eyebrow">Garmin Coach</p>
          <h1>GARMIN KNOWS YOU</h1>
          <p className="sub">It reads your training, spots what holds you back, and tells you what to do next.</p>
        </div>
      </div>

      <div className="chat">
        {state.chat.map((message) => (
          <div className={`bubble ${message.from}`} key={message.id}>
            {message.text}
          </div>
        ))}
      </div>

      <div className="chips" style={{ marginBottom: 10 }}>
        {prompts.map((prompt) => (
          <button className="chip" type="button" key={prompt} onClick={() => sendChat(prompt)}>
            {prompt}
          </button>
        ))}
      </div>

      <form
        className="composer"
        onSubmit={(event) => {
          event.preventDefault()
          if (!draft.trim()) return
          sendChat(draft.trim())
          setDraft('')
        }}
      >
        <input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Ask Coach" aria-label="Ask Coach" />
        <button className="btn" type="submit">Send</button>
      </form>

      <Section title="This week" />
      <div className="stack">
        {weekPlan.map((session) => {
          const locked = session.status === 'Premium' && !state.coachPremium
          return (
            <article className="row" key={session.day}>
              <div className="grow">
                <h3>{session.day} · {locked ? 'Full plan session' : session.title}</h3>
                <p className="small">{locked ? 'Available with Coach Premium' : session.detail}</p>
              </div>
              <span className={`badge ${locked ? 'off' : session.status === 'Today' ? '' : 'good'}`}>{locked ? 'Premium' : session.status}</span>
            </article>
          )
        })}
      </div>

      <Section title="Free and Premium" />
      <section className="card">
        <h3>{state.coachPremium ? 'Coach Premium is on' : 'Basic coach is free'}</h3>
        <p className="sub">
          Free covers today’s suggestion and the next few sessions. Premium adds the full weekly plan, advanced load analytics, and a 1-to-1 human coach on top of the AI.
        </p>
        <button className="btn block" style={{ marginTop: 12 }} type="button" onClick={() => setCoachPremium(!state.coachPremium)}>
          {state.coachPremium ? 'Return to free coach' : 'Preview Premium'}
        </button>
        {state.coachPremium ? (
          <p className="note good" style={{ marginTop: 12 }}>
            Human coach · Marta Leone can review Saturday’s tempo with you. Demo only, no booking is sent.
          </p>
        ) : null}
      </section>
      <FooterNote />
    </div>
  )
}
