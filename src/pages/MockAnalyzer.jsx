import { useState } from 'react'
import { useData } from '../DataContext'
import {
    ClipboardCheck, Plus, TrendingUp, TrendingDown,
    AlertCircle, Target, X, BarChart3, Calendar,
    Trash2, AlertTriangle, Flag
} from 'lucide-react'
import './MockAnalyzer.css'

const ERROR_TYPES = [
    { id: 'silly', label: 'Silly Mistake', emoji: '🤦', color: 'var(--color-warning)' },
    { id: 'concept', label: 'Concept Gap', emoji: '📚', color: 'var(--color-danger)' },
    { id: 'not_attempted', label: "Didn't Attempt", emoji: '⚪', color: 'var(--text-tertiary)' },
    { id: 'time_pressure', label: 'Time Pressure', emoji: '⌛', color: 'var(--color-info)' }
]

export default function MockAnalyzer() {
    const { mocks, addMock, deleteMock, subjects, formatDate, getErrorPatterns } = useData()
    const [showAddMock, setShowAddMock] = useState(false)
    const [targetScore, setTargetScore] = useState(() => {
        try { return Number(localStorage.getItem('praxis_target_score')) || 140 } catch { return 140 }
    })
    const [targetTotal, setTargetTotal] = useState(() => {
        try { return Number(localStorage.getItem('praxis_target_total')) || 200 } catch { return 200 }
    })
    const [newMock, setNewMock] = useState({
        name: '',
        totalMarks: '',
        obtainedMarks: '',
        totalQuestions: '',
        correct: '',
        wrong: '',
        unattempted: '',
        timeTaken: '',
        sections: [],
        errors: { silly: 0, concept: 0, not_attempted: 0, time_pressure: 0 },
        weakTopics: '',
        notes: '',
        analyzed: true
    })

    const sortedMocks = [...mocks].sort((a, b) => b.date.localeCompare(a.date))
    
    // Safety check for avgScore
    const totalPercentage = mocks.reduce((acc, m) => {
        const pct = m.totalMarks > 0 ? (m.obtainedMarks / m.totalMarks) * 100 : 0
        return acc + pct
    }, 0)
    const avgScore = mocks.length > 0 ? Math.round(totalPercentage / mocks.length) : 0

    const lastMock = sortedMocks[0]
    const prevMock = sortedMocks[1]
    
    // Safety check for trend
    let scoreDelta = 0
    if (lastMock && prevMock) {
        const lastPct = lastMock.totalMarks > 0 ? (lastMock.obtainedMarks / lastMock.totalMarks) : 0
        const prevPct = prevMock.totalMarks > 0 ? (prevMock.obtainedMarks / prevMock.totalMarks) : 0
        scoreDelta = (lastPct - prevPct) * 100
    }

    function handleAddMock() {
        if (!newMock.name || !newMock.totalMarks || !newMock.obtainedMarks) return
        addMock({
            ...newMock,
            totalMarks: Number(newMock.totalMarks),
            obtainedMarks: Number(newMock.obtainedMarks),
            totalQuestions: Number(newMock.totalQuestions) || 0,
            correct: Number(newMock.correct) || 0,
            wrong: Number(newMock.wrong) || 0,
            unattempted: Number(newMock.unattempted) || 0,
            timeTaken: Number(newMock.timeTaken) || 0
        })
        setNewMock({
            name: '', totalMarks: '', obtainedMarks: '', totalQuestions: '', correct: '',
            wrong: '', unattempted: '', timeTaken: '', sections: [],
            errors: { silly: 0, concept: 0, not_attempted: 0, time_pressure: 0 },
            weakTopics: '', notes: '', analyzed: true
        })
        setShowAddMock(false)
    }

    function updateError(type, delta) {
        setNewMock(prev => ({
            ...prev,
            errors: { ...prev.errors, [type]: Math.max(0, prev.errors[type] + delta) }
        }))
    }

    return (
        <div className="page-container">
            <div className="page-header">
                <div className="exec-header">
                    <div>
                        <h1 className="page-title">Mock Test Analyzer</h1>
                        <p className="page-subtitle">
                            Analyze errors. Close loops. Stop repeating mistakes.
                        </p>
                    </div>
                    <button className="btn btn-primary" onClick={() => setShowAddMock(true)} id="add-mock-btn">
                        <Plus size={16} /> Log Mock
                    </button>
                </div>
            </div>

            {/* Stats */}
            <div className="grid-4 stagger-children" style={{ marginBottom: 'var(--space-lg)' }}>
                <div className="glass-card stat-card" id="mock-stat-total">
                    <div className="stat-card-icon" style={{ color: 'var(--accent-primary-light)' }}>
                        <ClipboardCheck size={20} />
                    </div>
                    <div className="stat-label">Total Mocks</div>
                    <div className="stat-value">{mocks.length}</div>
                </div>
                <div className="glass-card stat-card" id="mock-stat-avg">
                    <div className="stat-card-icon" style={{ color: 'var(--color-warning)' }}>
                        <Target size={20} />
                    </div>
                    <div className="stat-label">Avg Score</div>
                    <div className="stat-value">{avgScore}%</div>
                </div>
                <div className="glass-card stat-card" id="mock-stat-last">
                    <div className="stat-card-icon" style={{ color: lastMock ? 'var(--color-success)' : 'var(--text-tertiary)' }}>        
                        <BarChart3 size={20} />
                    </div>
                    <div className="stat-label">Last Score</div>
                    <div className="stat-value">
                        {lastMock ? `${lastMock.totalMarks > 0 ? Math.round((lastMock.obtainedMarks / lastMock.totalMarks) * 100) : 0}%` : '—'}
                    </div>
                </div>
                <div className="glass-card stat-card" id="mock-stat-trend">
                    <div className="stat-card-icon" style={{ color: scoreDelta >= 0 ? 'var(--color-success)' : 'var(--color-danger)' }}>  
                        {scoreDelta >= 0 ? <TrendingUp size={20} /> : <TrendingDown size={20} />}
                    </div>
                    <div className="stat-label">Trend</div>
                    <div className="stat-value" style={{ color: scoreDelta >= 0 ? 'var(--color-success)' : 'var(--color-danger)' }}>      
                        {scoreDelta > 0 ? '+' : ''}{Math.round(scoreDelta)}%
                    </div>
                </div>
            </div>

            {/* Target Benchmark + Error Patterns */}
            <div className="mock-analysis-row">
                <div className="card mock-benchmark-card">
                    <div className="card-header">
                        <h3 className="card-title"><Flag size={16} /> Target Benchmark</h3>
                    </div>
                    <div className="benchmark-body">
                        <div className="benchmark-inputs">
                            <div className="benchmark-field">
                                <label>Target Score</label>
                                <input
                                    className="input" type="number" value={targetScore}
                                    onChange={e => {
                                        setTargetScore(Number(e.target.value))
                                        localStorage.setItem('praxis_target_score', e.target.value)
                                    }}
                                />
                            </div>
                            <span className="benchmark-slash">/</span>
                            <div className="benchmark-field">
                                <label>Total Marks</label>
                                <input
                                    className="input" type="number" value={targetTotal}
                                    onChange={e => {
                                        setTargetTotal(Number(e.target.value))
                                        localStorage.setItem('praxis_target_total', e.target.value)
                                    }}
                                />
                            </div>
                            <span className="benchmark-pct">
                                = {targetTotal > 0 ? Math.round((targetScore / targetTotal) * 100) : 0}%
                            </span>
                        </div>
                        {lastMock && (
                            <div className="benchmark-gap">
                                {(() => {
                                    const lastPct = lastMock.totalMarks > 0 ? (lastMock.obtainedMarks / lastMock.totalMarks) * 100 : 0
                                    const targetPct = targetTotal > 0 ? (targetScore / targetTotal) * 100 : 0
                                    const gap = targetPct - lastPct
                                    return gap > 0 ? (
                                        <span className="gap-badge gap-negative">
                                            <AlertTriangle size={12} /> {Math.round(gap)}% below target
                                        </span>
                                    ) : (
                                        <span className="gap-badge gap-positive">
                                            <Target size={12} /> {Math.abs(Math.round(gap))}% above target 🎯
                                        </span>
                                    )
                                })()}
                            </div>
                        )}
                    </div>
                </div>

                <div className="card mock-patterns-card">
                    <div className="card-header">
                        <h3 className="card-title"><AlertCircle size={16} /> Error Patterns</h3>
                    </div>
                    {(() => {
                        const patterns = getErrorPatterns()
                        if (patterns.length === 0) {
                            return (
                                <p style={{ color: 'var(--text-tertiary)', fontSize: 'var(--font-size-sm)', padding: 'var(--space-sm) 0' }}>
                                    Log mocks with error categorization to see patterns
                                </p>
                            )
                        }
                        return (
                            <div className="patterns-list">
                                {patterns.map((p, i) => (
                                    <div key={p.type} className="pattern-row">
                                        <div className="pattern-label">
                                            <span className="pattern-rank">#{i + 1}</span>
                                            <span className="pattern-name">{ERROR_TYPES.find(e => e.id === p.type)?.emoji} {ERROR_TYPES.find(e => e.id === p.type)?.label || p.type}</span>
                                        </div>
                                        <div className="pattern-bar-wrapper">
                                            <div className="pattern-bar-fill" style={{ width: `${p.percentage}%`, background: ERROR_TYPES.find(e => e.id === p.type)?.color }} />
                                        </div>
                                        <span className="pattern-value">{p.count} ({p.percentage}%)</span>
                                    </div>
                                ))}
                            </div>
                        )
                    })()}
                </div>
            </div>

            {/* Add Mock Form */}
            {showAddMock && (
                <div className="card add-mock-form animate-scale-in" style={{ marginBottom: 'var(--space-lg)' }}>
                    <div className="add-task-header">
                        <h3>Log Mock Test</h3>
                        <button className="btn btn-ghost btn-icon" onClick={() => setShowAddMock(false)}>
                            <X size={16} />
                        </button>
                    </div>

                    <div className="add-task-fields">
                        <input
                            className="input"
                            placeholder="Mock test name (e.g., Vision IAS PT Mock 5)"
                            value={newMock.name}
                            onChange={e => setNewMock({ ...newMock, name: e.target.value })}
                            id="mock-name-input"
                        />

                        <div className="add-task-row">
                            <div className="add-task-field">
                                <label>Total Marks</label>
                                <input className="input" type="number" placeholder="200"
                                    value={newMock.totalMarks}
                                    onChange={e => setNewMock({ ...newMock, totalMarks: e.target.value })}
                                />
                            </div>
                            <div className="add-task-field">
                                <label>Obtained Marks</label>
                                <input className="input" type="number" placeholder="120"
                                    value={newMock.obtainedMarks}
                                    onChange={e => setNewMock({ ...newMock, obtainedMarks: e.target.value })}
                                />
                            </div>
                            <div className="add-task-field">
                                <label>Time (minutes)</label>
                                <input className="input" type="number" placeholder="120"
                                    value={newMock.timeTaken}
                                    onChange={e => setNewMock({ ...newMock, timeTaken: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="add-task-row">
                            <div className="add-task-field">
                                <label>Total Questions</label>
                                <input className="input" type="number" placeholder="100"
                                    value={newMock.totalQuestions}
                                    onChange={e => setNewMock({ ...newMock, totalQuestions: e.target.value })}
                                />
                            </div>
                            <div className="add-task-field">
                                <label>Correct</label>
                                <input className="input" type="number" placeholder="60"
                                    value={newMock.correct}
                                    onChange={e => setNewMock({ ...newMock, correct: e.target.value })}
                                />
                            </div>
                            <div className="add-task-field">
                                <label>Wrong</label>
                                <input className="input" type="number" placeholder="25"
                                    value={newMock.wrong}
                                    onChange={e => setNewMock({ ...newMock, wrong: e.target.value })}
                                />
                            </div>
                            <div className="add-task-field">
                                <label>Unattempted</label>
                                <input className="input" type="number" placeholder="15"
                                    value={newMock.unattempted}
                                    onChange={e => setNewMock({ ...newMock, unattempted: e.target.value })}
                                />
                            </div>
                        </div>

                        {/* Error Categorization */}
                        <div className="error-categorization">
                            <label className="add-task-field" style={{ marginBottom: 'var(--space-sm)' }}>
                                <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                                    Error Categorization
                                </span>
                            </label>
                            <div className="error-types">
                                {ERROR_TYPES.map(type => (
                                    <div key={type.id} className="error-type-row">
                                        <span className="error-type-label">
                                            <span>{type.emoji}</span> {type.label}
                                        </span>
                                        <div className="error-counter">
                                            <button className="counter-btn" onClick={() => updateError(type.id, -1)}>−</button>
                                            <span className="counter-value">{newMock.errors[type.id]}</span>
                                            <button className="counter-btn" onClick={() => updateError(type.id, 1)}>+</button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="add-task-field">
                            <label>Weak Topics (comma-separated)</label>
                            <input className="input" placeholder="Modern India, Fiscal Policy, Trigonometry"
                                value={newMock.weakTopics}
                                onChange={e => setNewMock({ ...newMock, weakTopics: e.target.value })}
                            />
                        </div>

                        <div className="add-task-field">
                            <label>Notes / Learnings</label>
                            <textarea className="input" rows={3} placeholder="What went wrong? What will you fix?"
                                value={newMock.notes}
                                onChange={e => setNewMock({ ...newMock, notes: e.target.value })}
                                style={{ resize: 'vertical' }}
                            />
                        </div>
                    </div>

                    <div className="add-task-actions">
                        <button className="btn btn-secondary" onClick={() => setShowAddMock(false)}>Cancel</button>
                        <button className="btn btn-primary" onClick={handleAddMock}
                            disabled={!newMock.name || !newMock.totalMarks || !newMock.obtainedMarks}
                            id="save-mock-btn"
                        >
                            <Plus size={16} /> Save Analysis
                        </button>
                    </div>
                </div>
            )}

            {/* Mock List */}
            <div className="mock-list stagger-children">
                {sortedMocks.length === 0 && !showAddMock ? (
                    <div className="empty-state card">
                        <ClipboardCheck size={48} className="empty-state-icon" />
                        <h3 className="empty-state-title">No mocks logged yet</h3>
                        <p className="empty-state-description">
                            Log your first mock test to start tracking patterns and closing error loops.
                        </p>
                        <button className="btn btn-primary" onClick={() => setShowAddMock(true)} style={{ marginTop: 'var(--space-md)' }}>
                            <Plus size={16} /> Log Your First Mock
                        </button>
                    </div>
                ) : (
                    sortedMocks.map(mock => (
                        <MockCard key={mock.id} mock={mock} formatDate={formatDate} targetScore={targetScore} targetTotal={targetTotal} onDelete={deleteMock} />
                    ))
                )}
            </div>
        </div>
    )
}

function MockCard({ mock, formatDate, targetScore, targetTotal, onDelete }) {
    const [expanded, setExpanded] = useState(false)
    const percentage = mock.totalMarks > 0 ? Math.round((mock.obtainedMarks / mock.totalMarks) * 100) : 0
    const totalErrors = Object.values(mock.errors || {}).reduce((a, b) => a + b, 0)
    const targetPct = targetTotal > 0 ? Math.round((targetScore / targetTotal) * 100) : 0
    const gap = targetPct - percentage

    return (
        <div className="card mock-card">
            <div className="mock-card-main" onClick={() => setExpanded(!expanded)} style={{ cursor: 'pointer' }}>
                <div className="mock-card-left">
                    <div className={`mock-score-ring ${percentage >= 70 ? 'score-good' : percentage >= 40 ? 'score-avg' : 'score-low'}`}> 
                        <span>{percentage}%</span>
                    </div>
                    <div className="mock-card-info">
                        <span className="mock-name">{mock.name}</span>
                        <div className="mock-card-meta">
                            <span className="tag"><Calendar size={10} /> {formatDate(mock.date)}</span>
                            <span className="tag">{mock.obtainedMarks}/{mock.totalMarks} marks</span>
                            {mock.timeTaken > 0 && <span className="tag">⌛ {mock.timeTaken}min</span>}
                        </div>
                    </div>
                </div>
                {totalErrors > 0 && (
                    <div className="mock-error-summary">
                        {Object.entries(mock.errors || {}).map(([type, count]) => {
                            if (count === 0) return null
                            const config = ERROR_TYPES.find(e => e.id === type)
                            return (
                                <span key={type} className="mock-error-chip" title={config?.label}>
                                    {config?.emoji} {count}
                                </span>
                            )
                        })}
                    </div>
                )}
                <div className="mock-card-actions">
                    {gap > 0 && (
                        <span className="gap-badge gap-negative gap-mini">-{gap}%</span>
                    )}
                    {gap <= 0 && percentage > 0 && (
                        <span className="gap-badge gap-positive gap-mini">+{Math.abs(gap)}%</span>
                    )}
                    <button className="btn btn-ghost btn-icon" onClick={(e) => { e.stopPropagation(); onDelete(mock.id) }} title="Delete">
                        <Trash2 size={14} />
                    </button>
                </div>
            </div>

            {expanded && (
                <div className="mock-expanded animate-fade-in">
                    <div className="mock-detail-grid">
                        {mock.totalQuestions > 0 && (
                            <>
                                <div className="mock-detail">
                                    <span className="mock-detail-label">Correct</span>
                                    <span className="mock-detail-value" style={{ color: 'var(--color-success)' }}>{mock.correct}</span>   
                                </div>
                                <div className="mock-detail">
                                    <span className="mock-detail-label">Wrong</span>
                                    <span className="mock-detail-value" style={{ color: 'var(--color-danger)' }}>{mock.wrong}</span>      
                                </div>
                                <div className="mock-detail">
                                    <span className="mock-detail-label">Unattempted</span>
                                    <span className="mock-detail-value">{mock.unattempted}</span>
                                </div>
                                <div className="mock-detail">
                                    <span className="mock-detail-label">Accuracy</span>
                                    <span className="mock-detail-value">
                                        {mock.correct + mock.wrong > 0 ? Math.round((mock.correct / (mock.correct + mock.wrong)) * 100) : 0}%
                                    </span>
                                </div>
                            </>
                        )}
                    </div>
                    {mock.weakTopics && (
                        <div className="mock-weak-topics">
                            <span className="mock-detail-label">Weak Areas</span>
                            <div className="mock-weak-tags">
                                {mock.weakTopics.split(',').map((t, i) => (
                                    <span key={i} className="badge badge-danger">{t.trim()}</span>
                                ))}
                            </div>
                        </div>
                    )}
                    {mock.notes && (
                        <div className="mock-notes">
                            <span className="mock-detail-label">Notes</span>
                            <p>{mock.notes}</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}