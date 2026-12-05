import type { ReactNode } from 'react'

interface StatCardProps {
  icon: ReactNode
  label: string
  value: string
  note: string
  onClick?: () => void
}

export function StatCard({ icon, label, value, note, onClick }: StatCardProps) {
  if (onClick) {
    return (
      <button type="button" className="stat-card stat-card-clickable" onClick={onClick}>
        <div className="stat-top">
          <span>{label}</span>
          <div className="stat-icon">{icon}</div>
        </div>
        <strong>{value}</strong>
        <small>{note}</small>
      </button>
    )
  }

  return (
    <div className="stat-card">
      <div className="stat-top">
        <span>{label}</span>
        <div className="stat-icon">{icon}</div>
      </div>
      <strong>{value}</strong>
      <small>{note}</small>
    </div>
  )
}
