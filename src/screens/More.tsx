import { user } from '../data'
import { go } from '../nav'
import { useStore } from '../state'
import { FooterNote, LinkRow, Section, UserAvatar } from '../ui'

export function MoreScreen() {
  const { state, resetDemo } = useStore()

  return (
    <div className="screen">
      <div className="topbar">
        <div>
          <p className="eyebrow">Garmin Health</p>
          <h1>{user.name}</h1>
          <p className="sub">{user.age} · sample profile</p>
        </div>
        <UserAvatar />
      </div>

      <Section title="Hub" />
      <div className="stack">
        <LinkRow title="Privacy and sharing" detail="Consent, revoke, access log" onClick={() => go({ name: 'privacy' })} />
        <LinkRow title="Rewards and welfare" detail={`${state.points.toLocaleString('en-GB')} points · never affects premiums`} onClick={() => go({ name: 'rewards' })} />
        <LinkRow title="Smart Glasses" detail="YOUR BODY, IN SIGHT" onClick={() => go({ name: 'glasses' })} />
        <LinkRow title="Connected sources" detail="Watch, earbuds, scale, Data Act imports" onClick={() => go({ name: 'sources' })} />
        <LinkRow title="Clinician demo" detail="See the list the Family Doctor opens" onClick={() => go({ name: 'doctor' })} />
      </div>

      <Section title="Prototype" />
      <section className="card">
        <p className="sub" style={{ marginTop: 0 }}>
          Interactions stay in this browser. Reset restores the sample day for User.
        </p>
        <button className="btn ghost block" style={{ marginTop: 12 }} type="button" onClick={resetDemo}>
          Reset demo
        </button>
        <button className="btn secondary block" style={{ marginTop: 8 }} type="button" onClick={() => go({ name: 'intro' })}>
          Back to intro
        </button>
      </section>
      <FooterNote />
    </div>
  )
}
