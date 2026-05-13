import { useState } from 'react'
import { useData } from '../DataContext'
import {
    Plus, Check, X, Clock, Trash2, GripVertical,
    CheckCircle2, AlertCircle, MinusCircle, Target,
    ChevronDown, BookOpen, Timer, Trophy, Star, Sparkles
} from 'lucide-react'
import FocusTimer from '../components/FocusTimer'
import { generateDailyNudge } from '../lib/gemini'
import './ExecutionBoard.css'

export default function ExecutionBoard() {
    const {
        tasks, addTask, addTasks, updateTask, deleteTask, getTodayTasks,
        subjects, getToday, getDueRevisions, getSmartPlan
    } = useData()

    const [showAddTask, setShowAddTask] = useState(false)
    const [showDayReview, setShowDayReview] = useState(false)
    const [newTask, setNewTask] = useState({
        title: '',
        subject: '',
        topic: '',
        outputMetric: '',
        outputTarget: '',
        type: 'study' // study, revision, mock, practice
    })

    const todayTasks = getTodayTasks()
    const dueRevisions = getDueRevisions()
    const smartPlan = getSmartPlan()
    const completed = todayTasks.filter(t => t.status === 'done').length
    const skipped = todayTasks.filter(t => t.status === 'skipped').length
    const pending = todayTasks.filter(t => t.status === 'pending').length
    const rate = todayTasks.length > 0 ? Math.round((completed / todayTasks.length) * 100) : 0
    const totalFocusTime = todayTasks.reduce((acc, t) => acc + (t.timeLogged || 0), 0)

    // Auto-show day review when all tasks are complete
    const allDone = todayTasks.length > 0 && pending === 0 && !showDayReview

    function handleAddTask() {
        if (!newTask.title.trim()) return
        addTask({
            ...newTask,
            date: getToday(),
            status: 'pending',
            outputActual: '',
            completedAt: null,
            timeLogged: 0
        })
        setNewTask({ title: '', subject: '', topic: '', outputMetric: '', outputTarget: '', type: 'study' })
        setShowAddTask(false)
    }

    function handleStatusChange(taskId, status) {
        updateTask(taskId, {
            status,
            completedAt: status === 'done' ? new Date().toISOString() : null
        })
    }

    function handleOutputLog(taskId, actual) {
        updateTask(taskId, { outputActual: actual })
    }

    function handleTimeLogged(taskId, seconds) {
        const task = todayTasks.find(t => t.id === taskId)
        const existing = task?.timeLogged || 0
        updateTask(taskId, { timeLogged: existing + seconds })
    }

    function handleApplySuggestion(suggestion) {
        addTask(suggestion)
    }

    function handleApplyAllSuggestions() {
        if (smartPlan.length === 0) return
        addTasks(smartPlan)
    }

    const selectedSubject = subjects.find(s => s.name === newTask.subject)

    return (
        <div className="page-container">
            <div className="page-header">
                <div className="exec-header">
                    <div>
                        <h1 className="page-title">Daily Execution Board</h1>
                        <p className="page-subtitle">
                            {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
                            {' · '}What will you finish today?
                        </p>
                    </div>
                    <button
                        className="btn btn-primary"
                        onClick={() => setShowAddTask(true)}
                        id="add-task-btn"
                    >
                        <Plus size={16} /> Add Commitment
                    </button>
                </div>
            </div>

            {/* Day Summary Bar */}
            <div className="exec-summary glass-card">
                <div className="exec-summary-stats">
                    <div className="exec-stat">
                        <span className="exec-stat-num" style={{ color: 'var(--color-success)' }}>{completed}</span>
                        <span className="exec-stat-label">Done</span>
                    </div>
                    <div className="exec-stat">
                        <span className="exec-stat-num" style={{ color: 'var(--color-warning)' }}>{pending}</span>
                        <span className="exec-stat-label">Pending</span>
                    </div>
                    <div className="exec-stat">
                        <span className="exec-stat-num" style={{ color: 'var(--color-danger)' }}>{skipped}</span>
                        <span className="exec-stat-label">Skipped</span>
                    </div>
                    <div className="exec-divider" />
                    <div className="exec-stat">
                        <span className="exec-stat-num exec-rate">{rate}%</span>
                        <span className="exec-stat-label">Completion</span>
                    </div>
                    {totalFocusTime > 0 && (
                        <>
                            <div className="exec-divider" />
                            <div className="exec-stat">
                                <span className="exec-stat-num" style={{ color: 'var(--accent-primary-light)' }}>
                                    {Math.floor(totalFocusTime / 60)}m
                                </span>
                                <span className="exec-stat-label">Focus Time</span>
                            </div>
                        </>
                    )}
                </div>
                <div className="progress-bar">
                    <div className="progress-bar-fill" style={{ width: `${rate}%` }} />
                </div>
            </div>

            {/* All Done Banner */}
            {allDone && (
                <div className="day-done-banner animate-scale-in">
                    <CheckCircle2 size={20} />
                    <span>All commitments honored. <strong>Review your day?</strong></span>
                    <button className="btn btn-sm btn-primary" onClick={() => setShowDayReview(true)}>
                        Day Review
                    </button>
                </div>
            )}

            {/* Due Revision Banner */}
            {dueRevisions.length > 0 && (
                <div className="revision-banner">
                    <AlertCircle size={16} />
                    <span><strong>{dueRevisions.length}</strong> revision{dueRevisions.length > 1 ? 's' : ''} due today</span>
                    <button className="btn btn-sm btn-ghost" style={{ marginLeft: 'auto', color: 'var(--color-warning)' }}>
                        View Revisions →
                    </button>
                </div>
            )}

            {smartPlan.length > 0 && (
                <div className="smart-plan-card card animate-fade-in" id="smart-plan-card">
                    <div className="smart-plan-header">
                        <div>
                            <div className="smart-plan-title-row">
                                <Sparkles size={16} />
                                <h3>Smart Planner</h3>
                            </div>
                            <p className="smart-plan-subtitle">
                                Suggestions pulled from your revision queue, syllabus gaps, recent mock patterns, and exam timing.
                            </p>
                        </div>
                        <button className="btn btn-primary btn-sm" onClick={handleApplyAllSuggestions}>
                            <Plus size={14} /> Add All
                        </button>
                    </div>

                    <div className="smart-plan-list">
                        {smartPlan.map((suggestion, index) => (
                            <div key={suggestion.key} className="smart-plan-item">
                                <div className="smart-plan-item-main">
                                    <span className="smart-plan-rank">#{index + 1}</span>
                                    <div className="smart-plan-copy">
                                        <strong>{suggestion.title}</strong>
                                        <span>{suggestion.reason}</span>
                                        <div className="smart-plan-tags">
                                            <span className="tag">{suggestion.type}</span>
                                            {suggestion.subject && <span className="tag"><BookOpen size={10} /> {suggestion.subject}</span>}
                                            {suggestion.outputMetric && suggestion.outputTarget && (
                                                <span className="tag">
                                                    {suggestion.outputTarget} {suggestion.outputMetric}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <button className="btn btn-secondary btn-sm" onClick={() => handleApplySuggestion(suggestion)}>
                                    <Plus size={14} /> Add
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Add Task Form */}
            {showAddTask && (
                <div className="add-task-form card animate-scale-in">
                    <div className="add-task-header">
                        <h3>New Commitment</h3>
                        <button className="btn btn-ghost btn-icon" onClick={() => setShowAddTask(false)}>
                            <X size={16} />
                        </button>
                    </div>

                    <div className="add-task-fields">
                        <input
                            className="input"
                            placeholder="What will you accomplish? (e.g., Solve 25 Polity PYQs)"
                            value={newTask.title}
                            onChange={e => setNewTask({ ...newTask, title: e.target.value })}
                            autoFocus
                            id="task-title-input"
                        />

                        <div className="add-task-row">
                            <div className="add-task-field">
                                <label>Type</label>
                                <select
                                    className="input"
                                    value={newTask.type}
                                    onChange={e => setNewTask({ ...newTask, type: e.target.value })}
                                    id="task-type-select"
                                >
                                    <option value="study">📖 Study</option>
                                    <option value="practice">📝 Practice</option>
                                    <option value="revision">🔄 Revision</option>
                                    <option value="mock">📜 Mock Test</option>
                                </select>
                            </div>

                            <div className="add-task-field">
                                <label>Subject</label>
                                <select
                                    className="input"
                                    value={newTask.subject}
                                    onChange={e => setNewTask({ ...newTask, subject: e.target.value, topic: '' })}
                                    id="task-subject-select"
                                >
                                    <option value="">Select subject</option>
                                    {subjects.map(s => (
                                        <option key={s.id} value={s.name}>{s.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="add-task-field">
                                <label>Topic</label>
                                <select
                                    className="input"
                                    value={newTask.topic}
                                    onChange={e => setNewTask({ ...newTask, topic: e.target.value })}
                                    disabled={!selectedSubject}
                                    id="task-topic-select"
                                >
                                    <option value="">Select topic</option>
                                    {selectedSubject?.topics.map(t => (
                                        <option key={t.id} value={t.name}>{t.name}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="add-task-row">
                            <div className="add-task-field">
                                <label>Output Metric</label>
                                <input
                                    className="input"
                                    placeholder="e.g., Questions, Pages, Topics"
                                    value={newTask.outputMetric}
                                    onChange={e => setNewTask({ ...newTask, outputMetric: e.target.value })}
                                    id="task-metric-input"
                                />
                            </div>
                            <div className="add-task-field">
                                <label>Target</label>
                                <input
                                    className="input"
                                    placeholder="e.g., 25"
                                    value={newTask.outputTarget}
                                    onChange={e => setNewTask({ ...newTask, outputTarget: e.target.value })}
                                    id="task-target-input"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="add-task-actions">
                        <button className="btn btn-secondary" onClick={() => setShowAddTask(false)}>Cancel</button>
                        <button
                            className="btn btn-primary"
                            onClick={handleAddTask}
                            disabled={!newTask.title.trim()}
                            id="save-task-btn"
                        >
                            <Plus size={16} /> Add to Board
                        </button>
                    </div>
                </div>
            )}

            {/* Task List */}
            <div className="task-list stagger-children">
                {todayTasks.length === 0 && !showAddTask ? (
                    <div className="empty-state card">
                        <Target size={48} className="empty-state-icon" />
                        <h3 className="empty-state-title">No commitments planned for today</h3>
                        <p className="empty-state-description">
                            Add your first commitment to start tracking execution. Be specific — "Solve 20 PYQs" not "Study Polity."
                        </p>
                        <button
                            className="btn btn-primary"
                            onClick={() => setShowAddTask(true)}
                            style={{ marginTop: 'var(--space-md)' }}
                        >
                            <Plus size={16} /> Plan Your Day
                        </button>
                    </div>
                ) : (
                    todayTasks.map(task => (
                        <TaskCard
                            key={task.id}
                            task={task}
                            onStatusChange={handleStatusChange}
                            onOutputLog={handleOutputLog}
                            onTimeLogged={handleTimeLogged}
                            onDelete={deleteTask}
                        />
                    ))
                )}
            </div>

            {/* Day Review Modal */}
            {showDayReview && (
                <DayReviewModal
                    tasks={todayTasks}
                    totalFocusTime={totalFocusTime}
                    rate={rate}
                    onClose={() => setShowDayReview(false)}
                />
            )}
        </div>
    )
}

function TaskCard({ task, onStatusChange, onOutputLog, onTimeLogged, onDelete }) {
    const [expanded, setExpanded] = useState(false)
    const [outputValue, setOutputValue] = useState(task.outputActual || '')

    const typeIcons = {
        study: '📖',
        practice: '📝',
        revision: '🔄',
        mock: '📜'
    }

    const statusStyles = {
        done: { bg: 'var(--color-success-bg)', border: 'var(--color-success-border)', color: 'var(--color-success)' },
        skipped: { bg: 'var(--color-danger-bg)', border: 'var(--color-danger-border)', color: 'var(--color-danger)' },
        partial: { bg: 'var(--color-warning-bg)', border: 'var(--color-warning-border)', color: 'var(--color-warning)' },
        pending: { bg: 'transparent', border: 'var(--border-subtle)', color: 'var(--text-secondary)' }
    }

    const style = statusStyles[task.status] || statusStyles.pending
    const timeMinutes = task.timeLogged ? Math.floor(task.timeLogged / 60) : 0

    return (
        <div
            className={`task-card card ${task.status === 'done' ? 'task-done' : ''}`}
            style={{ borderColor: style.border }}
        >
            <div className="task-card-main">
                <div className="task-card-left">
                    <button
                        className={`task-checkbox ${task.status === 'done' ? 'task-checkbox-done' : ''}`}
                        onClick={() => onStatusChange(task.id, task.status === 'done' ? 'pending' : 'done')}
                        id={`task-check-${task.id}`}
                    >
                        {task.status === 'done' && <Check size={14} />}
                    </button>
                    <div className="task-info">
                        <div className="task-title-row">
                            <span className={`task-title ${task.status === 'done' ? 'task-title-done' : ''}`}>
                                {task.title}
                            </span>
                        </div>
                        <div className="task-meta">
                            <span className="tag">{typeIcons[task.type]} {task.type}</span>
                            {task.subject && <span className="tag"><BookOpen size={10} /> {task.subject}</span>}
                            {task.topic && <span className="tag">{task.topic}</span>}
                            {task.outputMetric && task.outputTarget && (
                                <span className="tag target-tag">
                                    🎯 {task.outputTarget} {task.outputMetric}
                                </span>
                            )}
                            {timeMinutes > 0 && (
                                <span className="tag time-tag">
                                    <Timer size={10} /> {timeMinutes}m
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                <div className="task-card-right">
                    {task.status === 'pending' && (
                        <FocusTimer
                            compact
                            onTimeLogged={(seconds) => onTimeLogged(task.id, seconds)}
                        />
                    )}
                    {task.status === 'pending' && (
                        <>
                            <button
                                className="btn btn-sm btn-ghost"
                                onClick={() => onStatusChange(task.id, 'partial')}
                                title="Partial"
                                style={{ color: 'var(--color-warning)' }}
                            >
                                <MinusCircle size={16} />
                            </button>
                            <button
                                className="btn btn-sm btn-ghost"
                                onClick={() => onStatusChange(task.id, 'skipped')}
                                title="Skip"
                                style={{ color: 'var(--color-danger)' }}
                            >
                                <X size={16} />
                            </button>
                        </>
                    )}
                    <button
                        className="btn btn-sm btn-ghost"
                        onClick={() => onDelete(task.id)}
                        title="Delete"
                    >
                        <Trash2 size={14} />
                    </button>
                    <button
                        className="btn btn-sm btn-ghost"
                        onClick={() => setExpanded(!expanded)}
                    >
                        <ChevronDown size={14} style={{
                            transform: expanded ? 'rotate(180deg)' : 'none',
                            transition: 'transform 0.2s'
                        }} />
                    </button>
                </div>
            </div>

            {expanded && (
                <div className="task-expanded animate-fade-in">
                    <div className="task-output-log">
                        <label className="task-output-label">Log Output</label>
                        <div className="task-output-row">
                            <input
                                className="input"
                                placeholder={task.outputMetric ? `Actual ${task.outputMetric} completed` : 'What did you accomplish?'}    
                                value={outputValue}
                                onChange={e => setOutputValue(e.target.value)}
                                onBlur={() => onOutputLog(task.id, outputValue)}
                            />
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

/* ========================================
   DAY REVIEW MODAL
   ======================================== */
function DayReviewModal({ tasks, totalFocusTime, rate, onClose }) {
    const completed = tasks.filter(t => t.status === 'done')
    const skipped = tasks.filter(t => t.status === 'skipped')
    const partial = tasks.filter(t => t.status === 'partial')
    const focusMinutes = Math.floor(totalFocusTime / 60)

    const ratingEmojis = ['😤', '😐', '🙂', '😊', '🔥']
    const [rating, setRating] = useState(null)
    const [wins, setWins] = useState('')
    const [lessons, setLessons] = useState('')
    const [saved, setSaved] = useState(false)
    const [nudge, setNudge] = useState('')
    const [loadingNudge, setLoadingNudge] = useState(false)

    async function handleSave() {
        setSaved(true)
        setLoadingNudge(true)
        const studentData = {
            completed: completed.length,
            skipped: skipped.length,
            partial: partial.length,
            focusMinutes,
            rate,
            wins,
            lessons,
            rating
        }
        const text = await generateDailyNudge(studentData)
        setNudge(text)
        setLoadingNudge(false)
        // In the future, this would persist to dailyLogs
    }

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="day-review-modal animate-scale-in" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h3>Day Review</h3>
                    <button className="btn btn-ghost btn-icon" onClick={onClose}>
                        <X size={18} />
                    </button>
                </div>

                {!saved ? (
                    <div className="day-review-content">
                        {/* Summary Stats */}
                        <div className="review-stats-row">
                            <div className="review-stat">
                                <span className="review-stat-value" style={{ color: 'var(--color-success)' }}>{completed.length}</span>
                                <span className="review-stat-label">Completed</span>
                            </div>
                            <div className="review-stat">
                                <span className="review-stat-value" style={{ color: 'var(--color-warning)' }}>{partial.length}</span>
                                <span className="review-stat-label">Partial</span>
                            </div>
                            <div className="review-stat">
                                <span className="review-stat-value" style={{ color: 'var(--color-danger)' }}>{skipped.length}</span>
                                <span className="review-stat-label">Skipped</span>
                            </div>
                            <div className="review-stat">
                                <span className="review-stat-value" style={{ color: 'var(--accent-primary-light)' }}>{focusMinutes}m</span>
                                <span className="review-stat-label">Focus Time</span>
                            </div>
                        </div>

                        <div className="progress-bar" style={{ marginBottom: 'var(--space-lg)' }}>
                            <div className="progress-bar-fill" style={{ width: `${rate}%` }} />
                        </div>

                        {/* Rating */}
                        <div className="review-section">
                            <label className="review-label">How was your day?</label>
                            <div className="review-emoji-row">
                                {ratingEmojis.map((emoji, i) => (
                                    <button
                                        key={i}
                                        className={`review-emoji-btn ${rating === i ? 'emoji-active' : ''}`}
                                        onClick={() => setRating(i)}
                                    >
                                        {emoji}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Wins */}
                        <div className="review-section">
                            <label className="review-label">Today's observations</label>
                            <textarea
                                className="input"
                                rows={2}
                                placeholder="What went well today?"
                                value={wins}
                                onChange={e => setWins(e.target.value)}
                            />
                        </div>

                        {/* Lessons */}
                        <div className="review-section">
                            <label className="review-label">💡 Lessons Learned</label>
                            <textarea
                                className="input"
                                rows={2}
                                placeholder="What would you do differently?"
                                value={lessons}
                                onChange={e => setLessons(e.target.value)}
                            />
                        </div>

                        <div className="modal-actions">
                            <button className="btn btn-ghost" onClick={onClose}>Skip</button>
                            <button className="btn btn-primary" onClick={handleSave}>
                                <Star size={14} /> Save Review
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="day-review-saved animate-fade-in">
                        <h3>Day logged! Rest well.</h3>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: 'var(--space-md)' }}>
                            Consistency beats intensity. See you tomorrow.
                        </p>
                        {loadingNudge ? (
                            <div style={{ height: '20px', background: 'var(--bg-card-hover)', borderRadius: '4px', margin: '0 24px 16px', animation: 'pulse 1.5s infinite' }} />
                        ) : nudge ? (
                            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', borderTop: '1px solid var(--border-subtle)', paddingTop: '16px', margin: '0 24px 16px' }}>
                                {nudge}
                            </p>
                        ) : null}
                        <button className="btn btn-primary" onClick={onClose}>Close</button>
                    </div>
                )}
            </div>
        </div>
    )
}
