import { useEffect, useRef, useState } from 'react'
import { coachPlans, weekPlan } from '../data'
import { useStore } from '../state'
import { FooterNote, Section } from '../ui'

const prompts = ['Why was last week hard?', 'What should I do today?', 'I feel tired', 'Help me prepare for Monday']

export function CoachScreen() {
  const { state, sendChat, setCoachPlan, coachTyping } = useStore()
  const [draft, setDraft] = useState('')
  const endRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const plan = state.coachPlan

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' })
  }, [state.chat, coachTyping])

  useEffect(() => {
    const viewport = window.visualViewport
    if (!viewport) return
    const sync = () => {
      const inset = Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop)
      document.documentElement.style.setProperty('--kb', `${inset}px`)
      endRef.current?.scrollIntoView({ block: 'end' })
    }
    viewport.addEventListener('resize', sync)
    viewport.addEventListener('scroll', sync)
    sync()
    return () => {
      viewport.removeEventListener('resize', sync)
      viewport.removeEventListener('scroll', sync)
      document.documentElement.style.setProperty('--kb', '0px')
    }
  }, [])

  const submit = (text: string) => {
    const trimmed = text.trim()
    if (!trimmed || coachTyping) return
    sendChat(trimmed)
    setDraft('')
    inputRef.current?.focus()
  }

  return (
    <div className="screen coach-screen">
      <div className="topbar">
        <div>
          <p className="eyebrow">Garmin Coach</p>
          <h1>Coach</h1>
          <p className="sub">Reads training, spots what holds the week back, and says what to do next.</p>
        </div>
      </div>

      <div className="chat-pane">
        <div className="chat" data-tour="coach-chat">
          {state.chat.map((message) => (
            <div className={`bubble ${message.from}`} key={message.id}>
              {message.text}
            </div>
          ))}
          {coachTyping ? (
            <div className="bubble coach typing" aria-live="polite" aria-label="Coach is typing">
              <i />
              <i />
              <i />
            </div>
          ) : null}
          <div ref={endRef} />
        </div>

        <div className="chips" style={{ marginBottom: 10 }}>
          {prompts.map((prompt) => (
            <button className="chip" type="button" key={prompt} disabled={coachTyping} onClick={() => submit(prompt)}>
              {prompt}
            </button>
          ))}
        </div>

        {plan === 'free' ? (
          <p className="note" style={{ marginBottom: 12 }}>
            Free Coach gives tips and advice only. Pro unlocks training analysis and predicted performance. Ultra unlocks a personalised programme tied to doctor feedback.
          </p>
        ) : null}
        {plan === 'pro' ? (
          <section className="card" style={{ marginBottom: 12 }}>
            <p className="eyebrow">Pro analysis</p>
            <h3>Predicted session</h3>
            <p className="sub">Readiness 72 and VO2 max 47 support an easy aerobic day. Predicted outcome: finish the 40 minutes conversationally, with Saturday quality work still realistic if sleep holds.</p>
          </section>
        ) : null}
        {plan === 'ultra' ? (
          <section className="card" style={{ marginBottom: 12 }}>
            <p className="eyebrow">Ultra programme</p>
            <h3>Built for User</h3>
            <p className="sub">Personalised week is unlocked. After Monday’s Family Doctor visit, session load can follow the wellness briefing the clinician is allowed to see.</p>
          </section>
        ) : null}

        <Section title="This week" />
        <div className="stack">
          {weekPlan.map((session) => {
            const ultraOnly = session.status === 'Ultra'
            const locked = ultraOnly && plan !== 'ultra'
            return (
              <button
                className="row"
                type="button"
                key={session.day}
                onClick={() => {
                  if (locked) setCoachPlan('ultra')
                  else sendChat(`Tell me about ${session.day} ${session.title}`)
                }}
              >
                <div className="grow">
                  <h3>{session.day} · {locked ? 'Personalised session' : session.title}</h3>
                  <p className="small">{locked ? 'Available with Coach Ultra' : session.detail}</p>
                </div>
                <span className={`badge ${locked ? 'off' : session.status === 'Today' ? '' : 'good'}`}>{locked ? 'Ultra' : session.status}</span>
              </button>
            )
          })}
        </div>

        <Section title="Coach plans" />
        <div className="stack">
          {coachPlans.map((item) => {
            const current = plan === item.id
            return (
              <article className={`card plan-card ${current ? 'current' : ''}`} key={item.id}>
                <div className="price">
                  <div>
                    <h3>{item.name}</h3>
                    <p className="small">{item.summary}</p>
                  </div>
                  <strong>{item.price}<small>{item.period}</small></strong>
                </div>
                <ul className="include-list">
                  {item.features.map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>
                <button
                  className={`btn block ${current ? 'secondary' : ''}`}
                  style={{ marginTop: 12 }}
                  type="button"
                  onClick={() => setCoachPlan(item.id)}
                >
                  {current ? 'Current plan' : `Preview ${item.name}`}
                </button>
              </article>
            )
          })}
        </div>
        <FooterNote />
      </div>

      <form
        className="composer"
        onSubmit={(event) => {
          event.preventDefault()
          submit(draft)
        }}
      >
        <input
          ref={inputRef}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Ask Coach"
          aria-label="Ask Coach"
          enterKeyHint="send"
          autoComplete="off"
          disabled={coachTyping}
        />
        <button className="btn" type="submit" disabled={!draft.trim() || coachTyping}>Send</button>
      </form>
    </div>
  )
}
