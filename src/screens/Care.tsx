import { useState } from 'react'
import { carePlan, clinicians, DEMO_DATE, journey } from '../data'
import { go } from '../nav'
import { useStore } from '../state'
import { BackTitle, FooterNote, RoleAvatar, Section } from '../ui'

export function CareScreen() {
  const { state, requestSupport, setCareSubscribed, toggleStep, gpSharing, bookFollowUp } = useStore()
  const [note, setNote] = useState('')
  const [ask, setAsk] = useState(false)
  const contact = clinicians[0]
  const done = state.plan.filter((step) => step.done).length

  return (
    <div className="screen">
      <div className="topbar">
        <div>
          <p className="eyebrow">Care team</p>
          <h1>One role who follows the plan</h1>
          <p className="sub">Ask for support, build a plan, then review the route together.</p>
        </div>
      </div>

      <section className="card">
        <p className="eyebrow">Single point of contact</p>
        <h2>{contact.name}</h2>
        <p className="sub">{contact.place}</p>
        <p className="small" style={{ marginTop: 8 }}>{state.followUpBooked ? 'Follow-up booked · Mon 25 Jan, 09:30' : contact.next}</p>
        <div className="btn-row" style={{ marginTop: 14 }}>
          <button className="btn" type="button" onClick={() => setAsk(true)}>Request online support</button>
          <button className="btn secondary" type="button" onClick={bookFollowUp} disabled={state.followUpBooked}>
            {state.followUpBooked ? 'Follow-up booked' : 'Book follow-up'}
          </button>
        </div>
        {state.supportOpen ? (
          <p className="note good" style={{ marginTop: 12 }}>
            Care desk received the request. The Nurse will reply within one working day. {state.supportNote}
          </p>
        ) : null}
      </section>

      <Section title="Care journey" />
      <div className="journey">
        {journey.map((item, index) => (
          <div className="journey-step" key={item.id}>
            <b>{index + 1}</b>
            <div>
              <strong>{item.title}</strong>
              <span>{item.detail}</span>
            </div>
          </div>
        ))}
      </div>

      <Section title="Care team" />
      <div className="stack">
        {clinicians.map((person) => (
          <article className="person" key={person.id}>
            <RoleAvatar />
            <div className="grow">
              <h3>{person.name}</h3>
              <p className="small">{person.next}</p>
            </div>
            {person.contact ? <span className="badge">Contact</span> : null}
          </article>
        ))}
      </div>

      <Section title="Shared care plan" action={<span className="small">{done}/{state.plan.length}</span>} />
      <section className="card steps">
        {state.plan.map((step) => (
          <div className={`step ${step.done ? 'done' : ''}`} key={step.id}>
            <button className="mark" type="button" onClick={() => toggleStep(step.id)} aria-label={`Toggle ${step.title}`}>
              {step.done ? '✓' : ''}
            </button>
            <button className="check" type="button" onClick={() => toggleStep(step.id)}>
              <h3>{step.title}</h3>
              <p className="small">{step.detail}</p>
              <p className="small">{step.owner} · {step.when}</p>
            </button>
          </div>
        ))}
      </section>

      <Section title="What the Family Doctor sees" />
      <button className="row" type="button" onClick={() => go({ name: 'briefing' })}>
        <div className="grow">
          <h3>Pre-visit AI briefing</h3>
          <p className="small">{gpSharing ? 'Wellness summary for Monday’s visit' : 'Hidden while sharing with the Family Doctor is off'}</p>
        </div>
        <span className="badge">Open</span>
      </button>

      <Section title="Care subscription" />
      <section className={`card plan-card ${state.careSubscribed ? 'current' : ''}`} data-tour="care-plan">
        <div className="price">
          <div>
            <h3>{carePlan.name}</h3>
            <p className="small">One Care plan. Hub summary, sources, privacy and Free Coach stay separate.</p>
          </div>
          <strong>{carePlan.price}<small>{carePlan.period}</small></strong>
        </div>
        <ul className="include-list">
          {carePlan.includes.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <p className="small" style={{ marginTop: 10 }}>{carePlan.benchmark}</p>
        <button
          className={`btn block ${state.careSubscribed ? 'secondary' : ''}`}
          style={{ marginTop: 12 }}
          type="button"
          onClick={() => setCareSubscribed(!state.careSubscribed)}
        >
          {state.careSubscribed ? 'Garmin Health Care is active in this demo' : 'Preview Garmin Health Care'}
        </button>
      </section>

      <p className="note" style={{ marginTop: 12 }}>
        Fewer organisational steps, one human point of contact, and a cost that can be read before starting. User stays in charge of what the {contact.name} can open.
      </p>
      <FooterNote />

      {ask ? (
        <div className="sheet-backdrop" onClick={() => setAsk(false)}>
          <div className="sheet" onClick={(event) => event.stopPropagation()}>
            <h2>Request online support</h2>
            <p className="sub">Tell the care desk what is needed. This does not share new health data by itself.</p>
            <textarea className="field" style={{ marginTop: 12 }} value={note} onChange={(event) => setNote(event.target.value)} placeholder="For example: review sleep before Monday’s visit." />
            <button
              className="btn block"
              style={{ marginTop: 12 }}
              type="button"
              onClick={() => {
                requestSupport(note.trim() || 'Please call about the care plan.')
                setAsk(false)
              }}
            >
              Send request
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}

export function BriefingScreen() {
  const { gpSharing, state } = useStore()

  return (
    <div className="screen">
      <BackTitle title="Visit briefing" subtitle={`Prepared for ${DEMO_DATE}`} back={{ name: 'care' }} />
      {!gpSharing ? (
        <p className="note">Sharing with the Family Doctor is off. The briefing is not available to the clinic until it is turned back on.</p>
      ) : (
        <div className="stack">
          <p className="note blue">Wellness summary for the clinician. Not a diagnosis. The Family Doctor decides what, if anything, to do with it.</p>
          <article className="card">
            <h3>Patient #1024, 34</h3>
            <p className="sub">Reason for follow-up: prevention plan started 12 January. Next visit Monday 25 January, 09:30.</p>
          </article>
          <article className="card">
            <h3>Last 7 days</h3>
            <p className="sub">Resting heart rate 58 bpm. Overnight HRV 52 ms, up from 44 ms. Sleep averaged 7h 00m, last night 7h 24m. Body Battery this morning 81. Steps goal met on 5 of 7 days.</p>
          </article>
          <article className="card">
            <h3>Plan progress</h3>
            <p className="sub">{state.plan.filter((step) => step.done).length} of {state.plan.length} steps marked done. Evening walks: 3 of 5. No reward or insurance data is included.</p>
          </article>
          <article className="card">
            <h3>Labs chosen for sharing</h3>
            <p className="sub">December panel uploaded by User. Values are in the clinic file. This briefing does not interpret them.</p>
          </article>
          <article className="card">
            <h3>Questions Patient #1024 may ask</h3>
            <p className="sub">Whether the walking plan is enough before the physio visit, and whether the short nights need a separate sleep review.</p>
          </article>
        </div>
      )}
      <FooterNote />
    </div>
  )
}
