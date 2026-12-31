import { challenges, perks, user } from '../data'
import { useStore } from '../state'
import { FooterNote, Section } from '../ui'

export function RewardsScreen() {
  const { state, joinChallenge, redeem } = useStore()

  return (
    <div className="screen">
      <div className="topbar">
        <div>
          <p className="eyebrow">Rewards and welfare</p>
          <h1>{state.points.toLocaleString('en-GB')} points</h1>
          <p className="sub">{user.programme} · optional, and separate from your policy.</p>
        </div>
      </div>

      <p className="note">
        This programme never sets or changes a premium. Joining, leaving or missing a challenge does not affect cover, price or acceptance. The rewards insurer receives reward events only, such as “weekly activity goal reached”.
      </p>

      <Section title="Challenges" />
      <div className="stack">
        {challenges.map((challenge) => {
          const joined = state.joinedChallenges.includes(challenge.id)
          return (
            <article className="card" key={challenge.id}>
              <div className="price">
                <div>
                  <h3>{challenge.title}</h3>
                  <p className="small">{challenge.detail}</p>
                </div>
                <span className="badge">{challenge.progress}</span>
              </div>
              <button
                className={`btn block ${joined ? 'secondary' : ''}`}
                style={{ marginTop: 12 }}
                type="button"
                onClick={() => joinChallenge(challenge.id)}
                disabled={joined}
              >
                {joined ? 'Joined' : `Join · ${challenge.reward} points`}
              </button>
            </article>
          )
        })}
      </div>

      <Section title="Partner perks" />
      <div className="stack">
        {perks.map((perk) => {
          const owned = state.redeemed.includes(perk.id)
          return (
            <article className="card" key={perk.id}>
              <h3>{perk.title}</h3>
              <p className="small">{perk.partner} · {perk.cost} points</p>
              <button
                className="btn secondary block"
                style={{ marginTop: 12 }}
                type="button"
                disabled={owned || state.points < perk.cost}
                onClick={() => redeem(perk.id, perk.cost)}
              >
                {owned ? 'Redeemed in this demo' : 'Redeem'}
              </button>
            </article>
          )
        })}
      </div>

      <Section title="What the insurer sees" />
      <article className="card">
        <p className="sub" style={{ marginTop: 0 }}>
          Example event sent this week: “User · weekly activity goal reached · 20 Jan”. No heart-rate trace, no sleep score, no care briefing, and no risk score.
        </p>
      </article>

      <Section title="What your employer sees" />
      <article className="card">
        <p className="sub" style={{ marginTop: 0 }}>
          {state.employerProgramme
            ? 'Employer dashboard: 64% of opted-in colleagues joined a challenge this month. Group step goal 68%. No names, no individual metrics.'
            : 'User is not in the employer programme. The employer receives nothing about this profile.'}
        </p>
      </article>
      <FooterNote />
    </div>
  )
}
