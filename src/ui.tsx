import type { ReactNode } from 'react'
import { ChevronLeft, ChevronRight, User } from 'lucide-react'
import { go } from './nav'
import type { Route } from './types'

export function ToastHost({ items }: { items: { id: string; text: string }[] }) {
  if (!items.length) return null
  return (
    <div className="toast-host" aria-live="polite">
      {items.map((item) => (
        <div className="toast" key={item.id}>{item.text}</div>
      ))}
    </div>
  )
}

export function FooterNote() {
  return (
    <p className="footer-note">
      Student concept prototype for H-FARM College. Not an official Garmin product. Sample data only. Product images are concept renders. The interactive model carries no brand marks.
    </p>
  )
}

export function UserAvatar({ onClick }: { onClick?: () => void }) {
  if (onClick) {
    return (
      <button className="avatar" type="button" onClick={onClick} aria-label="Open more">
        <User size={18} />
      </button>
    )
  }
  return (
    <div className="avatar" aria-hidden="true">
      <User size={18} />
    </div>
  )
}

export function RoleAvatar() {
  return (
    <div className="avatar" aria-hidden="true">
      <User size={18} />
    </div>
  )
}

export function BackTitle({ title, subtitle, back }: { title: string; subtitle?: string; back: Route }) {
  return (
    <div className="topbar">
      <button className="back" type="button" onClick={() => go(back)} aria-label="Back">
        <ChevronLeft size={20} />
      </button>
      <div style={{ flex: 1 }}>
        <h1 style={{ fontSize: 26 }}>{title}</h1>
        {subtitle ? <p className="sub">{subtitle}</p> : null}
      </div>
    </div>
  )
}

export function Section({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <div className="section-head">
      <h2>{title}</h2>
      {action}
    </div>
  )
}

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (next: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      className={`switch ${on ? 'on' : ''}`}
      aria-pressed={on}
      aria-label={label}
      onClick={() => onChange(!on)}
    />
  )
}

export function LinkRow({
  title,
  detail,
  badge,
  onClick,
}: {
  title: string
  detail: string
  badge?: ReactNode
  onClick: () => void
}) {
  return (
    <button className="row" type="button" onClick={onClick}>
      <div className="grow">
        <h3>{title}</h3>
        <p className="small">{detail}</p>
      </div>
      {badge}
      <ChevronRight className="chev" size={18} />
    </button>
  )
}
