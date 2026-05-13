import { useState, useRef, useEffect } from 'react'
import { useData, TNPSC_GROUPS, EXAMS } from '../DataContext'
import {
    LayoutDashboard, ListChecks, BookOpen, RotateCcw,
    ClipboardCheck, BarChart3, Menu,
    ChevronLeft, Zap, Target, ChevronDown, Check, AlertTriangle
} from 'lucide-react'
import './Sidebar.css'

const NAV_ITEMS = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'execution', label: 'Daily Accountability', icon: ListChecks },
    { id: 'subjects', label: 'Subjects', icon: BookOpen },
    { id: 'revision', label: 'Revision', icon: RotateCcw },
    { id: 'mocks', label: 'Mock Analysis', icon: ClipboardCheck },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
]

export default function Sidebar({ activePage, onNavigate, mobileOpen, onCloseMobile }) {
    const { selectedExam, changeExam, EXAMS } = useData()
    const [collapsed, setCollapsed] = useState(false)
    const [showExamSwitcher, setShowExamSwitcher] = useState(false)
    const [confirmExam, setConfirmExam] = useState(null)
    const dropdownRef = useRef(null)

    // Close dropdown on outside click
    useEffect(() => {
        function handleClickOutside(e) {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setShowExamSwitcher(false)
                setConfirmExam(null)
            }
        }
        if (showExamSwitcher) {
            document.addEventListener('mousedown', handleClickOutside)
            return () => document.removeEventListener('mousedown', handleClickOutside)
        }
    }, [showExamSwitcher])

    function handleExamSelect(exam) {
        if (exam === selectedExam) {
            setShowExamSwitcher(false)
            return
        }
        setConfirmExam(exam)
    }

    function handleConfirmSwitch() {
        changeExam(confirmExam)
        setConfirmExam(null)
        setShowExamSwitcher(false)
    }

    function handleNavClick(pageId) {
        onNavigate(pageId)
    }

    // On mobile (drawer open), always show full sidebar regardless of desktop collapsed state
    const effectiveCollapsed = collapsed && !mobileOpen

    const sidebarClasses = [
        'sidebar',
        effectiveCollapsed ? 'sidebar-collapsed' : '',
        mobileOpen ? 'sidebar-mobile-open' : ''
    ].filter(Boolean).join(' ')

    return (
        <aside className={sidebarClasses}>
            <div className="sidebar-header">
                {!effectiveCollapsed && (
                    <div className="sidebar-brand">
                        <div className="brand-icon" style={{ background: 'transparent' }}>
                            <img src="/logo.png" alt="Praxis Logo" style={{ width: '24px', height: '24px', objectFit: 'contain', borderRadius: '4px' }} />
                        </div>
                        <div className="brand-text">
                            <span className="brand-name">Praxis</span>
                            <span className="brand-tag">Execute Daily</span>
                        </div>
                    </div>
                )}
                {/* Collapse/expand toggle — always visible, only on desktop */}
                <button
                    className="btn btn-ghost btn-icon sidebar-toggle"
                    onClick={() => setCollapsed(!collapsed)}
                    id="sidebar-toggle"
                >
                    {effectiveCollapsed ? <Menu size={18} /> : <ChevronLeft size={18} />}
                </button>
            </div>

            <nav className="sidebar-nav">
                {NAV_ITEMS.map(item => {
                    const Icon = item.icon
                    const isActive = activePage === item.id
                    return (
                        <button
                            key={item.id}
                            className={`nav-item ${isActive ? 'nav-item-active' : ''}`}
                            onClick={() => handleNavClick(item.id)}
                            title={effectiveCollapsed ? item.label : ''}
                            id={`nav-${item.id}`}
                        >
                            <Icon size={18} className="nav-icon" />
                            {!effectiveCollapsed && <span className="nav-label">{item.label}</span>}
                            {isActive && <div className="nav-indicator" />}
                        </button>
                    )
                })}
            </nav>

            <div className="sidebar-footer" ref={dropdownRef}>
                {!effectiveCollapsed && (
                    <>
                        <button
                            className="sidebar-exam-badge sidebar-exam-clickable"
                            onClick={() => setShowExamSwitcher(!showExamSwitcher)}
                            id="exam-switcher-toggle"
                        >
                            <Target size={14} />
                            <span>{selectedExam || 'Select Exam'}</span>
                            <ChevronDown size={12} className={`exam-chevron ${showExamSwitcher ? 'exam-chevron-open' : ''}`} />
                        </button>

                        {showExamSwitcher && (
                            <div className="exam-switcher-dropdown animate-scale-in">
                                {confirmExam ? (
                                    <div className="exam-confirm">
                                        <div className="exam-confirm-icon">
                                            <AlertTriangle size={18} />
                                        </div>
                                        <p className="exam-confirm-title">Switch to {confirmExam}?</p>
                                        <p className="exam-confirm-desc">
                                            Subject progress & revision schedules will reset. Tasks & mock data are preserved.
                                        </p>
                                        <div className="exam-confirm-actions">
                                            <button
                                                className="btn btn-sm btn-secondary"
                                                onClick={() => setConfirmExam(null)}
                                            >
                                                Cancel
                                            </button>
                                            <button
                                                className="btn btn-sm btn-primary"
                                                onClick={handleConfirmSwitch}
                                                id="confirm-exam-switch"
                                            >
                                                Switch Exam
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="exam-switcher-list">
                                        <span className="exam-switcher-label">Switch Exam</span>
                                        {EXAMS.map(exam => {
                                            if (exam === 'TNPSC') {
                                                // Expand TNPSC into subgroups
                                                return TNPSC_GROUPS.flatMap(group =>
                                                    group.stages.map(stage => (
                                                        <button
                                                            key={stage.key}
                                                            className={`exam-switcher-option ${stage.key === selectedExam ? 'exam-switcher-active' : ''}`}
                                                            onClick={() => handleExamSelect(stage.key)}
                                                            id={`switch-exam-${stage.key.replace(/\s+/g, '-').toLowerCase()}`}
                                                        >
                                                            <span>{stage.key}</span>
                                                            {stage.key === selectedExam && <Check size={14} />}
                                                        </button>
                                                    ))
                                                )
                                            }
                                            return (
                                                <button
                                                    key={exam}
                                                    className={`exam-switcher-option ${exam === selectedExam ? 'exam-switcher-active' : ''}`}
                                                    onClick={() => handleExamSelect(exam)}
                                                    id={`switch-exam-${exam.replace(/\s+/g, '-').toLowerCase()}`}
                                                >
                                                    <span>{exam}</span>
                                                    {exam === selectedExam && <Check size={14} />}
                                                </button>
                                            )
                                        })}
                                    </div>
                                )}
                            </div>
                        )}
                    </>
                )}
            </div>
        </aside>
    )
}
