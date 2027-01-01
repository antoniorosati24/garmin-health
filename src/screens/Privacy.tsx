import { useState } from 'react'
import { dataTypes, principles, recipients } from '../data'
import { useStore } from '../state'
import { FooterNote, Section, Toggle } from '../ui'
import type { RecipientId } from '../types'

export function PrivacyScreen() {
  const { state, setConsent, toggleType, revokeAll, setEmployerProgramme } = useStore()
  const [open, setOpen] = useState<RecipientId | null>('gp')
  const [confirmRevoke, setConfirmRevoke] = useState(false)
  const active = recipients.filter((recipient) => state.consents[recipient.id].on).length

  return (
    <div className="screen" data-tour="privacy">
      <div className="topbar">
        <div>
          <p className="eyebrow">Privacy and sharing</p>
          <h1>User is in charge</h1>
          <p className="sub">Granular consent for each recipient and each data type. Revoke in one tap.</p>
        </div>
      </div>

      <section className="card">
        <div className="price">
          <div>
            <h3>{active} shares on</h3>
            <p className="small">GDPR Article 9 consent is explicit and separate for care, rewards and research.</p>
          </div>
          <span className={`badge ${state.explicitArt9 ? 'good' : 'off'}`}>{state.explicitArt9 ? 'Art. 9 on' : 'Art. 9 off'}</span>
        </div>
        <button className="btn danger block" style={{ marginTop: 14 }} type="button" onClick={() => setConfirmRevoke(true)}>
          Revoke all sharing
        </button>
      </section>

      <Section title="Who can receive data" />
      <div className="stack">
        {recipients.map((recipient) => {
          const consent = state.consents[recipient.id]
          const expanded = open === recipient.id
          return (
            <article className="card" key={recipient.id}>
              <div className="price">
                <button className="check" type="button" onClick={() => setOpen(expanded ? null : recipient.id)} style={{ border: 0, background: 'transparent', textAlign: 'left', padding: 0 }}>
                  <h3>{recipient.name}</h3>
                  <p className="small">{recipient.purpose}</p>
                </button>
                <Toggle
                  on={consent.on}
                  label={`Share with ${recipient.name}`}
                  onChange={(next) => setConsent(recipient.id, next)}
                />
              </div>
              <p className="small" style={{ marginTop: 8 }}>{recipient.sees}</p>
              {consent.since ? <p className="small">On since {consent.since}</p> : null}
              {expanded ? (
                <div className="chips" style={{ marginTop: 12 }}>
                  {dataTypes.map((type) => {
                    const on = consent.types.includes(type.id)
                    return (
                      <button
                        key={type.id}
                        type="button"
                        className={`chip ${on ? 'on' : ''}`}
                        onClick={() => toggleType(recipient.id, type.id)}
                        disabled={!consent.on}
                      >
                        {type.label}
                      </button>
                    )
                  })}
                </div>
              ) : null}
              {expanded ? <p className="small" style={{ marginTop: 8 }}>Shared as aggregates or events, never as the raw watch trace.</p> : null}
            </article>
          )
        })}
      </div>

      <Section title="Employer welfare" />
      <article className="card">
        <div className="price">
          <div>
            <h3>Employer programme</h3>
            <p className="small">Optional. Leaving it has no effect on your job.</p>
          </div>
          <Toggle on={state.employerProgramme} label="Employer programme" onChange={setEmployerProgramme} />
        </div>
        <p className="sub">Your employer receives anonymous group KPIs only: participation and whether the team step goal was met. No individual heart rate, sleep or care notes.</p>
      </article>

      <Section title="Access log" />
      <div className="stack">
        {state.accessLog.slice(0, 8).map((event) => (
          <article className="card log" key={event.id}>
            <time>{event.at}</time>
            <h3>{event.who}</h3>
            <p className="small">{event.what}</p>
          </article>
        ))}
      </div>

      <Section title="How the hub is built" />
      <div className="stack">
        {principles.map((principle) => (
          <article className="principle" key={principle.title}>
            <h3>{principle.title}</h3>
            <p>{principle.body}</p>
          </article>
        ))}
      </div>
      <FooterNote />

      {confirmRevoke ? (
        <div className="sheet-backdrop" onClick={() => setConfirmRevoke(false)}>
          <div className="sheet" onClick={(event) => event.stopPropagation()}>
            <h2>Revoke every share?</h2>
            <p className="sub">Doctors, the rewards programme and research lose access from this moment. Your own summary stays on this phone. Cover and price do not change.</p>
            <div className="btn-row" style={{ marginTop: 14 }}>
              <button className="btn ghost" type="button" onClick={() => setConfirmRevoke(false)}>Keep sharing</button>
              <button
                className="btn danger"
                type="button"
                onClick={() => {
                  revokeAll()
                  setConfirmRevoke(false)
                }}
              >
                Revoke all
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
