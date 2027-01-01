import { motion } from 'framer-motion'
import { go } from '../nav'
import { useStore } from '../state'
import { FooterNote } from '../ui'

export function LandingScreen({ onTour }: { onTour: () => void }) {
  const { markIntroSeen } = useStore()

  const enter = () => {
    markIntroSeen()
    go({ name: 'summary' })
  }

  return (
    <div className="landing">
      <div className="landing-glow" />
      <motion.div
        className="landing-copy"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
      >
        <p className="eyebrow">Garmin Health concept</p>
        <h1>Your data, finally understood</h1>
        <p className="landing-lead">
          Watch, glasses, care and coach in one hub. Sample day for User. Built for a live class demo.
        </p>
        <div className="landing-metrics">
          {[
            ['81', 'Body Battery'],
            ['52', 'HRV ms'],
            ['7h 24m', 'Sleep'],
            ['72', 'Readiness'],
          ].map(([value, label], index) => (
            <motion.div
              key={label}
              className="landing-metric"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + index * 0.08 }}
            >
              <strong>{value}</strong>
              <span>{label}</span>
            </motion.div>
          ))}
        </div>
        <div className="btn-row landing-actions">
          <button className="btn" type="button" onClick={enter}>Enter the hub</button>
          <button
            className="btn secondary"
            type="button"
            onClick={() => {
              markIntroSeen()
              go({ name: 'summary' })
              onTour()
            }}
          >
            Start demo tour
          </button>
        </div>
        <FooterNote />
      </motion.div>
      <motion.div
        className="landing-orb"
        animate={{ rotate: 360 }}
        transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
        aria-hidden="true"
      >
        <span />
      </motion.div>
    </div>
  )
}
