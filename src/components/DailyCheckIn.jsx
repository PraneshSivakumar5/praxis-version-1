import { useState } from 'react'
import { ChevronDown, ChevronUp, Check } from 'lucide-react'
import { DisciplineScore } from './DisciplineScore'
import { useData } from '../DataContext'
import './DailyCheckIn.css'

const defaultDisciplines = [
  { id: 'study_blocks', label: 'Completed scheduled study blocks', category: 'study' },
  { id: 'planned_material', label: "Covered today's planned material", category: 'syllabus' },
  { id: 'wake_discipline', label: 'Woke at committed time', category: 'behavioral' },
  { id: 'followed_plan', label: 'Followed daily plan', category: 'behavioral' },
  { id: 'phone_discipline', label: 'No phone during study time', category: 'behavioral' },
  { id: 'test_attempted', label: 'Attempted practice test', category: 'test' },
]

export default function DailyCheckIn() {
  const { dailyLogs, setDailyLogs, getToday, getDisciplineScore } = useData()
  const today = getToday()

  // Check if already submitted today
  const todayLog = dailyLogs.find(l => l.date === today)

  const [toggles, setToggles] = useState(() => {
    if (todayLog && todayLog.disciplines) {
      return todayLog.disciplines
    }
    const initial = {}
    defaultDisciplines.forEach(d => { initial[d.id] = false })
    return initial
  })

  const [submitted, setSubmitted] = useState(!!todayLog)
  const [showDetails, setShowDetails] = useState(false)
  const [notes, setNotes] = useState(todayLog?.notes || '')

  // Detect return after missed days
  const sortedLogs = [...dailyLogs].sort((a, b) => b.date.localeCompare(a.date))
  const lastLogDate = sortedLogs.find(l => l.date !== today)?.date
  let missedDays = 0
  if (lastLogDate) {
    const lastDate = new Date(lastLogDate)
    const todayDate = new Date(today)
    const diff = Math.floor((todayDate - lastDate) / (1000 * 60 * 60 * 24))
    if (diff > 1) missedDays = diff - 1
  }

  // Compute recovery days (simplified: missed days capped at 7)
  const recoveryDays = missedDays > 0 ? Math.min(missedDays, 7) : null

  const discipline = getDisciplineScore()

  // Determine trend from discipline data
  function getTrend() {
    // Use the discipline score to approximate trend
    if (discipline.score >= 70) return 'improving'
    if (discipline.score <= 30) return 'declining'
    return 'stable'
  }

  function handleToggle(id) {
    setToggles(prev => ({ ...prev, [id]: !prev[id] }))
  }

  function handleSubmit() {
    const honored = Object.values(toggles).filter(Boolean).length
    const total = defaultDisciplines.length
    const score = Math.round((honored / total) * 100)

    const logEntry = {
      date: today,
      disciplines: { ...toggles },
      score,
      honored,
      total,
      notes,
      submittedAt: new Date().toISOString(),
    }

    // Update or add log
    setDailyLogs(prev => {
      const existing = prev.findIndex(l => l.date === today)
      if (existing >= 0) {
        const updated = [...prev]
        updated[existing] = logEntry
        return updated
      }
      return [...prev, logEntry]
    })

    setSubmitted(true)
  }

  // Submission results
  const honored = Object.values(toggles).filter(Boolean).length
  const total = defaultDisciplines.length
  const score = Math.round((honored / total) * 100)
  const allCompleted = honored === total

  if (submitted) {
    return (
      <div className="checkin-card" id="daily-checkin">
        <div className="checkin-confirmation">
          <div className="checkin-confirmation-score">
            <DisciplineScore score={`${score}%`} trend={getTrend()} size="large" />
          </div>
          <p className="checkin-confirmation-text">
            Today's alignment: {score}%
          </p>
          <p className="checkin-confirmation-text">
            {honored} of {total} commitments honored
          </p>
          {allCompleted && (
            <p className="checkin-confirmation-verdict">
              Full execution today. This is what a serious aspirant looks like.
            </p>
          )}
          <button
            className="btn btn-ghost btn-sm checkin-done-btn"
            onClick={() => setSubmitted(false)}
          >
            Edit today's log
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="checkin-card" id="daily-checkin">
      <div className="checkin-header">
        <h3 className="checkin-title">Daily Accountability</h3>
        <p className="checkin-subtitle">
          {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
        </p>
      </div>

      {/* Return message */}
      {missedDays > 0 && recoveryDays && (
        <div className="checkin-return-banner">
          <p>
            Welcome back. Your 7-day average can recover with <strong>{recoveryDays} strong day{recoveryDays > 1 ? 's' : ''}</strong>. Start now.
          </p>
        </div>
      )}

      {/* Binary toggles */}
      <div className="checkin-toggles">
        {defaultDisciplines.map(d => (
          <button
            key={d.id}
            className={`checkin-toggle ${toggles[d.id] ? 'checkin-toggle-on' : 'checkin-toggle-off'}`}
            onClick={() => handleToggle(d.id)}
            id={`checkin-${d.id}`}
          >
            <span className="checkin-toggle-indicator">
              {toggles[d.id] && <Check size={14} />}
            </span>
            <span className="checkin-toggle-label">{d.label}</span>
          </button>
        ))}
      </div>

      {/* Collapsed details */}
      <button
        className="checkin-details-toggle"
        onClick={() => setShowDetails(!showDetails)}
      >
        {showDetails ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        Add details (optional)
      </button>

      {showDetails && (
        <div className="checkin-details-content">
          <textarea
            className="input"
            rows={3}
            placeholder="Any notes about today's execution..."
            value={notes}
            onChange={e => setNotes(e.target.value)}
            style={{ width: '100%', resize: 'vertical' }}
          />
        </div>
      )}

      <button
        className="btn btn-primary checkin-submit"
        onClick={handleSubmit}
        id="checkin-submit-btn"
      >
        Log today
      </button>
    </div>
  )
}
