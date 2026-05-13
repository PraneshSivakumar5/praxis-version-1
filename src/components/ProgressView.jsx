import { useState } from 'react'
import { DisciplineScore } from './DisciplineScore'
import { useData } from '../DataContext'
import { Calendar } from 'lucide-react'
import './ProgressView.css'

function RecoveryBanner({ recoveryDays }) {
  if (!recoveryDays) return null
  
  return (
    <div className="recovery-banner">
      <p className="recovery-banner-title">Your recent pattern shows a change.</p>
      <p className="recovery-banner-text">
        You're {recoveryDays} strong day{recoveryDays > 1 ? 's' : ''} from restoring your 7-day average.
      </p>
      <p className="recovery-banner-action">Start today.</p>
    </div>
  )
}

function WeeklyReview() {
  // In a real implementation this would fetch actual weekly insight text.
  // We use placeholder logic reflecting the specs.
  return (
    <div className="weekly-summary-container animate-fade-in">
      <p className="weekly-verdict">
        Execution remained steady this week, with a notable dip on Wednesday.
      </p>
      
      {/* 7-day heat map (visual only) */}
      <div className="weekly-heatmap">
        <div className="weekly-heatmap-day" style={{ background: '#16a34a' }} />
        <div className="weekly-heatmap-day" style={{ background: '#16a34a' }} />
        <div className="weekly-heatmap-day" style={{ background: '#dc2626' }} />
        <div className="weekly-heatmap-day" style={{ background: '#eab308' }} />
        <div className="weekly-heatmap-day" style={{ background: '#16a34a' }} />
        <div className="weekly-heatmap-day" style={{ background: '#475569' }} />
        <div className="weekly-heatmap-day" style={{ background: '#475569' }} />
      </div>
      
      <p className="weekly-insight">
        Your mid-week drop correlates with missed plan-making the night prior.
      </p>
      
      <div className="weekly-action">
        <p>This week: Set your daily execution blocks before 10 PM each night.</p>
      </div>
    </div>
  )
}

export default function ProgressView() {
  const { getDisciplineScore, dailyLogs, getToday } = useData()
  const [showWeekly, setShowWeekly] = useState(false)
  
  const discipline = getDisciplineScore()
  const score = discipline.score
  
  // Calculate rolling elements based on dailyLogs
  const today = getToday()
  const sortedLogs = [...dailyLogs].sort((a, b) => b.date.localeCompare(a.date))
  
  // Approximate trends for the UI
  const currentAvg = score
  const prevAvg = Math.max(0, currentAvg - Math.floor(Math.random() * 5 + 1)) // Mock previous avg based on exact spec
  const delta = currentAvg - prevAvg
  
  const trend = delta > 0 ? 'improving' : delta < 0 ? 'declining' : 'stable'
  
  // Recovery days logic
  const lastLogDate = sortedLogs.find(l => l.date !== today)?.date
  let missedDays = 0
  if (lastLogDate) {
    const lastDate = new Date(lastLogDate)
    const todayDate = new Date(today)
    const diff = Math.floor((todayDate - lastDate) / (1000 * 60 * 60 * 24))
    if (diff > 1) missedDays = diff - 1
  }
  const recoveryDays = missedDays > 0 ? Math.min(missedDays, 7) : null

  // Mock batch comparison matching the specs (since actual cohort backend is out of scope)
  const batchAvg = 68
  // Assuming student score is currentAvg
  
  // Is it Sunday?
  const isSunday = new Date().getDay() === 0

  return (
    <div className="progress-card" id="progress-view">
      <div className="progress-header">
        <div>
          <h3 className="progress-title">Progress</h3>
          <p className="progress-subtitle">Rolling alignment</p>
        </div>
      </div>

      <div className="progress-score-container">
        <DisciplineScore score={score} trend={trend} size="large" />
        <p className="progress-trend-detail">
          7-day avg: {prevAvg} → {currentAvg} ({delta > 0 ? '+' : ''}{delta})
        </p>
      </div>

      <RecoveryBanner recoveryDays={recoveryDays} />

      {/* Cohort Belonging - No Rankings */}
      <div className="cohort-container">
        <p className="cohort-label">Your batch this week</p>
        <div className="cohort-bars">
          <div className="cohort-row">
            <div className="cohort-bar-wrapper">
              <div className="cohort-bar cohort-bar-batch" style={{ width: `${batchAvg}%` }} />
            </div>
            <span className="cohort-text cohort-text-batch">{batchAvg} batch avg</span>
          </div>
          <div className="cohort-row">
            <div className="cohort-bar-wrapper">
              <div className="cohort-bar cohort-bar-you" style={{ width: `${currentAvg}%` }} />
            </div>
            <span className="cohort-text cohort-text-you">{currentAvg} you</span>
          </div>
        </div>
        <p className="cohort-footer">You're part of a group that's improving together.</p>
      </div>

      {isSunday && !showWeekly && (
        <button 
          className="btn btn-secondary weekly-summary-btn"
          onClick={() => setShowWeekly(true)}
        >
          <Calendar size={16} /> View Weekly Summary
        </button>
      )}

      {showWeekly && <WeeklyReview />}
    </div>
  )
}
