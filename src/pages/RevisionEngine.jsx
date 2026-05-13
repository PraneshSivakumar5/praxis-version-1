import { useState } from 'react'
import { useData } from '../DataContext'
import {
    RotateCcw, Check, X, AlertTriangle, Clock,
    Calendar, BookOpen, Brain, ChevronRight,
    Plus, Trash2, CalendarClock, FileText
} from 'lucide-react'
import './RevisionEngine.css'

const REVISION_TYPES = ['Quick', 'Deep', 'Mock', 'Flashcards']
const PRIORITIES = ['Low', 'Medium', 'High']

export default function RevisionEngine() {
    const {
        revisions, subjects, completeRevision, skipRevision,
        addRevision, deleteRevision, rescheduleRevision,
        getDueRevisions, getToday, formatDate
    } = useData()

    const [filter, setFilter] = useState('due')
    const [qualityModal, setQualityModal] = useState(null)
    const [showAddModal, setShowAddModal] = useState(false)
    const [rescheduleModal, setRescheduleModal] = useState(null)
    const [rescheduleDate, setRescheduleDate] = useState('')

    const today = getToday()
    const dueRevisions = getDueRevisions()
    const overdueRevisions = revisions.filter(r => r.dueDate < today && r.status === 'pending')
    const dueToday = revisions.filter(r => r.dueDate === today && r.status === 'pending')
    const upcoming = revisions.filter(r => r.dueDate > today && r.status === 'pending')
    const completedRevisions = revisions.filter(r => r.status === 'completed')
    const skippedRevisions = revisions.filter(r => r.status === 'skipped')

    const filtered = filter === 'due' ? dueToday
        : filter === 'overdue' ? overdueRevisions
            : filter === 'upcoming' ? upcoming
                : filter === 'completed' ? completedRevisions
                    : revisions

    function handleComplete(revisionId) {
        setQualityModal(revisionId)
    }

    function submitQuality(quality) {
        completeRevision(qualityModal, quality)
        setQualityModal(null)
    }

    function handleReschedule(revisionId) {
        const rev = revisions.find(r => r.id === revisionId)
        setRescheduleDate(rev?.dueDate || today)
        setRescheduleModal(revisionId)
    }

    function submitReschedule() {
        if (rescheduleModal && rescheduleDate) {
            rescheduleRevision(rescheduleModal, rescheduleDate)
            setRescheduleModal(null)
            setRescheduleDate('')
        }
    }

    function handleDelete(revisionId) {
        deleteRevision(revisionId)
    }

    // KPI calculations
    const complianceTotal = completedRevisions.length + dueRevisions.length + skippedRevisions.length
    const complianceRate = complianceTotal > 0
        ? Math.round((completedRevisions.length / complianceTotal) * 100)
        : 100

    return (
        <div className="page-container">
            <div className="page-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                <div>
                    <h1 className="page-title">Revision Engine</h1>
                    <p className="page-subtitle">
                        Spaced repetition at the topic level. Never forget what you studied.
                    </p>
                </div>
                <button
                    className="btn btn-primary"
                    onClick={() => setShowAddModal(true)}
                    id="add-revision-btn"
                >
                    <Plus size={16} /> Add Revision
                </button>
            </div>

            {/* Stats */}
            <div className="grid-4 stagger-children" style={{ marginBottom: 'var(--space-lg)' }}>
                <div className="glass-card stat-card" id="rev-stat-due">
                    <div className="stat-card-icon" style={{ color: dueToday.length > 0 ? 'var(--color-warning)' : 'var(--color-success)' }}>
                        <AlertTriangle size={20} />
                    </div>
                    <div className="stat-label">Due Today</div>
                    <div className="stat-value" style={{ color: dueToday.length > 0 ? 'var(--color-warning)' : 'var(--color-success)' }}>
                        {dueToday.length}
                    </div>
                </div>
                <div className="glass-card stat-card" id="rev-stat-overdue">
                    <div className="stat-card-icon" style={{ color: overdueRevisions.length > 0 ? 'var(--color-danger)' : 'var(--color-success)' }}>
                        <Clock size={20} />
                    </div>
                    <div className="stat-label">Overdue</div>
                    <div className="stat-value" style={{ color: overdueRevisions.length > 0 ? 'var(--color-danger)' : 'var(--color-success)' }}>
                        {overdueRevisions.length}
                    </div>
                </div>
                <div className="glass-card stat-card" id="rev-stat-completed">
                    <div className="stat-card-icon" style={{ color: 'var(--color-success)' }}>
                        <Check size={20} />
                    </div>
                    <div className="stat-label">Completed</div>
                    <div className="stat-value">{completedRevisions.length}</div>
                </div>
                <div className="glass-card stat-card" id="rev-stat-rate">
                    <div className="stat-card-icon" style={{ color: 'var(--accent-primary-light)' }}>
                        <Brain size={20} />
                    </div>
                    <div className="stat-label">Compliance</div>
                    <div className="stat-value">{complianceRate}%</div>
                </div>
            </div>

            {/* Filter Tabs */}
            <div className="revision-tabs">
                <button
                    className={`revision-tab ${filter === 'due' ? 'revision-tab-active' : ''}`}
                    onClick={() => setFilter('due')}
                >
                    Due Now
                    {dueToday.length > 0 && <span className="revision-tab-count">{dueToday.length}</span>}
                </button>
                <button
                    className={`revision-tab ${filter === 'overdue' ? 'revision-tab-active' : ''}`}
                    onClick={() => setFilter('overdue')}
                >
                    Overdue
                    {overdueRevisions.length > 0 && <span className="revision-tab-count">{overdueRevisions.length}</span>}
                </button>
                <button
                    className={`revision-tab ${filter === 'upcoming' ? 'revision-tab-active' : ''}`}
                    onClick={() => setFilter('upcoming')}
                >
                    Upcoming
                </button>
                <button
                    className={`revision-tab ${filter === 'completed' ? 'revision-tab-active' : ''}`}
                    onClick={() => setFilter('completed')}
                >
                    Completed
                </button>
                <button
                    className={`revision-tab ${filter === 'all' ? 'revision-tab-active' : ''}`}
                    onClick={() => setFilter('all')}
                >
                    All
                </button>
            </div>

            {/* Revision List */}
            <div className="revision-list stagger-children">
                {filtered.length === 0 ? (
                    <div className="empty-state card">
                        <RotateCcw size={48} className="empty-state-icon" />
                        <h3 className="empty-state-title">
                            {filter === 'due' ? 'No revisions due today!' :
                                filter === 'overdue' ? 'No overdue revisions!' :
                                    'No revisions yet'}
                        </h3>
                        <p className="empty-state-description">
                            {filter === 'due' || filter === 'overdue'
                                ? 'Great job! Add revisions manually or complete topics in the Subject Tracker.'
                                : 'Click "+ Add Revision" to schedule your first revision.'}
                        </p>
                    </div>
                ) : (
                    filtered.map(revision => (
                        <RevisionCard
                            key={revision.id}
                            revision={revision}
                            onComplete={handleComplete}
                            onSkip={skipRevision}
                            onReschedule={handleReschedule}
                            onDelete={handleDelete}
                            today={today}
                            formatDate={formatDate}
                        />
                    ))
                )}
            </div>

            {/* Quality Modal */}
            {qualityModal && (
                <div className="modal-overlay" onClick={() => setQualityModal(null)}>
                    <div className="quality-modal animate-scale-in" onClick={e => e.stopPropagation()}>
                        <h3>How was the revision?</h3>
                        <p>Rate the difficulty to optimize future scheduling.</p>
                        <div className="quality-options">
                            <button className="quality-btn quality-easy" onClick={() => submitQuality('easy')}>
                                <span className="quality-emoji">😊</span>
                                <span>Easy</span>
                                <span className="quality-hint">Recalled instantly</span>
                            </button>
                            <button className="quality-btn quality-medium" onClick={() => submitQuality('medium')}>
                                <span className="quality-emoji">🤔</span>
                                <span>Medium</span>
                                <span className="quality-hint">Took some effort</span>
                            </button>
                            <button className="quality-btn quality-hard" onClick={() => submitQuality('hard')}>
                                <span className="quality-emoji">😤</span>
                                <span>Hard</span>
                                <span className="quality-hint">Could barely recall</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Add Revision Modal */}
            {showAddModal && (
                <AddRevisionModal
                    subjects={subjects}
                    today={today}
                    onSubmit={(data) => { addRevision(data); setShowAddModal(false) }}
                    onClose={() => setShowAddModal(false)}
                />
            )}

            {/* Reschedule Modal */}
            {rescheduleModal && (
                <div className="modal-overlay" onClick={() => setRescheduleModal(null)}>
                    <div className="reschedule-modal animate-scale-in" onClick={e => e.stopPropagation()}>
                        <h3>Reschedule Revision</h3>
                        <p>Pick a new date for this revision.</p>
                        <div className="form-group">
                            <label className="form-label">New Date</label>
                            <input
                                type="date"
                                className="input"
                                value={rescheduleDate}
                                onChange={e => setRescheduleDate(e.target.value)}
                                min={today}
                            />
                        </div>
                        <div className="modal-actions">
                            <button className="btn btn-ghost" onClick={() => setRescheduleModal(null)}>Cancel</button>
                            <button className="btn btn-primary" onClick={submitReschedule}>
                                <CalendarClock size={14} /> Reschedule
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

/* ========================================
   ADD REVISION MODAL COMPONENT
   ======================================== */
function AddRevisionModal({ subjects, today, onSubmit, onClose }) {
    const [form, setForm] = useState({
        subjectId: '',
        subjectName: '',
        topicName: '',
        dueDate: today,
        revisionType: 'Quick',
        priority: 'Medium',
        notes: ''
    })

    function handleSubjectChange(e) {
        const subjectId = e.target.value
        const subject = subjects.find(s => s.id === subjectId)
        setForm(prev => ({
            ...prev,
            subjectId,
            subjectName: subject ? subject.name : ''
        }))
    }

    function handleSubmit(e) {
        e.preventDefault()
        if (!form.topicName.trim() || !form.dueDate) return
        onSubmit(form)
    }

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="add-revision-modal animate-scale-in" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h3>Add New Revision</h3>
                    <button className="btn btn-ghost btn-icon" onClick={onClose}>
                        <X size={18} />
                    </button>
                </div>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">Subject</label>
                        <select
                            className="input"
                            value={form.subjectId}
                            onChange={handleSubjectChange}
                        >
                            <option value="">— Select subject —</option>
                            {subjects.map(s => (
                                <option key={s.id} value={s.id}>{s.name}</option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Topic Name *</label>
                        <input
                            className="input"
                            type="text"
                            placeholder="e.g. Fundamental Rights"
                            value={form.topicName}
                            onChange={e => setForm(prev => ({ ...prev, topicName: e.target.value }))}
                            required
                        />
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label className="form-label">Revision Date *</label>
                            <input
                                className="input"
                                type="date"
                                value={form.dueDate}
                                onChange={e => setForm(prev => ({ ...prev, dueDate: e.target.value }))}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Revision Type</label>
                            <select
                                className="input"
                                value={form.revisionType}
                                onChange={e => setForm(prev => ({ ...prev, revisionType: e.target.value }))}
                            >
                                {REVISION_TYPES.map(t => (
                                    <option key={t} value={t}>{t}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Priority</label>
                        <div className="priority-selector">
                            {PRIORITIES.map(p => (
                                <button
                                    key={p}
                                    type="button"
                                    className={`priority-option priority-${p.toLowerCase()} ${form.priority === p ? 'priority-active' : ''}`}
                                    onClick={() => setForm(prev => ({ ...prev, priority: p }))}
                                >
                                    {p}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Notes <span style={{ color: 'var(--text-tertiary)' }}>(optional)</span></label>
                        <textarea
                            className="input revision-notes-input"
                            placeholder="Any additional notes..."
                            value={form.notes}
                            onChange={e => setForm(prev => ({ ...prev, notes: e.target.value }))}
                            rows={3}
                        />
                    </div>

                    <div className="modal-actions">
                        <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
                        <button type="submit" className="btn btn-primary">
                            <Plus size={14} /> Add Revision
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}

/* ========================================
   REVISION CARD COMPONENT
   ======================================== */
function RevisionCard({ revision, onComplete, onSkip, onReschedule, onDelete, today, formatDate }) {
    const isOverdue = revision.dueDate < today && revision.status === 'pending'
    const isDueToday = revision.dueDate === today && revision.status === 'pending'
    const intervalLabels = { 1: 'Day 1', 2: '+2d', 3: 'Day 3', 7: 'Day 7', 14: '+14d', 21: 'Day 21', 60: 'Day 60' }

    const typeColors = {
        Quick: 'var(--color-info)',
        Deep: 'var(--accent-secondary)',
        Mock: 'var(--color-warning)',
        Flashcards: 'var(--color-success)'
    }

    const priorityColors = {
        Low: 'var(--color-success)',
        Medium: 'var(--color-warning)',
        High: 'var(--color-danger)'
    }

    return (
        <div className={`revision-card card ${isOverdue ? 'revision-overdue' : ''} ${revision.status === 'completed' ? 'revision-done' : ''}`}>
            <div className="revision-card-left">
                <div className={`revision-interval ${isOverdue ? 'revision-interval-overdue' : isDueToday ? 'revision-interval-today' : ''}`}>
                    {revision.interval ? (intervalLabels[revision.interval] || `Day ${revision.interval}`) : '—'}
                </div>
                <div className="revision-card-info">
                    <span className="revision-topic">{revision.topicName}</span>
                    <div className="revision-card-meta">
                        <span className="tag"><BookOpen size={10} /> {revision.subjectName}</span>
                        <span className="tag"><Calendar size={10} /> Due: {formatDate(revision.dueDate)}</span>
                        {revision.revisionType && (
                            <span className="badge badge-accent revision-type-badge" style={{
                                borderColor: typeColors[revision.revisionType] || 'var(--border-accent)',
                                color: typeColors[revision.revisionType] || 'var(--accent-primary-light)',
                                background: `${typeColors[revision.revisionType] || 'var(--accent-primary)'}15`
                            }}>
                                {revision.revisionType}
                            </span>
                        )}
                        {revision.priority && (
                            <span className="priority-dot" style={{ background: priorityColors[revision.priority] }} title={`${revision.priority} priority`} />
                        )}
                        {revision.quality && (
                            <span className={`badge badge-${revision.quality === 'easy' ? 'success' : revision.quality === 'medium' ? 'warning' : 'danger'}`}>
                                {revision.quality}
                            </span>
                        )}
                    </div>
                    {revision.notes && (
                        <div className="revision-notes-preview">
                            <FileText size={10} /> {revision.notes.length > 60 ? revision.notes.slice(0, 60) + '…' : revision.notes}
                        </div>
                    )}
                </div>
            </div>
            {revision.status === 'pending' && (
                <div className="revision-card-actions">
                    <button
                        className="btn btn-sm btn-primary"
                        onClick={() => onComplete(revision.id)}
                        title="Mark as completed"
                    >
                        <Check size={14} /> Done
                    </button>
                    <button
                        className="btn btn-sm btn-secondary"
                        onClick={() => onReschedule(revision.id)}
                        title="Reschedule"
                    >
                        <CalendarClock size={14} />
                    </button>
                    <button
                        className="btn btn-sm btn-ghost"
                        onClick={() => onDelete(revision.id)}
                        style={{ color: 'var(--color-danger)' }}
                        title="Delete"
                    >
                        <Trash2 size={14} />
                    </button>
                </div>
            )}
            {revision.status === 'completed' && (
                <span className="badge badge-success">✓ Revised</span>
            )}
            {revision.status === 'skipped' && (
                <span className="badge badge-danger">Skipped</span>
            )}
        </div>
    )
}