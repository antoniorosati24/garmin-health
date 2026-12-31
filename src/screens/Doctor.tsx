import { patients } from '../data'
import { go } from '../nav'
import { useStore } from '../state'
import { BackTitle, FooterNote, LinkRow, Section } from '../ui'

export function DoctorScreen() {
  const { gpSharing } = useStore()

  return (
    <div className="screen">
      <div className="topbar">
        <div>
          <p className="eyebrow">Clinician view</p>
          <h1>Dr. Bellini’s list</h1>
          <p className="sub">A demo of the second customer: the doctor. Wellness briefings only.</p>
        </div>
      </div>
      <p className="note blue">The doctor always decides. These cards are summaries to prepare a conversation, not diagnoses and not a medical device.</p>
      <Section title="Patients" />
      <div className="stack">
        {patients.map((patient) => {
          const paused = patient.id === 'elena' ? !gpSharing : !patient.shared
          return (
            <LinkRow
              key={patient.id}
              title={patient.name}
              detail={`${patient.age} · ${patient.reason}`}
              badge={<span className={`badge ${paused ? 'off' : 'good'}`}>{paused ? 'No share' : patient.flag}</span>}
              onClick={() => go({ name: 'patient', id: patient.id })}
            />
          )
        })}
      </div>
      <button className="btn secondary block" style={{ marginTop: 14 }} type="button" onClick={() => go({ name: 'more' })}>
        Back to Elena’s app
      </button>
      <FooterNote />
    </div>
  )
}

export function PatientScreen({ id }: { id: string }) {
  const { state, gpSharing, setDoctorNote } = useStore()
  const patient = patients.find((item) => item.id === id) ?? patients[0]
  const elenaBlocked = patient.id === 'elena' && !gpSharing
  const blocked = elenaBlocked || (!patient.shared && patient.id !== 'elena')

  return (
    <div className="screen">
      <BackTitle title={patient.name} subtitle={`${patient.age} · ${patient.reason}`} back={{ name: 'doctor' }} />
      {blocked ? (
        <p className="note">This patient is not sharing wellness data. The chart stays closed. A revoked consent stops the feed immediately.</p>
      ) : (
        <div className="stack">
          <p className="note blue">AI briefing · wellness summary · human in the loop. Last update {patient.id === 'elena' ? 'today, 07:42' : patient.last}.</p>
          <article className="card">
            <h3>Shared picture</h3>
            <p className="sub">
              {patient.id === 'elena'
                ? 'Resting heart rate 58 bpm. HRV 52 ms. Sleep 7h 24m last night. Walk plan 3 of 5. Labs shared by the patient, not interpreted here.'
                : patient.id === 'marco'
                  ? 'Walking minutes below the rehab plan on two days. Resting heart rate stable. No acute event flag.'
                  : 'Return-to-run load is inside the agreed range. Sleep is regular. No referral suggested by the summary.'}
            </p>
          </article>
          <article className="card">
            <h3>What was not sent</h3>
            <p className="sub">Raw optical signal, GPS trace, insurer reward events, and employer programme data.</p>
          </article>
          <label className="card" style={{ display: 'grid', gap: 8 }}>
            <h3>Clinician note</h3>
            <textarea
              className="field"
              value={state.doctorNotes[patient.id] ?? ''}
              onChange={(event) => setDoctorNote(patient.id, event.target.value)}
              placeholder="Your note stays in this demo browser."
            />
          </label>
          {patient.id === 'elena' ? (
            <p className="small">Plan steps completed: {state.plan.filter((step) => step.done).length} of {state.plan.length}.</p>
          ) : null}
        </div>
      )}
      <FooterNote />
    </div>
  )
}
