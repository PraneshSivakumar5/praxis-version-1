import { useState, useEffect } from 'react'
import { useData } from '../DataContext'
import { aiCache } from '../lib/aiCache'
import { analyzeSyllabusPacing, generateProgressReport, comparePeriods } from '../lib/gemini'
import {
    BarChart3, TrendingUp, Target, Calendar,
    CheckCircle, XCircle, Clock, Flame, Zap,
    BookOpen, RotateCcw, PieChart, Activity, Download, ArrowRight
} from 'lucide-react'
import './Analytics.css'

const CHART_COLORS = [
    'var(--accent-primary-light)',
    'var(--color-success)',
    'var(--color-warning)',
    'var(--color-info)',
    'var(--color-danger)',
    '#f472b6',
    '#a78bfa',
    '#34d399',
]

export default function Analytics() {
    const {
        tasks, mocks, revisions, getDisciplineScore,
        getSubjectStats, getWeeklyStats, selectedExam,
        getDisciplineHistory, getSubjectTimeDistribution, getMockTrend,
        examDate, getDaysToExam
    } = useData()

    const [pacing, setPacing] = useState(null)
    const [pacingLoading, setPacingLoading] = useState(true)
    const [report, setReport] = useState(null)
    const [reportLoading, setReportLoading] = useState(false)
    const [compare, setCompare] = useState(null)
    const [compareLoading, setCompareLoading] = useState(false)

    const daysToExam = getDaysToExam()

    const discipline = getDisciplineScore()
    const subjectStats = getSubjectStats()
    const weeklyStats = getWeeklyStats()
    const disciplineHistory = getDisciplineHistory(30)
    const subjectDist = getSubjectTimeDistribution()
    const mockTrend = getMockTrend()

    // Aggregate stats
    const totalTasksEver = tasks.length
    const totalCompleted = tasks.filter(t => t.status === 'done').length
    const totalSkipped = tasks.filter(t => t.status === 'skipped').length
    const overallRate = totalTasksEver > 0 ? Math.round((totalCompleted / totalTasksEver) * 100) : 0

    const totalRevisions = revisions.length
    const completedRevisions = revisions.filter(r => r.status === 'completed').length
    const revisionRate = totalRevisions > 0 ? Math.round((completedRevisions / totalRevisions) * 100) : 0

    const totalMocks = mocks.length

    // Weekly comparison
    const thisWeekTasks = weeklyStats.reduce((acc, d) => acc + d.completed, 0)
    const thisWeekTotal = weeklyStats.reduce((acc, d) => acc + d.total, 0)
    const thisWeekRate = thisWeekTotal > 0 ? Math.round((thisWeekTasks / thisWeekTotal) * 100) : 0

    // Subject heatmap data
    const heatmapData = subjectStats.map(s => ({
        name: s.name,
        progress: s.progress,
        completed: s.completed,
        total: s.total,
        level: s.progress >= 80 ? 'strong' : s.progress >= 40 ? 'moderate' : s.progress > 0 ? 'weak' : 'untouched'
    }))

    const scoreColor = discipline.score >= 81 ? 'var(--score-elite)'
        : discipline.score >= 61 ? 'var(--score-disciplined)'
            : discipline.score >= 31 ? 'var(--score-inconsistent)'
                : 'var(--score-critical)'

    // Trend data
    const maxScore = Math.max(...disciplineHistory.map(d => d.score), 1)

    useEffect(() => {
        let mounted = true
        async function fetchPacing() {
            if (!subjectStats.length) {
                if (mounted) setPacingLoading(false)
                return
            }
            const cached = aiCache.get('syllabus_pacing')
            if (cached) {
                if (mounted) { setPacing(cached); setPacingLoading(false) }
                return
            }
            const result = await analyzeSyllabusPacing(subjectStats, examDate, daysToExam)
            aiCache.set('syllabus_pacing', result, 24 * 60 * 60 * 1000)
            if (mounted) { setPacing(result); setPacingLoading(false) }
        }
        fetchPacing()
        return () => { mounted = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [subjectStats.length, examDate, daysToExam])

    async function handleGenerateReport() {
        setReportLoading(true)
        const studentData = { disciplineScore: discipline.score, overallRate, revisionRate, subjects: heatmapData }
        const result = await generateProgressReport(studentData)
        setReport(result)
        setReportLoading(false)
    }

    async function handleComparePeriods() {
        setCompareLoading(true)
        const d14 = getDisciplineHistory(14)
        if (d14.length < 14) {
             setCompare({ metrics: [], insight: "Need 14 days of data to run comparison." })
             setCompareLoading(false)
             return
        }
        const recent = d14.slice(-7)
        const older = d14.slice(0, 7)
        const period1Data = { period: "Last 7 days", avgScore: Math.round(recent.reduce((a, b) => a + b.score, 0) / 7), maxScore: Math.max(...recent.map(d => d.score)) }
        const period2Data = { period: "Previous 7 days", avgScore: Math.round(older.reduce((a, b) => a + b.score, 0) / 7), maxScore: Math.max(...older.map(d => d.score)) }
        
        const result = await comparePeriods(period1Data, period2Data)
        setCompare(result)
        setCompareLoading(false)
    }

    return (
        <div className="page-container">
            <div className="page-header">
                <h1 className="page-title">Progress Analytics</h1>
                <p className="page-subtitle">
                    {selectedExam} · All-time execution data
                </p>
            </div>

            {/* Discipline Score Hero */}
            <div className="glass-card analytics-hero" id="analytics-hero">
                <div className="hero-score-section">
                    <div className="hero-score-ring" style={{ borderColor: scoreColor }}>
                        <span className="hero-score-value" style={{ color: scoreColor }}>{discipline.score}</span>
                        <span className="hero-score-label">Discipline</span>
                    </div>
                    <div className="hero-score-info">
                        <span className="badge" style={{
                            background: `${scoreColor}15`, color: scoreColor,
                            borderColor: `${scoreColor}30`, fontSize: '14px', padding: '6px 16px'
                        }}>
                            {discipline.level}
                        </span>
                        <p className="hero-score-desc">
                            {discipline.level === 'Elite' && 'Outstanding consistency. You are highly aligned with the plan.'}
                            {discipline.level === 'Disciplined' && 'Solid execution rate. Push for Elite by improving completion adherence.'}
                            {discipline.level === 'Inconsistent' && 'Your output fluctuates. Focus on honoring daily commitments consistently.'}
                            {discipline.level === 'Critical' && 'Execution has stalled. Start small — commit to 3 tasks daily.'}
                        </p>
                    </div>
                </div>
            </div>

            {/* All-time Stats */}
            <div className="grid-4 stagger-children" style={{ marginBottom: 'var(--space-lg)' }}>
                <div className="glass-card stat-card">
                    <div className="stat-card-icon" style={{ color: 'var(--color-success)' }}>
                        <CheckCircle size={20} />
                    </div>
                    <div className="stat-label">Commitments Honored</div>
                    <div className="stat-value">{totalCompleted}</div>
                    <span className="stat-delta stat-delta-up">{overallRate}% execution rate</span>
                </div>
                <div className="glass-card stat-card">
                    <div className="stat-card-icon" style={{ color: 'var(--accent-primary-light)' }}>
                        <RotateCcw size={20} />
                    </div>
                    <div className="stat-label">Revisions Done</div>
                    <div className="stat-value">{completedRevisions}</div>
                    <span className="stat-delta">{revisionRate}% adherence</span>
                </div>
                <div className="glass-card stat-card">
                    <div className="stat-card-icon" style={{ color: 'var(--color-info)' }}>
                        <Target size={20} />
                    </div>
                    <div className="stat-label">Mocks Analyzed</div>
                    <div className="stat-value">{totalMocks}</div>
                </div>
            </div>

            <div className="analytics-grid">
                {/* 30-Day Discipline Trend */}
                <div className="card analytics-card" id="analytics-trend">
                    <div className="card-header">
                        <h3 className="card-title"><Activity size={16} /> Discipline Trend</h3>
                        <span className="badge badge-accent">30 days</span>
                    </div>
                    <div className="trend-chart">
                        <div className="trend-y-axis">
                            <span>100</span>
                            <span>50</span>
                            <span>0</span>
                        </div>
                        <div className="trend-bars">
                            {disciplineHistory.map((day, i) => (
                                <div
                                    key={day.date}
                                    className="trend-bar"
                                    style={{ height: `${(day.score / 100) * 100}%` }}
                                    title={`${day.date}: ${day.score}`}
                                />
                            ))}
                        </div>
                    </div>
                    <div className="trend-x-labels">
                        <span>{disciplineHistory[0]?.date?.slice(5)}</span>
                        <span>{disciplineHistory[Math.floor(disciplineHistory.length / 2)]?.date?.slice(5)}</span>
                        <span>{disciplineHistory[disciplineHistory.length - 1]?.date?.slice(5)}</span>
                    </div>
                </div>

                {/* Syllabus Pacing AI Card */}
                {!pacingLoading && pacing && (
                    <div className="card analytics-card" style={{ padding: '16px', background: 'var(--bg-card)', border: `1px solid ${pacing.status === 'significantly_behind' ? 'var(--color-danger-border)' : pacing.status === 'behind' ? 'var(--color-warning-border)' : 'var(--color-success-border)'}` }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Calendar size={16} style={{ color: pacing.status === 'significantly_behind' ? 'var(--color-danger)' : pacing.status === 'behind' ? 'var(--color-warning)' : 'var(--color-success)' }} />
                            <span style={{ fontWeight: '500', color: pacing.status === 'significantly_behind' ? 'var(--color-danger)' : pacing.status === 'behind' ? 'var(--color-warning)' : 'var(--color-success)' }}>
                                {pacing.message}
                            </span>
                        </div>
                    </div>
                )}

                {/* Weekly Execution Chart */}
                <div className="card analytics-card" id="analytics-weekly">
                    <div className="card-header">
                        <h3 className="card-title">This Week's Execution</h3>
                        <span className="badge badge-accent">{thisWeekRate}% avg</span>
                    </div>
                    <div className="analytics-weekly-chart">
                        {weeklyStats.map(day => (
                            <div key={day.date} className="analytics-bar-col">
                                <div className="analytics-bar-stack">
                                    <div className="analytics-bar-bg">
                                        <div
                                            className="analytics-bar-fill"
                                            style={{ height: `${day.rate}%` }}
                                        />
                                    </div>
                                </div>
                                <div className="analytics-bar-info">
                                    <span className="analytics-bar-day">{day.day}</span>
                                    <span className="analytics-bar-date">{day.label}</span>
                                </div>
                                <span className="analytics-bar-rate">{day.completed}/{day.total}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Subject Time Distribution */}
                <div className="card analytics-card" id="analytics-distribution">
                    <div className="card-header">
                        <h3 className="card-title"><PieChart size={16} /> Subject Distribution</h3>
                        <span className="badge badge-accent">{subjectDist.length} subjects</span>
                    </div>
                    {subjectDist.length > 0 ? (
                        <div className="dist-chart">
                            {subjectDist.map((item, i) => (
                                <div key={item.name} className="dist-row">
                                    <div className="dist-label">
                                        <span className="dist-dot" style={{ background: CHART_COLORS[i % CHART_COLORS.length] }} />
                                        <span className="dist-name">{item.name}</span>
                                    </div>
                                    <div className="dist-bar-wrapper">
                                        <div
                                            className="dist-bar-fill"
                                            style={{
                                                width: `${item.percentage}%`,
                                                background: CHART_COLORS[i % CHART_COLORS.length]
                                            }}
                                        />
                                    </div>
                                    <span className="dist-value">{item.count} <span className="dist-pct">({item.percentage}%)</span></span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="empty-state" style={{ padding: 'var(--space-lg)' }}>
                            <PieChart size={32} className="empty-state-icon" />
                            <p className="empty-state-title">No data yet</p>
                            <p className="empty-state-description">Complete commitments with subjects to see distribution</p>
                        </div>
                    )}
                </div>

                {/* Mock Score Progression */}
                <div className="card analytics-card" id="analytics-mocks">
                    <div className="card-header">
                        <h3 className="card-title"><TrendingUp size={16} /> Mock Progression</h3>
                        <span className="badge badge-accent">{mockTrend.length} mocks</span>
                    </div>
                    {mockTrend.length > 0 ? (
                        <div className="mock-trend-chart">
                            <div className="mock-trend-bars">
                                {mockTrend.map((m, i) => (
                                    <div key={i} className="mock-trend-col">
                                        <div className="mock-trend-bar-wrapper">
                                            <div
                                                className="mock-trend-bar-fill"
                                                style={{
                                                    height: `${m.percentage}%`,
                                                    background: m.percentage >= 60 ? 'var(--color-success)' : m.percentage >= 40 ? 'var(--color-warning)' : 'var(--color-danger)'
                                                }}
                                            />
                                        </div>
                                        <span className="mock-trend-pct">{m.percentage}%</span>
                                        <span className="mock-trend-label">{m.date?.slice(5)}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="empty-state" style={{ padding: 'var(--space-lg)' }}>
                            <Target size={32} className="empty-state-icon" />
                            <p className="empty-state-title">No mocks logged</p>
                            <p className="empty-state-description">Log mock tests to track score progression</p>
                        </div>
                    )}
                </div>

                {/* Subject Heatmap */}
                <div className="card analytics-card" id="analytics-heatmap">
                    <div className="card-header">
                        <h3 className="card-title">Subject Heatmap</h3>
                        <div className="heatmap-legend">
                            <span className="heatmap-legend-item"><span className="heatmap-dot heatmap-strong" /> Strong</span>
                            <span className="heatmap-legend-item"><span className="heatmap-dot heatmap-moderate" /> Moderate</span>
                            <span className="heatmap-legend-item"><span className="heatmap-dot heatmap-weak" /> Weak</span>
                            <span className="heatmap-legend-item"><span className="heatmap-dot heatmap-untouched" /> Untouched</span>
                        </div>
                    </div>
                    <div className="heatmap-grid">
                        {heatmapData.map(subject => (
                            <div key={subject.name} className={`heatmap-cell heatmap-${subject.level}`}>
                                <span className="heatmap-name">{subject.name}</span>
                                <span className="heatmap-pct">{subject.progress}%</span>
                                <span className="heatmap-detail">{subject.completed}/{subject.total}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Execution Insights */}
                <div className="card analytics-card analytics-insights" id="analytics-insights">
                    <div className="card-header">
                        <h3 className="card-title">Execution Insights</h3>
                    </div>
                    <div className="insights-list">
                        {totalSkipped > 0 && (
                            <div className="insight-item insight-warning">
                                <XCircle size={16} />
                                <span>You've skipped <strong>{totalSkipped}</strong> commitments total. Identify patterns — are certain subjects being avoided?</span>
                            </div>
                        )}
                        {discipline.revisionRate < 80 && totalRevisions > 0 && (
                            <div className="insight-item insight-danger">
                                <RotateCcw size={16} />
                                <span>Revision compliance is at <strong>{discipline.revisionRate}%</strong>. Below 80% means you're losing retention.</span>
                            </div>
                        )}

                        {heatmapData.some(s => s.level === 'untouched') && (
                            <div className="insight-item insight-info">
                                <BookOpen size={16} />
                                <span><strong>{heatmapData.filter(s => s.level === 'untouched').length}</strong> subjects untouched. Map these into your weekly plan.</span>
                            </div>
                        )}
                        {totalTasksEver === 0 && (
                            <div className="insight-item insight-info">
                                <Zap size={16} />
                                <span>Start logging daily commitments to generate meaningful insights.</span>
                            </div>
                        )}
                        {overallRate >= 80 && totalTasksEver > 10 && (
                            <div className="insight-item insight-success">
                                <TrendingUp size={16} />
                                <span><strong>{overallRate}% execution rate</strong> across {totalTasksEver} commitments. Elite execution.</span>
                            </div>
                        )}
                    </div>
                </div>

                {/* AI Parent Report & Period Compare */}
                <div className="card analytics-card" id="ai-actions" style={{ gridColumn: '1 / -1' }}>
                    <div className="card-header">
                        <h3 className="card-title"><Zap size={16} style={{ color: 'var(--accent-primary-light)' }} /> AI Intelligence</h3>
                    </div>
                    <div style={{ display: 'flex', gap: '16px', flexDirection: 'column' }}>
                        {/* Parent Report Section */}
                        <div style={{ border: '1px solid var(--border-subtle)', borderRadius: '8px', padding: '16px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: report ? '16px' : '0' }}>
                                <div>
                                    <h4 style={{ margin: 0, color: 'var(--text-primary)' }}>Progress Report</h4>
                                    <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Generate an AI summary of the last 30 days</span>
                                </div>
                                <button className="btn btn-primary btn-sm" id="generate-parent-report" onClick={handleGenerateReport} disabled={reportLoading}>
                                    {reportLoading ? 'Generating...' : report ? 'Regenerate' : 'Generate Report'}
                                </button>
                            </div>
                            
                            {report && (
                                <div id="parent-report-slot" style={{ background: 'var(--bg-card-hover)', padding: '16px', borderRadius: '8px', fontSize: '0.9rem' }}>
                                    <p style={{ marginBottom: '12px', color: 'var(--text-secondary)' }}>{report.summary}</p>
                                    
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '12px' }}>
                                        <div>
                                            <strong style={{ color: 'var(--color-success)', display: 'block', marginBottom: '4px' }}>Strengths</strong>
                                            <ul style={{ paddingLeft: '20px', color: 'var(--text-secondary)', margin: 0 }}>
                                                {report.strengths?.map((s, i) => <li key={i}>{s}</li>)}
                                            </ul>
                                        </div>
                                        <div>
                                            <strong style={{ color: 'var(--color-warning)', display: 'block', marginBottom: '4px' }}>Attention Areas</strong>
                                            <ul style={{ paddingLeft: '20px', color: 'var(--text-secondary)', margin: 0 }}>
                                                {report.attentionAreas?.map((a, i) => <li key={i}>{a}</li>)}
                                            </ul>
                                        </div>
                                    </div>
                                    <p style={{ color: 'var(--accent-primary-light)', fontStyle: 'italic', marginBottom: '16px' }}>{report.encouragement}</p>
                                    
                                    <button 
                                        className="btn btn-ghost btn-sm" 
                                        onClick={() => {
                                            const txt = `Progress Report\\n\\nSummary: ${report.summary}\\n\\nStrengths:\\n${report.strengths?.map(s => '- ' + s).join('\\n')}\\n\\nAreas to Optimize:\\n${report.attentionAreas?.map(a => '- ' + a).join('\\n')}\\n\\n${report.encouragement}`;
                                            navigator.clipboard.writeText(txt);
                                            alert("Copied directly to clipboard!");
                                        }}
                                    >
                                        <Download size={14} /> Copy for WhatsApp
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Period Compare Section */}
                        <div style={{ border: '1px solid var(--border-subtle)', borderRadius: '8px', padding: '16px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: compare ? '16px' : '0' }}>
                                <div id="cohort-compare-slot">
                                    <h4 style={{ margin: 0, color: 'var(--text-primary)' }}>Compare Periods</h4>
                                    <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Analyze execution differences against the previous week</span>
                                </div>
                                <button className="btn btn-secondary btn-sm" id="compare-batches" onClick={handleComparePeriods} disabled={compareLoading}>
                                    {compareLoading ? 'Analyzing...' : 'Compare Weeks'}
                                </button>
                            </div>

                            {compare && (
                                <div style={{ background: 'var(--bg-card-hover)', padding: '16px', borderRadius: '8px', fontSize: '0.9rem' }}>
                                    {compare.metrics?.length > 0 && (
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', marginBottom: '16px' }}>
                                            {compare.metrics.map((m, i) => (
                                                <div key={i} style={{ padding: '12px', background: 'var(--bg-card)', borderRadius: '6px', border: '1px solid var(--border-subtle)' }}>
                                                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginBottom: '4px' }}>{m.name}</div>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                        <span style={{ fontWeight: '500', color: 'var(--text-primary)' }}>{m.value2}</span>
                                                        <ArrowRight size={12} style={{ color: 'var(--text-tertiary)' }} />
                                                        <span style={{ fontWeight: '500', color: 'var(--text-primary)' }}>{m.value1}</span>
                                                    </div>
                                                    <span style={{ display: 'inline-block', marginTop: '4px', fontSize: '0.8rem', color: m.positive ? 'var(--color-success)' : 'var(--color-danger)' }}>
                                                        {m.delta}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                    <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
                                        <strong>Insight: </strong> {compare.insight}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

            </div>
        </div>
    )
}
