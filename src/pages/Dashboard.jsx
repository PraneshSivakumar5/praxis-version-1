import { useState, useEffect } from 'react'
import { useData } from '../DataContext'
import { aiCache } from '../lib/aiCache'
import { detectAtRiskPatterns, generateWeeklyBrief } from '../lib/gemini'
import {
    CheckCircle, Clock, AlertTriangle, TrendingUp,
    Target, RotateCcw, ArrowUpRight, ArrowDownRight,
    ListChecks, BookOpen, Zap, Calendar, Flag, Edit3
} from 'lucide-react'
import { DisciplineScore } from '../components/DisciplineScore'
import DailyCheckIn from '../components/DailyCheckIn'
import ProgressView from '../components/ProgressView'
import './Dashboard.css'

export default function Dashboard({ onNavigate }) {
    const {
        getTodayTasks, getDueRevisions, getDisciplineScore,
        getSubjectStats, getWeeklyStats, getActivityHeatmap, getNextMilestone,
        selectedExam, mocks, examDate, setExamDate, getDaysToExam
    } = useData()
    const [editingExamDate, setEditingExamDate] = useState(false)
    const [examDateInput, setExamDateInput] = useState(examDate || '')
    const [earlyWarning, setEarlyWarning] = useState(null)
    const [weeklyBrief, setWeeklyBrief] = useState(null)
    const [weeklyBriefDate, setWeeklyBriefDate] = useState(null)

    const todayTasks = getTodayTasks()
    const dueRevisions = getDueRevisions()
    const discipline = getDisciplineScore()
    const subjectStats = getSubjectStats()
    const weeklyStats = getWeeklyStats()
    const heatmapData = getActivityHeatmap(91)
    const milestone = getNextMilestone()
    const completedToday = todayTasks.filter(t => t.status === 'done').length

    const overallProgress = subjectStats.length > 0
        ? Math.round(subjectStats.reduce((acc, s) => acc + s.progress, 0) / subjectStats.length)
        : 0

    const daysToExam = getDaysToExam()

    function handleExamDateSave() {
        setExamDate(examDateInput)
        setEditingExamDate(false)
    }

    useEffect(() => {
        let mounted = true;
        async function fetchEarlyWarning() {
            const cached = aiCache.get('early_warning')
            if (cached) {
                if (mounted) setEarlyWarning(cached)
                return
            }
            const data = { score: discipline.score, taskRate: discipline.taskRate, revisionRate: discipline.revisionRate, streak: discipline.streak }
            const result = await detectAtRiskPatterns(data)
            aiCache.set('early_warning', result, 15 * 60 * 1000)
            if (mounted) setEarlyWarning(result)
        }

        async function fetchWeeklyBrief() {
            const isMonday = new Date().getDay() === 1
            const cached = aiCache.get('weekly_brief')
            const todayStr = new Date().toLocaleDateString('en-IN')
            
            if (isMonday && (!cached || cached.date !== todayStr)) {
                const data = { discipline, weeklyStats }
                const result = await generateWeeklyBrief(data)
                aiCache.set('weekly_brief', { result, date: todayStr }, 7 * 24 * 60 * 60 * 1000)
                if (mounted) {
                    setWeeklyBrief(result)
                    setWeeklyBriefDate(todayStr)
                }
            } else if (cached) {
                if (mounted) {
                    setWeeklyBrief(cached.result)
                    setWeeklyBriefDate(cached.date)
                }
            }
        }

        fetchEarlyWarning()
        fetchWeeklyBrief()
        return () => { mounted = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    const scoreColor = discipline.score >= 81 ? 'var(--score-elite)'
        : discipline.score >= 61 ? 'var(--score-disciplined)'
            : discipline.score >= 31 ? 'var(--score-inconsistent)'
                : 'var(--score-critical)'

    return (
        <div className="page-container">
            <div className="page-header">
                <h1 className="page-title">Dashboard</h1>
                <p className="page-subtitle">
                    {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                    {selectedExam && <span className="header-exam"> · {selectedExam}</span>}
                </p>
            </div>

            {/* Exam Countdown Banner */}
            <div className="exam-countdown-bar">
                {editingExamDate ? (
                    <div className="exam-countdown-edit">
                        <Calendar size={16} />
                        <span>Exam Date:</span>
                        <input
                            type="date"
                            className="exam-date-input"
                            value={examDateInput}
                            onChange={e => setExamDateInput(e.target.value)}
                            autoFocus
                        />
                        <button className="btn btn-primary btn-sm" onClick={handleExamDateSave}>Save</button>
                        <button className="btn btn-ghost btn-sm" onClick={() => setEditingExamDate(false)}>Cancel</button>
                    </div>
                ) : examDate && daysToExam !== null ? (
                    <div className="exam-countdown-display">
                        <Flag size={16} style={{ color: daysToExam <= 30 ? 'var(--color-danger)' : daysToExam <= 90 ? 'var(--color-warning)' : 'var(--accent-primary-light)' }} />
                        <span className="exam-countdown-days" style={{ color: daysToExam <= 30 ? 'var(--color-danger)' : daysToExam <= 90 ? 'var(--color-warning)' : 'var(--accent-primary-light)' }}>
                            {daysToExam > 0 ? `${daysToExam} days` : daysToExam === 0 ? 'Exam is TODAY' : 'Exam passed'}
                        </span>
                        <span className="exam-countdown-label">
                            {daysToExam > 0 ? 'to exam' : ''}
                            {examDate && ` · ${new Date(examDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}`}
                        </span>
                        <button className="btn btn-ghost btn-icon btn-xs" onClick={() => { setExamDateInput(examDate); setEditingExamDate(true) }} title="Edit exam date">
                            <Edit3 size={13} />
                        </button>
                    </div>
                ) : (
                    <button className="exam-countdown-set" onClick={() => setEditingExamDate(true)}>
                        <Calendar size={15} />
                        <span>Set your exam date for countdown</span>
                    </button>
                )}
            </div>

            {earlyWarning && (earlyWarning.riskLevel === 'critical' || earlyWarning.riskLevel === 'warning') && (
                <div className={`alert-banner alert-${earlyWarning.riskLevel}`} style={{ padding: '12px 16px', borderRadius: '8px', marginBottom: '16px', background: earlyWarning.riskLevel === 'critical' ? 'var(--color-danger-bg)' : 'var(--color-warning-bg)', border: `1px solid ${earlyWarning.riskLevel === 'critical' ? 'var(--color-danger-border)' : 'var(--color-warning-border)'}`, display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <AlertTriangle size={18} style={{ color: earlyWarning.riskLevel === 'critical' ? 'var(--color-danger)' : 'var(--color-warning)' }} />
                    <span style={{ color: earlyWarning.riskLevel === 'critical' ? 'var(--color-danger)' : 'var(--color-warning)', fontWeight: '500' }}>
                        Alignment Alert: {earlyWarning.insight}
                    </span>
                </div>
            )}

            {/* Top Stats */}
            <div className="grid-4 stagger-children" style={{ marginBottom: 'var(--space-lg)' }}>
                <div className="glass-card stat-card" id="stat-tasks-today">
                    <div className="stat-card-icon" style={{ color: 'var(--accent-primary-light)' }}>
                        <ListChecks size={20} />
                    </div>
                    <div className="stat-label">Today's Commitments</div>
                    <div className="stat-value">{completedToday}<span className="stat-total">/{todayTasks.length}</span></div>
                    <div className="progress-bar progress-bar-sm">
                        <div className="progress-bar-fill" style={{
                            width: todayTasks.length > 0 ? `${(completedToday / todayTasks.length) * 100}%` : '0%'
                        }} />
                    </div>
                </div>

                <div className="glass-card stat-card" id="stat-discipline">
                    <div className="stat-card-icon" style={{ color: scoreColor }}>
                        <Zap size={20} />
                    </div>
                    <div className="stat-label">Discipline Score</div>
                    <div className="stat-value" style={{ margin: '8px 0' }}>
                        <DisciplineScore score={discipline.score} trend="stable" size="default" />
                    </div>
                    <span className="badge" style={{
                        background: `${scoreColor}15`,
                        color: scoreColor,
                        borderColor: `${scoreColor}30`
                    }}>
                        Level: {discipline.level}
                    </span>
                </div>

                <div className="glass-card stat-card" id="stat-revision">
                    <div className="stat-card-icon" style={{ color: dueRevisions.length > 0 ? 'var(--color-danger)' : 'var(--color-success)' }}>
                        <RotateCcw size={20} />
                    </div>
                    <div className="stat-label">Revision Due</div>
                    <div className="stat-value" style={{ color: dueRevisions.length > 0 ? 'var(--color-danger)' : 'var(--color-success)' }}>
                        {dueRevisions.length}
                    </div>
                    <span className={`badge ${dueRevisions.length > 0 ? 'badge-danger' : 'badge-success'}`}>
                        {dueRevisions.length > 0 ? 'Overdue' : 'All clear'}
                    </span>
                </div>
            </div>

            <div className="dashboard-grid">
                {/* Weekly Brief (Gemini) */}
                {(weeklyBrief || new Date().getDay() === 1) && (
                    <div className="card weekly-brief" id="weekly-brief-slot" style={{ gridColumn: '1 / -1', background: 'var(--bg-card)', border: '1px solid var(--accent-primary-border)' }}>
                        <div className="card-header">
                            <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <Zap size={16} style={{ color: 'var(--accent-primary-light)' }} /> AI Weekly Brief
                            </h3>
                            <span className="badge" style={{ background: 'var(--accent-primary-glow)', color: 'var(--accent-primary-light)' }}>
                                {weeklyBriefDate === new Date().toLocaleDateString('en-IN') ? 'Fresh' : `Last brief: ${weeklyBriefDate || 'Unknown'}`}
                            </span>
                        </div>
                        <div style={{ paddingTop: '8px' }}>
                            {weeklyBrief ? (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.9rem' }}>
                                    <div><strong style={{color: 'var(--text-primary)'}}>Verdict:</strong> <span style={{color: 'var(--text-secondary)'}}>{weeklyBrief.verdict}</span></div>
                                    <div><strong style={{color: 'var(--text-primary)'}}>Pattern:</strong> <span style={{color: 'var(--text-secondary)'}}>{weeklyBrief.pattern}</span></div>
                                    <div><strong style={{color: 'var(--text-primary)'}}>Recommendation:</strong> <span style={{color: 'var(--color-success)'}}>{weeklyBrief.recommendation}</span></div>
                                </div>
                            ) : (
                                <div className="nudge-skeleton" style={{ height: '60px', background: 'var(--bg-card-hover)', borderRadius: '4px', animation: 'pulse 1.5s infinite' }} />
                            )}
                        </div>
                    </div>
                )}

                <DailyCheckIn />
                
                <ProgressView />

                {/* Weekly Activity */}
                <div className="card weekly-activity" id="weekly-activity">
                    <div className="card-header">
                        <h3 className="card-title">Weekly Execution</h3>
                        <span className="badge badge-accent">This week</span>
                    </div>
                    <div className="weekly-bars">
                        {weeklyStats.map(day => (
                            <div key={day.date} className="weekly-bar-col">
                                <div className="weekly-bar-wrapper">
                                    <div
                                        className="weekly-bar-fill"
                                        style={{ height: `${day.rate}%` }}
                                        title={`${day.completed}/${day.total} commitments`}
                                    />
                                </div>
                                <span className="weekly-bar-label">{day.day}</span>
                                <span className="weekly-bar-value">{day.rate}%</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Activity Heatmap */}
                <div className="card activity-heatmap" id="activity-heatmap">
                    <div className="card-header">
                        <h3 className="card-title">Activity Map</h3>
                        <div className="heatmap-legend-row">
                            <span className="heatmap-legend-label">Less</span>
                            <div className="heatmap-legend-blocks">
                                <span className="heatmap-sq heatmap-l0" />
                                <span className="heatmap-sq heatmap-l1" />
                                <span className="heatmap-sq heatmap-l2" />
                                <span className="heatmap-sq heatmap-l3" />
                                <span className="heatmap-sq heatmap-l4" />
                            </div>
                            <span className="heatmap-legend-label">More</span>
                        </div>
                    </div>
                    <div className="heatmap-container">
                        <div className="heatmap-grid-map">
                            {heatmapData.map((cell, i) => (
                                <div
                                    key={cell.date}
                                    className={`heatmap-sq heatmap-l${cell.level}`}
                                    title={`${cell.date}: ${cell.count} actions`}
                                />
                            ))}
                        </div>
                    </div>
                    <div className="heatmap-summary">
                        <span className="heatmap-stat">
                            <strong>{heatmapData.filter(d => d.count > 0).length}</strong> active days
                        </span>
                        <span className="heatmap-stat">
                            <strong>{heatmapData.reduce((a, d) => a + d.count, 0)}</strong> total actions
                        </span>
                    </div>
                </div>

                {/* Next Milestone */}
                <div className="card milestone-card" id="next-milestone">
                    <div className="card-header">
                        <h3 className="card-title">Next Milestone</h3>
                        <Flag size={16} style={{ color: 'var(--color-warning)' }} />
                    </div>
                    <div className="milestone-body">
                        <div className="milestone-name">{milestone.name}</div>
                        <div className="milestone-eta">
                            <Calendar size={14} />
                            <span>ETA: <strong>{milestone.eta}</strong></span>
                            {milestone.daysLeft !== null && milestone.daysLeft > 0 && (
                                <span className="milestone-days-badge">{milestone.daysLeft}d left</span>
                            )}
                        </div>
                        <div className="progress-bar progress-bar-sm" style={{ marginTop: 'var(--space-sm)' }}>
                            <div className="progress-bar-fill" style={{
                                width: `${milestone.progress}%`,
                                background: 'linear-gradient(135deg, #f59e0b, #ef4444)'
                            }} />
                        </div>
                        <span className="milestone-progress-label">{milestone.progress}% syllabus covered</span>
                    </div>
                </div>

                {/* Subject Progress */}
                <div className="card subject-overview" id="subject-overview">
                    <div className="card-header">
                        <h3 className="card-title">Subject Progress</h3>
                        <button className="btn btn-ghost btn-sm" onClick={() => onNavigate('subjects')}>
                            View All <ArrowUpRight size={14} />
                        </button>
                    </div>
                    <div className="subject-list">
                        {subjectStats.slice(0, 6).map(subject => (
                            <div key={subject.id} className="subject-row">
                                <div className="subject-row-info">
                                    <span className="subject-row-name">{subject.name}</span>
                                    <span className="subject-row-detail">
                                        {subject.completed}/{subject.total} topics
                                    </span>
                                </div>
                                <div className="subject-row-bar">
                                    <div className="progress-bar progress-bar-sm">
                                        <div className="progress-bar-fill" style={{ width: `${subject.progress}%` }} />
                                    </div>
                                    <span className="subject-row-pct">{subject.progress}%</span>
                                </div>
                            </div>
                        ))}
                        {subjectStats.length === 0 && (
                            <div className="empty-state" style={{ padding: 'var(--space-lg)' }}>
                                <BookOpen size={32} className="empty-state-icon" />
                                <p className="empty-state-title">No subjects loaded</p>
                                <p className="empty-state-description">Select an exam to load your syllabus</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="card quick-actions" id="quick-actions">
                    <div className="card-header">
                        <h3 className="card-title">Quick Actions</h3>
                    </div>
                    <div className="quick-action-list">
                        <button className="quick-action-btn" onClick={() => onNavigate('execution')}>
                            <div className="quick-action-icon" style={{ background: 'var(--accent-primary-glow)' }}>
                                <ListChecks size={18} style={{ color: 'var(--accent-primary-light)' }} />
                            </div>
                            <div>
                                <strong>Plan Today</strong>
                                <span>Set your daily execution commitments</span>
                            </div>
                            <ArrowUpRight size={16} />
                        </button>
                        <button className="quick-action-btn" onClick={() => onNavigate('revision')}>
                            <div className="quick-action-icon" style={{ background: 'var(--color-warning-bg)' }}>
                                <RotateCcw size={18} style={{ color: 'var(--color-warning)' }} />
                            </div>
                            <div>
                                <strong>Revision Queue</strong>
                                <span>{dueRevisions.length} topics due today</span>
                            </div>
                            <ArrowUpRight size={16} />
                        </button>
                        <button className="quick-action-btn" onClick={() => onNavigate('mocks')}>
                            <div className="quick-action-icon" style={{ background: 'var(--color-info-bg)' }}>
                                <Target size={18} style={{ color: 'var(--color-info)' }} />
                            </div>
                            <div>
                                <strong>Log Mock Test</strong>
                                <span>Analyze your latest mock</span>
                            </div>
                            <ArrowUpRight size={16} />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}
