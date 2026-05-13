import { useState } from 'react'
import { useData } from '../DataContext'
import {
    BookOpen, ChevronDown, ChevronRight, Check,
    Circle, Clock, RotateCcw, AlertTriangle, Star,
    FileText, Link2, Save
} from 'lucide-react'
import './SubjectTracker.css'

const STATUS_CONFIG = {
    not_started: { label: 'Not Started', color: 'var(--text-tertiary)', icon: Circle, badge: '' },
    in_progress: { label: 'In Progress', color: 'var(--color-info)', icon: Clock, badge: 'badge-info' },
    completed: { label: 'Completed', color: 'var(--color-success)', icon: Check, badge: 'badge-success' },
    revised: { label: 'Revised', color: 'var(--color-gold)', icon: RotateCcw, badge: 'badge-gold' }
}

function ConfidenceStars({ value, onChange, size = 14 }) {
    const [hover, setHover] = useState(0)
    return (
        <div className="confidence-stars" onMouseLeave={() => setHover(0)}>
            {[1, 2, 3, 4, 5].map(star => (
                <button
                    key={star}
                    className={`star-btn ${star <= (hover || value) ? 'star-filled' : 'star-empty'}`}
                    onMouseEnter={() => setHover(star)}
                    onClick={(e) => { e.stopPropagation(); onChange(star === value ? 0 : star) }}
                    title={`${star}/5 confidence`}
                >
                    <Star size={size} />
                </button>
            ))}
        </div>
    )
}

function getConfidenceColor(avg) {
    if (avg >= 4) return 'var(--color-success)'
    if (avg >= 2.5) return 'var(--color-warning)'
    if (avg > 0) return 'var(--color-danger)'
    return 'var(--text-tertiary)'
}

export default function SubjectTracker() {
    const { getSubjectStats, updateTopicStatus, updateTopicConfidence, updateTopicNotes, selectedExam } = useData()
    const [expandedSubject, setExpandedSubject] = useState(null)
    const [editingNotes, setEditingNotes] = useState(null) // { subjectId, topicId }
    const [notesDraft, setNotesDraft] = useState('')
    const [resourceDraft, setResourceDraft] = useState('')

    const subjectStats = getSubjectStats()
    const overallTopics = subjectStats.reduce((acc, s) => acc + s.total, 0)
    const overallCompleted = subjectStats.reduce((acc, s) => acc + s.completed, 0)
    const overallProgress = overallTopics > 0 ? Math.round((overallCompleted / overallTopics) * 100) : 0

    function handleEditNotes(subjectId, topic) {
        setEditingNotes({ subjectId, topicId: topic.id })
        setNotesDraft(topic.notes || '')
        setResourceDraft(topic.resourceUrl || '')
    }

    function handleSaveNotes() {
        if (editingNotes) {
            updateTopicNotes(editingNotes.subjectId, editingNotes.topicId, notesDraft, resourceDraft)
            setEditingNotes(null)
        }
    }

    function getSubjectConfidence(subject) {
        const rated = subject.topics.filter(t => (t.confidence || 0) > 0)
        if (rated.length === 0) return 0
        return rated.reduce((acc, t) => acc + t.confidence, 0) / rated.length
    }

    return (
        <div className="page-container">
            <div className="page-header">
                <h1 className="page-title">Subject Tracker</h1>
                <p className="page-subtitle">
                    {selectedExam} Syllabus · {overallCompleted}/{overallTopics} topics covered
                </p>
            </div>

            {/* Overall Progress */}
            <div className="glass-card overall-progress" id="overall-progress">
                <div className="overall-progress-header">
                    <div>
                        <span className="stat-label">Overall Syllabus Coverage</span>
                        <div className="overall-progress-value">
                            <span className="stat-value">{overallProgress}%</span>
                        </div>
                    </div>
                    <div className="overall-legend">
                        {Object.entries(STATUS_CONFIG).map(([key, config]) => (
                            <div key={key} className="legend-item">
                                <span className="legend-dot" style={{ background: config.color }} />
                                <span>{config.label}</span>
                            </div>
                        ))}
                    </div>
                </div>
                <div className="progress-bar progress-bar-lg">
                    <div className="progress-bar-fill" style={{ width: `${overallProgress}%` }} />
                </div>
            </div>

            {/* Subject List */}
            <div className="subject-tracker-list stagger-children">
                {subjectStats.map(subject => {
                    const isExpanded = expandedSubject === subject.id
                    const avgConf = getSubjectConfidence(subject)
                    const confColor = getConfidenceColor(avgConf)
                    return (
                        <div key={subject.id} className="subject-tracker-card card" id={`subject-${subject.id}`}>
                            <button
                                className="subject-tracker-header"
                                onClick={() => setExpandedSubject(isExpanded ? null : subject.id)}
                            >
                                <div className="subject-tracker-left">
                                    {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                                    <BookOpen size={18} className="subject-tracker-icon" />
                                    <div className="subject-tracker-info">
                                        <span className="subject-tracker-name">{subject.name}</span>
                                        <span className="subject-tracker-meta">
                                            {subject.completed}/{subject.total} topics · {subject.progress}%
                                        </span>
                                    </div>
                                </div>

                                <div className="subject-tracker-right">
                                    {avgConf > 0 && (
                                        <span className="subject-confidence-badge" style={{ color: confColor, borderColor: confColor + '40' }}>
                                            <Star size={12} /> {avgConf.toFixed(1)}
                                        </span>
                                    )}
                                    <div className="subject-mini-bars">
                                        {subject.topics.map(t => (
                                            <div
                                                key={t.id}
                                                className="mini-bar"
                                                style={{ background: STATUS_CONFIG[t.status]?.color || 'var(--text-tertiary)' }}
                                                title={`${t.name}: ${t.status.replace('_', ' ')}`}
                                            />
                                        ))}
                                    </div>
                                    <span className="subject-tracker-pct">{subject.progress}%</span>
                                </div>
                            </button>

                            {isExpanded && (
                                <div className="subject-topics animate-fade-in">
                                    {subject.topics.map(topic => {
                                        const config = STATUS_CONFIG[topic.status]
                                        const isEditingThis = editingNotes?.subjectId === subject.id && editingNotes?.topicId === topic.id
                                        return (
                                            <div key={topic.id} className="topic-row" id={`topic-${topic.id}`}>
                                                <div className="topic-main-row">
                                                    <div className="topic-info">
                                                        <span className="topic-name">{topic.name}</span>
                                                        {topic.completedDate && (
                                                            <span className="topic-date">Completed {topic.completedDate}</span>
                                                        )}
                                                    </div>
                                                    <div className="topic-controls">
                                                        <ConfidenceStars
                                                            value={topic.confidence || 0}
                                                            onChange={(val) => updateTopicConfidence(subject.id, topic.id, val)}
                                                        />
                                                        <button
                                                            className="btn btn-ghost btn-icon topic-notes-btn"
                                                            onClick={(e) => { e.stopPropagation(); handleEditNotes(subject.id, topic) }}
                                                            title="Notes & Resources"
                                                        >
                                                            <FileText size={14} style={{ color: (topic.notes || topic.resourceUrl) ? 'var(--accent-primary-light)' : 'var(--text-tertiary)' }} />
                                                        </button>
                                                        <select
                                                            className="topic-status-select"
                                                            value={topic.status}
                                                            onChange={e => updateTopicStatus(subject.id, topic.id, e.target.value)}
                                                            style={{
                                                                color: config.color,
                                                                borderColor: config.color + '40'
                                                            }}
                                                        >
                                                            <option value="not_started">⚪ Not Started</option>
                                                            <option value="in_progress">🔵 In Progress</option>
                                                            <option value="completed">🟢 Completed</option>
                                                            <option value="revised">🟣 Revised</option>
                                                        </select>
                                                    </div>
                                                </div>

                                                {/* Notes/Resource Editor */}
                                                {isEditingThis && (
                                                    <div className="topic-notes-editor animate-fade-in" onClick={e => e.stopPropagation()}>
                                                        <div className="topic-notes-field">
                                                            <label><FileText size={12} /> Notes</label>
                                                            <textarea
                                                                className="input"
                                                                rows={2}
                                                                placeholder="Key points, formulas, mnemonics..."
                                                                value={notesDraft}
                                                                onChange={e => setNotesDraft(e.target.value)}
                                                            />
                                                        </div>
                                                        <div className="topic-notes-field">
                                                            <label><Link2 size={12} /> Resource Link</label>
                                                            <input
                                                                className="input"
                                                                placeholder="https://..."
                                                                value={resourceDraft}
                                                                onChange={e => setResourceDraft(e.target.value)}
                                                            />
                                                        </div>
                                                        <div className="topic-notes-actions">
                                                            <button className="btn btn-sm btn-ghost" onClick={() => setEditingNotes(null)}>Cancel</button>
                                                            <button className="btn btn-sm btn-primary" onClick={handleSaveNotes}>
                                                                <Save size={12} /> Save
                                                            </button>
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Show saved notes preview (when not editing) */}
                                                {!isEditingThis && (topic.notes || topic.resourceUrl) && (
                                                    <div className="topic-notes-preview">
                                                        {topic.notes && <span className="notes-preview-text"><FileText size={10} /> {topic.notes.length > 80 ? topic.notes.slice(0, 80) + '…' : topic.notes}</span>}
                                                        {topic.resourceUrl && (
                                                            <a href={topic.resourceUrl} target="_blank" rel="noopener noreferrer" className="notes-preview-link" onClick={e => e.stopPropagation()}>
                                                                <Link2 size={10} /> Resource
                                                            </a>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        )
                                    })}
                                </div>
                            )}
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
